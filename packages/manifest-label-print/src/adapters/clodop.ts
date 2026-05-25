import type { PrintAdapter, PrintJobOptions, PrintJobResult, PrintTemplate } from '../types.js'
import { capturePrintTarget } from '../capture.js'

interface ClodopLike {
  PRINT_INIT: (taskName: string) => void
  SET_PRINT_PAGESIZE?: (orientation: number, pageWidth: number | string, pageHeight: number | string, pageName: string) => void
  SET_PRINTER_INDEXA?: (printerName: string) => void
  SET_PRINT_STYLEA?: (itemIndex: number, styleName: string, value: number | string) => void
  ADD_PRINT_TEXT?: (
    top: number | string,
    left: number | string,
    width: number | string,
    height: number | string,
    value: string
  ) => void
  ADD_PRINT_BARCODE?: (
    top: number | string,
    left: number | string,
    width: number | string,
    height: number | string,
    barCodeType: string,
    value: string
  ) => void
  ADD_PRINT_IMAGE?: (top: number | string, left: number | string, width: number | string, height: number | string, image: string) => void
  ADD_PRINT_LINE?: (
    top: number | string,
    left: number | string,
    bottom: number | string,
    right: number | string,
    penWidth: number | string,
    penStyle: number | string
  ) => void
  ADD_PRINT_RECT?: (
    top: number | string,
    left: number | string,
    width: number | string,
    height: number | string,
    penWidth: number | string,
    penStyle: number | string
  ) => void
  PREVIEW?: () => void
  PRINT?: () => void
}

type WindowWithLodop = Window &
  Partial<{
    getCLodop: () => ClodopLike | null | undefined
    CLODOP: ClodopLike
  }>

const getLodopInstance = (): ClodopLike | null => {
  if (typeof window === 'undefined') {
    return null
  }

  const lodopWindow = window as WindowWithLodop
  if (lodopWindow.CLODOP) {
    return lodopWindow.CLODOP
  }
  if (typeof lodopWindow.getCLodop === 'function') {
    try {
      return lodopWindow.getCLodop() || null
    } catch (_error) {
      return null
    }
  }
  return null
}

const mmToClodop01mm = (value: number): number => {
  return Math.round(value * 10)
}

const mmToPoints = (value: number): number => {
  return Math.max(1, Math.round(value * 2.83465))
}

