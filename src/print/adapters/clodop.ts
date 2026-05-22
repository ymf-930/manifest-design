import type { PrintAdapter, PrintJobOptions, PrintJobResult, PrintTemplate } from '../types'

interface ClodopLike {
  PRINT_INIT: (taskName: string) => void
  SET_PRINT_PAGESIZE?: (orientation: number, pageWidth: string, pageHeight: string, pageName: string) => void
  SET_PRINTER_INDEXA?: (printerName: string) => void
  PREVIEW?: () => void
  PRINT?: () => void
}

type WindowWithLodop = Window &
  Partial<{
    getLodop: () => ClodopLike | null | undefined
    getCLodop: () => ClodopLike | null | undefined
    CLODOP: ClodopLike
  }>

const getLodopInstance = (): ClodopLike | null => {
  if (typeof window === 'undefined') {
    return null
  }

  const lodopWindow = window as WindowWithLodop
  if (typeof lodopWindow.getLodop === 'function') {
    return lodopWindow.getLodop() || null
  }
  if (typeof lodopWindow.getCLodop === 'function') {
    return lodopWindow.getCLodop() || null
  }
  if (lodopWindow.CLODOP) {
    return lodopWindow.CLODOP
  }
  return null
}

export class ClodopPrintAdapter implements PrintAdapter {
  public readonly engine = 'clodop' as const

  public isAvailable(): boolean {
    return getLodopInstance() !== null
  }

  public async print(template: PrintTemplate, options: PrintJobOptions): Promise<PrintJobResult> {
    const lodop = getLodopInstance()
    if (!lodop) {
      return {
        success: false,
        message: 'CLodop 不可用'
      }
    }

    try {
      lodop.PRINT_INIT(`manifest-design-${Date.now()}`)

      if (lodop.SET_PRINT_PAGESIZE) {
        const width = `${template.canvasConfig.width}${template.canvasConfig.unit || 'mm'}`
        const height = `${template.canvasConfig.height}${template.canvasConfig.unit || 'mm'}`
        lodop.SET_PRINT_PAGESIZE(1, width, height, '')
      }

      if (options.printerName && lodop.SET_PRINTER_INDEXA) {
        lodop.SET_PRINTER_INDEXA(options.printerName)
      }

      // Step 2 仅完成引擎适配骨架，不改变现有业务打印内容渲染流程。
      if (options.preview && lodop.PREVIEW) {
        lodop.PREVIEW()
      } else if (lodop.PRINT) {
        lodop.PRINT()
      }

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        message: 'CLodop 打印失败',
        error
      }
    }
  }
}
