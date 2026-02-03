/**
 * 打印功能 Composable
 * 统一管理各种打印方式
 */

import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import type { Template, PrintData } from '@/types'
import { 
  clodopPrinter, 
  initializePrintService,
  isPrintServiceReady,
  getAvailablePrinters,
  getPrinterDetails,
  type PrintConfig,
  type PrinterInfo
} from '@/utils/print'
import { bluetoothPrinter } from '@/utils/bluetoothPrinter'

// 打印方式枚举
export enum PrintMethod {
  CLODOP = 'clodop',
  BLUETOOTH = 'bluetooth',
  BROWSER = 'browser'
}

// 打印配置接口
export interface UsePrintConfig {
  method?: PrintMethod
  printerName?: string
  preview?: boolean
  useImageMode?: boolean
  copies?: number
}

export function usePrint() {
  // 状态
  const isPrinting = ref(false)
  const printError = ref<Error | null>(null)
  const isInitialized = ref(false)
  const currentMethod = ref<PrintMethod>(PrintMethod.CLODOP)
  
  // CLodop 相关
  const clodopReady = ref(false)
  const printers = ref<PrinterInfo[]>([])
  const selectedPrinter = ref<string>('')
  
  // 蓝牙打印相关
  const bluetoothConnected = ref(false)
  
  // 计算属性
  const canPrint = computed(() => {
    switch (currentMethod.value) {
      case PrintMethod.CLODOP:
        return clodopReady.value
      case PrintMethod.BLUETOOTH:
        return bluetoothConnected.value
      case PrintMethod.BROWSER:
        return true
      default:
        return false
    }
  })

  /**
   * 初始化打印服务
   */
  const initialize = async () => {
    if (isInitialized.value) {
      return true
    }

    try {
      console.log('初始化打印服务...')
      
      // 初始化 CLodop
      const clodopInitialized = await initializePrintService()
      clodopReady.value = clodopInitialized
      
      if (clodopInitialized) {
        // 获取打印机列表
        await refreshPrinters()
        console.log('CLodop 初始化成功')
      } else {
        console.warn('CLodop 初始化失败，可能未安装或未启动')
      }
      
      // 检查蓝牙打印机连接状态
      bluetoothConnected.value = bluetoothPrinter.isConnected
      
      isInitialized.value = true
      return true
    } catch (error) {
      console.error('打印服务初始化失败:', error)
      printError.value = error as Error
      return false
    }
  }

  /**
   * 刷新打印机列表
   */
  const refreshPrinters = async () => {
    try {
      if (!isPrintServiceReady()) {
        console.warn('打印服务未就绪')
        return
      }
      
      printers.value = getPrinterDetails()
      
      // 智能选择默认打印机
      if (printers.value.length > 0 && !selectedPrinter.value) {
        // 1. 优先选择系统默认打印机
        const defaultPrinter = printers.value.find(p => p.isDefault === true)
        
        if (defaultPrinter) {
          selectedPrinter.value = defaultPrinter.name
          console.log('自动选择系统默认打印机:', defaultPrinter.name)
        } else {
          // 2. 如果没有标记默认打印机，选择第一个
          selectedPrinter.value = printers.value[0].name
          console.log('自动选择第一个打印机:', printers.value[0].name)
        }
      }
      
      console.log('打印机列表已刷新:', printers.value.length, '台')
    } catch (error) {
      console.error('刷新打印机列表失败:', error)
    }
  }

  /**
   * 打印模板
   */
  const print = async (
    template: Template,
    labelData: any,
    config: UsePrintConfig = {}
  ): Promise<boolean> => {
    // 确保已初始化
    if (!isInitialized.value) {
      await initialize()
    }

    isPrinting.value = true
    printError.value = null

    try {
      const method = config.method || currentMethod.value
      
      console.log('开始打印，方式:', method)
      
      switch (method) {
        case PrintMethod.CLODOP:
          await printWithClodop(template, labelData, config)
          break
          
        case PrintMethod.BLUETOOTH:
          await printWithBluetooth(template, labelData, config)
          break
          
        case PrintMethod.BROWSER:
          await printWithBrowser(template, labelData, config)
          break
          
        default:
          throw new Error(`不支持的打印方式: ${method}`)
      }
      
      message.success('打印任务已发送')
      return true
    } catch (error) {
      console.error('打印失败:', error)
      printError.value = error as Error
      message.error(`打印失败: ${(error as Error).message}`)
      return false
    } finally {
      isPrinting.value = false
    }
  }

  /**
   * 使用 CLodop 打印
   */
  const printWithClodop = async (
    template: Template,
    labelData: any,
    config: UsePrintConfig
  ) => {
    if (!clodopReady.value) {
      throw new Error('CLodop 未就绪，请检查是否已安装并启动')
    }

    const printConfig: PrintConfig = {
      printerName: config.printerName || selectedPrinter.value,
      preview: config.preview !== false, // 默认预览
      useImageMode: config.useImageMode || false,
      onPrintComplete: (success) => {
        console.log('CLodop 打印完成:', success)
      }
    }

    await clodopPrinter.printWithTemplate(template, labelData, printConfig)
  }

  /**
   * 使用蓝牙打印
   */
  const printWithBluetooth = async (
    template: Template,
    labelData: any,
    config: UsePrintConfig
  ) => {
    if (!bluetoothConnected.value) {
      // 尝试连接
      await connectBluetooth()
    }

    if (!bluetoothConnected.value) {
      throw new Error('蓝牙打印机未连接')
    }

    await bluetoothPrinter.printWithTemplate(template, labelData)
  }

  /**
   * 使用浏览器打印
   */
  const printWithBrowser = async (
    template: Template,
    labelData: any,
    config: UsePrintConfig
  ) => {
    // 动态导入本地打印模块
    const { templateToLocalPrint } = await import('@/utils/templateToLocalPrint')
    
    const result = await templateToLocalPrint.convertTemplate(
      template,
      labelData,
      {
        printMode: 'html'
      }
    )

    // 创建打印窗口
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      throw new Error('无法打开打印窗口，请检查浏览器弹窗设置')
    }

    printWindow.document.write(result.content)
    printWindow.document.close()
    
    // 等待内容加载完成后打印
    printWindow.onload = () => {
      printWindow.print()
    }
  }

  /**
   * 批量打印
   */
  const batchPrint = async (
    template: Template,
    labelDataList: any[],
    config: UsePrintConfig = {}
  ): Promise<boolean> => {
    if (!isInitialized.value) {
      await initialize()
    }

    isPrinting.value = true
    printError.value = null

    try {
      const method = config.method || currentMethod.value
      
      console.log(`开始批量打印 ${labelDataList.length} 个标签，方式:`, method)
      
      if (method === PrintMethod.CLODOP) {
        if (!clodopReady.value) {
          throw new Error('CLodop 未就绪')
        }

        const printConfig: PrintConfig = {
          printerName: config.printerName || selectedPrinter.value,
          preview: config.preview !== false,
          useImageMode: config.useImageMode || false,
          copies: config.copies || 1
        }

        await clodopPrinter.printMultipleLabels(template, labelDataList, printConfig)
      } else {
        // 其他方式逐个打印
        for (const labelData of labelDataList) {
          await print(template, labelData, { ...config, preview: false })
        }
      }
      
      message.success(`批量打印任务已发送 (${labelDataList.length} 个标签)`)
      return true
    } catch (error) {
      console.error('批量打印失败:', error)
      printError.value = error as Error
      message.error(`批量打印失败: ${(error as Error).message}`)
      return false
    } finally {
      isPrinting.value = false
    }
  }

  /**
   * 连接蓝牙打印机
   */
  const connectBluetooth = async () => {
    try {
      const connected = await bluetoothPrinter.connect()
      bluetoothConnected.value = connected
      
      if (connected) {
        message.success('蓝牙打印机连接成功')
      } else {
        message.error('蓝牙打印机连接失败')
      }
      
      return connected
    } catch (error) {
      console.error('连接蓝牙打印机失败:', error)
      message.error(`连接失败: ${(error as Error).message}`)
      return false
    }
  }

  /**
   * 断开蓝牙打印机
   */
  const disconnectBluetooth = async () => {
    try {
      await bluetoothPrinter.disconnect()
      bluetoothConnected.value = false
      message.success('蓝牙打印机已断开')
    } catch (error) {
      console.error('断开蓝牙打印机失败:', error)
    }
  }

  /**
   * 切换打印方式
   */
  const switchMethod = (method: PrintMethod) => {
    currentMethod.value = method
    console.log('切换打印方式:', method)
  }

  /**
   * 选择打印机
   */
  const selectPrinter = (printerName: string) => {
    selectedPrinter.value = printerName
    console.log('选择打印机:', printerName)
  }

  return {
    // 状态
    isPrinting,
    printError,
    isInitialized,
    currentMethod,
    clodopReady,
    bluetoothConnected,
    canPrint,
    
    // 打印机相关
    printers,
    selectedPrinter,
    
    // 方法
    initialize,
    refreshPrinters,
    print,
    batchPrint,
    connectBluetooth,
    disconnectBluetooth,
    switchMethod,
    selectPrinter
  }
}