const toNumber = (value: unknown, fallback: number = 0): number => {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

const toStringValue = (value: unknown, fallback: string = ''): string => {
  return typeof value === 'string' ? value : fallback
}

const normalizeBarcodeType = (value: unknown): string => {
  const raw = toStringValue(value, '').trim()
  if (!raw) {
    return '128Auto'
  }

  if (raw.toLowerCase() === 'code128') {
    return '128Auto'
  }

  return raw
}

const isVisible = (component: Record<string, unknown>): boolean => {
  return component.visible !== false
}

const supportsNativeMode = (template: PrintTemplate): boolean => {
  return template.components.every((component) => {
    const type = component.type || ''
    const rotation = toNumber(component.rotation, 0)
    const opacity = toNumber(component.opacity, 1)

    if (!isVisible(component) || rotation !== 0 || opacity !== 1) {
      return false
    }

    switch (type) {
      case 'text':
      case 'barcode':
      case 'qrcode':
      case 'horizontal-line':
      case 'vertical-line':
      case 'rectangle':
        return true
      case 'image':
        return typeof component.src === 'string' && component.src.length > 0
      default:
        return false
    }
  })
}

const setupPageSize = (lodop: ClodopLike, template: PrintTemplate) => {
  const pageWidth = mmToClodop01mm(template.canvasConfig.width)
  const pageHeight = mmToClodop01mm(template.canvasConfig.height)

  if (lodop.SET_PRINT_PAGESIZE) {
    lodop.SET_PRINT_PAGESIZE(1, pageWidth, pageHeight, '')
  }

  if (lodop.SET_PRINT_STYLEA) {
    lodop.SET_PRINT_STYLEA(0, 'PageWidth', pageWidth)
    lodop.SET_PRINT_STYLEA(0, 'PageHeight', pageHeight)
  }

  return { pageWidth, pageHeight }
}

const executePrintTask = (lodop: ClodopLike, options: PrintJobOptions) => {
  if (options.preview && lodop.PREVIEW) {
    lodop.PREVIEW()
  } else if (lodop.PRINT) {
    lodop.PRINT()
  }
}

const applyTextStyles = (
  lodop: ClodopLike,
  itemIndex: number,
  component: Record<string, unknown>
) => {
  if (!lodop.SET_PRINT_STYLEA) {
    return
  }

  lodop.SET_PRINT_STYLEA(itemIndex, 'FontSize', mmToPoints(toNumber(component.fontSize, 3)))

  const fontFamily = toStringValue(component.fontFamily)
  if (fontFamily) {
    lodop.SET_PRINT_STYLEA(itemIndex, 'FontName', fontFamily)
  }

  const color = toStringValue(component.color)
  if (color) {
    lodop.SET_PRINT_STYLEA(itemIndex, 'FontColor', color)
  }

  const fontWeight = toStringValue(component.fontWeight)
  if (fontWeight.toLowerCase() === 'bold') {
    lodop.SET_PRINT_STYLEA(itemIndex, 'Bold', 1)
  }

  const textAlign = toStringValue(component.textAlign, 'left')
  const alignMap: Record<string, number> = {
    left: 1,
    center: 2,
    right: 3
  }
  lodop.SET_PRINT_STYLEA(itemIndex, 'Alignment', alignMap[textAlign] || 1)
}

const renderNativeComponent = (
  lodop: ClodopLike,
  component: Record<string, unknown>,
  itemIndex: number
) => {
  const type = component.type || ''
  const top = mmToClodop01mm(toNumber(component.y))
  const left = mmToClodop01mm(toNumber(component.x))
  const width = mmToClodop01mm(toNumber(component.width))
  const height = mmToClodop01mm(toNumber(component.height))

  switch (type) {
    case 'text': {
      lodop.ADD_PRINT_TEXT?.(top, left, width, height, toStringValue(component.content))
      applyTextStyles(lodop, itemIndex, component)
      return
    }
    case 'barcode': {
      lodop.ADD_PRINT_BARCODE?.(
        top,
        left,
        width,
        height,
        normalizeBarcodeType(component.format),
        toStringValue(component.content)
      )
      if (lodop.SET_PRINT_STYLEA && component.displayValue === false) {
        lodop.SET_PRINT_STYLEA(itemIndex, 'ShowBarText', 0)
      }
      return
    }
    case 'qrcode': {
      lodop.ADD_PRINT_BARCODE?.(top, left, width, height, 'QRCode', toStringValue(component.content))
      if (lodop.SET_PRINT_STYLEA) {
        const errorLevel = toStringValue(component.errorCorrectionLevel, 'M')
        lodop.SET_PRINT_STYLEA(itemIndex, 'QRCodeErrorLevel', errorLevel)
      }
      return
    }
    case 'horizontal-line': {
      const strokeWidth = Math.max(1, mmToClodop01mm(toNumber(component.strokeWidth, 0.2)))
      lodop.ADD_PRINT_LINE?.(top, left, top, left + width, strokeWidth, 0)
      return
    }
    case 'vertical-line': {
      const strokeWidth = Math.max(1, mmToClodop01mm(toNumber(component.strokeWidth, 0.2)))
      lodop.ADD_PRINT_LINE?.(top, left, top + height, left, strokeWidth, 0)
      return
    }
    case 'rectangle': {
      const strokeWidth = Math.max(1, mmToClodop01mm(toNumber(component.strokeWidth, 0.2)))
      lodop.ADD_PRINT_RECT?.(top, left, width, height, strokeWidth, 0)
      return
    }
    case 'image': {
      lodop.ADD_PRINT_IMAGE?.(top, left, width, height, toStringValue(component.src))
      if (lodop.SET_PRINT_STYLEA) {
        lodop.SET_PRINT_STYLEA(itemIndex, 'Stretch', 2)
      }
      return
    }
  }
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
        message: 'CLodop is unavailable'
      }
    }

    try {
      const mode = options.mode || 'image'
      const canUseNativeMode = mode === 'native' && supportsNativeMode(template)

      lodop.PRINT_INIT(`manifest-label-print-${Date.now()}`)
      setupPageSize(lodop, template)

      if (options.printerName && lodop.SET_PRINTER_INDEXA) {
        lodop.SET_PRINTER_INDEXA(options.printerName)
      }

      if (canUseNativeMode) {
        let itemIndex = 1
        for (const component of template.components) {
          if (!isVisible(component)) {
            continue
          }
          renderNativeComponent(lodop, component, itemIndex)
          itemIndex += 1
        }
        executePrintTask(lodop, options)

        return {
          success: true,
          message: 'Printed with CLodop native mode'
        }
      }

      if (!options.target) {
        return {
          success: false,
          message: 'Print target is missing'
        }
      }

      if (!lodop.ADD_PRINT_IMAGE) {
        return {
          success: false,
          message: 'CLodop image printing is unavailable'
        }
      }

      const dataUrl = await capturePrintTarget(options.target)
      const pageWidth = mmToClodop01mm(template.canvasConfig.width)
      const pageHeight = mmToClodop01mm(template.canvasConfig.height)
      lodop.ADD_PRINT_IMAGE(0, 0, pageWidth, pageHeight, dataUrl)

      if (lodop.SET_PRINT_STYLEA) {
        lodop.SET_PRINT_STYLEA(1, 'Stretch', 2)
      }

      executePrintTask(lodop, options)

      return {
        success: true,
        message: mode === 'native'
          ? 'Native mode fallback to image mode'
          : 'Printed with CLodop image mode'
      }
    } catch (error) {
      return {
        success: false,
        message: 'CLodop print failed',
        error
      }
    }
  }
}
