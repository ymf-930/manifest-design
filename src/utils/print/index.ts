/**
 * 打印工具统一导出
 * 集成CLodop打印功能到manifest-design项目
 */

// 导出CLodop相关
export { clodopPrinter } from './clodopPrinter'
export type { PrintConfig, PrinterInfo, PrintProgressCallback, CLodopObject } from './clodopPrinter'
export { 
  loadClodopWithFallback, 
  getClodop, 
  showClodopInstallTip, 
  checkClodopService,
  isClodopLoaded 
} from './clodopLoader'

// 导出常量
export {
  LICENSE_INFO,
  BARCODE_TYPE_MAP,
  PRINTER_STATUS_MAP,
  TEXT_ALIGN_MAP,
  DEFAULT_CONFIG,
  UNIT_CONVERSION,
  convertUnits
} from './constants'

// 便捷的打印函数
import { clodopPrinter, type PrintConfig, type PrinterInfo } from './clodopPrinter'

/**
 * 初始化打印服务
 */
export async function initializePrintService(): Promise<boolean> {
  try {
    const initialized = await clodopPrinter.initialize()
    if (initialized) {
      console.log('打印服务初始化成功')
      return true
    } else {
      console.warn('打印服务初始化失败')
      return false
    }
  } catch (error) {
    console.error('打印服务初始化异常:', error)
    return false
  }
}

/**
 * 检查打印服务状态
 */
export function isPrintServiceReady(): boolean {
  return clodopPrinter.isReady()
}

/**
 * 获取可用打印机列表
 */
export function getAvailablePrinters(): string[] {
  return clodopPrinter.getPrinterList()
}

/**
 * 获取打印机详细信息
 */
export function getPrinterDetails(): PrinterInfo[] {
  return clodopPrinter.getPrinterDetailList()
}

/**
 * 快速打印模板
 */
export async function quickPrintTemplate(
  template: any,
  labelData: any,
  options?: {
    printerName?: string
    preview?: boolean
    useImageMode?: boolean
    onComplete?: (success: boolean) => void
  }
): Promise<void> {
  const config: PrintConfig = {
    printerName: options?.printerName,
    preview: options?.preview ?? true, // 默认预览，明确传递布尔值
    useImageMode: options?.useImageMode || false,
    onPrintComplete: options?.onComplete
  }

  return clodopPrinter.printWithTemplate(template, labelData, config)
}

/**
 * 批量打印标签
 */
export async function batchPrintLabels(
  template: any,
  labelDataList: any[],
  options?: {
    printerName?: string
    preview?: boolean
    useImageMode?: boolean
    onComplete?: (success: boolean) => void
  }
): Promise<void> {
  const config: PrintConfig = {
    printerName: options?.printerName,
    preview: options?.preview ?? true, // 默认预览，明确传递布尔值
    useImageMode: options?.useImageMode || false,
    onPrintComplete: options?.onComplete
  }

  return clodopPrinter.printMultipleLabels(template, labelDataList, config)
}