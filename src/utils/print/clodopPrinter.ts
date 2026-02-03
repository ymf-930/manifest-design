/**
 * CLodop 打印服务
 * 使用CLodop进行标签打印
 * 基于hanyun-digitization-ui项目的完整实现
 */

import {
  loadClodopWithFallback,
  getClodop,
  showClodopInstallTip
} from './clodopLoader'
import { 
  LICENSE_INFO,
  BARCODE_TYPE_MAP,
  PRINTER_STATUS_MAP,
  TEXT_ALIGN_MAP,
  DEFAULT_CONFIG,
  UNIT_CONVERSION
} from './constants'

// CLodop 对象接口
export interface CLodopObject {
  LODOP_VERSION: string
  SET_LICENSES: (companyName: string, license: string, licenseA: string, licenseB: string) => void
  PRINT_INIT: (taskName: string) => boolean
  SET_PRINT_PAGESIZE: (orientation: number, pageWidth: number, pageHeight: number, pageName: string) => void
  ADD_PRINT_TEXT: (top: number, left: number, width: number, height: number, text: string) => void
  ADD_PRINT_BARCODE: (top: number, left: number, width: number, height: number, codeType: string, codeValue: string) => void
  ADD_PRINT_IMAGE: (top: number, left: number, width: number, height: number, imageUrl: string) => void
  ADD_PRINT_RECT: (top: number, left: number, width: number, height: number, penWidth: number, penStyle: number) => void
  ADD_PRINT_LINE: (top: number, left: number, bottom: number, right: number, penWidth: number, penStyle: number) => void
  SET_PRINT_STYLEA: (itemIndex: number, styleName: string, styleValue: any) => void
  PREVIEW: () => void
  PRINT: () => void
  PRINTA: () => void
  NEWPAGE: () => void
  GET_PRINTER_COUNT: () => number
  GET_PRINTER_NAME: (index: number) => string
  SET_PRINTER_INDEX: (index: number) => void
  SET_PRINTER_INDEXA: (printerName: string) => void
  GET_PRINTER_DETAIL?: (index: number) => string
  GET_PRINTER_STATUS?: (index: number) => number
  On_Return: (taskID: any, result: boolean) => void
  On_Return_Remain: boolean
}

// 统一的打印配置接口
export interface PrintConfig {
  printerName?: string
  copies?: number
  preview?: boolean
  useImageMode?: boolean
  onPrintComplete?: (success: boolean) => void
}

// 统一的打印机信息接口
export interface PrinterInfo {
  index: number
  name: string
  detail?: string
  status?: number
  statusText?: string
  isDefault?: boolean
}

// 打印进度回调类型
export type PrintProgressCallback = (progress: number, message: string) => void

// 全局声明
declare global {
  interface Window {
    CLODOP?: CLodopObject
    getCLodop?: () => CLodopObject | null
  }
}

/**
 * CLodop 打印服务类
 */
class ClodopPrinter {
  private CLODOP: CLodopObject | null = null
  private isInitialized = false
  private currentItemIndex = 0
  private printCallbacks = new Map<string, (success: boolean) => void>()

  /**
   * 初始化CLodop
   */
  async initialize(): Promise<boolean> {
    try {
      // 尝试加载CLodop脚本
      const loaded = await loadClodopWithFallback()
      if (!loaded) {
        showClodopInstallTip()
        return false
      }

      // 获取CLodop对象
      this.CLODOP = getClodop()
      if (!this.CLODOP) {
        console.error('无法获取CLodop对象')
        showClodopInstallTip()
        return false
      }

      // 设置许可证
      this.CLODOP.SET_LICENSES(
        LICENSE_INFO.companyName,
        LICENSE_INFO.license,
        LICENSE_INFO.licenseA,
        LICENSE_INFO.licenseB
      )

      // 设置打印回调处理
      this.setupPrintCallback()

      this.isInitialized = true
      console.log('CLodop初始化成功，版本:', this.CLODOP.LODOP_VERSION)
      return true
    } catch (error) {
      console.error('CLodop初始化失败:', error)
      this.isInitialized = false
      showClodopInstallTip()
      return false
    }
  }

  /**
   * 检查是否已初始化
   */
  isReady(): boolean {
    return this.isInitialized && this.CLODOP !== null
  }

  /**
   * 获取打印机列表（仅名称）
   */
  getPrinterList(): string[] {
    if (!this.isReady()) {
      console.warn('CLodop未初始化')
      return []
    }

    try {
      const printerCount = this.CLODOP!.GET_PRINTER_COUNT()
      const printers: string[] = []

      for (let i = 0; i < printerCount; i++) {
        const printerName = this.CLODOP!.GET_PRINTER_NAME(i)
        if (printerName) {
          printers.push(printerName)
        }
      }

      return printers
    } catch (error) {
      console.error('获取打印机列表失败:', error)
      return []
    }
  }

  /**
   * 获取打印机详细信息列表
   */
  getPrinterDetailList(): PrinterInfo[] {
    if (!this.isReady()) {
      console.warn('CLodop未初始化')
      return []
    }

    try {
      const printerCount = this.CLODOP!.GET_PRINTER_COUNT()
      const printers: PrinterInfo[] = []

      // 获取系统默认打印机索引
      let defaultPrinterIndex = 0
      try {
        // 尝试从 CLodop 的 Printers 对象获取默认打印机索引
        const clodopInstance = this.CLODOP as any
        if (clodopInstance.Printers && clodopInstance.Printers.default !== undefined) {
          defaultPrinterIndex = parseInt(clodopInstance.Printers.default || '0')
          console.log('系统默认打印机索引:', defaultPrinterIndex)
        }
      } catch (error) {
        console.warn('获取默认打印机索引失败，使用第一个打印机作为默认:', error)
      }

      for (let i = 0; i < printerCount; i++) {
        const printerName = this.CLODOP!.GET_PRINTER_NAME(i)
        if (printerName) {
          const printerInfo: PrinterInfo = {
            index: i,
            name: printerName,
            isDefault: i === defaultPrinterIndex // 使用系统默认打印机索引
          }

          // 尝试获取打印机详细信息（如果支持）
          try {
            if (this.CLODOP!.GET_PRINTER_DETAIL) {
              printerInfo.detail = this.CLODOP!.GET_PRINTER_DETAIL(i)
            }
          } catch (error) {
            console.warn(`获取打印机 ${i} 详细信息失败:`, error)
          }

          // 尝试获取打印机状态（如果支持）
          try {
            if (this.CLODOP!.GET_PRINTER_STATUS) {
              const status = this.CLODOP!.GET_PRINTER_STATUS(i)
              printerInfo.status = status
              printerInfo.statusText = this.getPrinterStatusText(status)
            }
          } catch (error) {
            console.warn(`获取打印机 ${i} 状态失败:`, error)
          }

          printers.push(printerInfo)
        }
      }

      console.log('获取到的打印机详细信息:', printers)
      return printers
    } catch (error) {
      console.error('获取打印机详细信息失败:', error)
      return []
    }
  }

  /**
   * 解析打印机状态文本
   */
  private getPrinterStatusText(status: number): string {
    return PRINTER_STATUS_MAP[status] || `未知状态(${status})`
  }

  /**
   * 设置打印机
   */
  setPrinter(printerName: string): boolean {
    if (!this.isReady()) {
      console.warn('CLodop未初始化')
      return false
    }

    try {
      this.CLODOP!.SET_PRINTER_INDEXA(printerName)
      return true
    } catch (error) {
      console.error('设置打印机失败:', error)
      return false
    }
  }

  /**
   * 使用模板打印标签（支持两种模式选择）
   */
  async printWithTemplate(
    template: any,
    labelData: any,
    config: PrintConfig = {}
  ): Promise<void> {
    if (!this.isReady()) {
      throw new Error('CLodop未初始化，请先调用initialize()方法')
    }

    try {
      console.log('=== CLodop模板打印开始 ===')
      console.log('原始模板配置:', JSON.stringify(template, null, 2))
      console.log('标签数据:', JSON.stringify(labelData, null, 2))
      console.log('打印配置:', JSON.stringify(config, null, 2))

      // 动态预处理模板
      const processedTemplate = this.preprocessTemplate(template)

      // 根据用户选择的模式进行打印
      if (config.useImageMode) {
        console.log('用户选择图片模式，生成base64图片后打印')
        await this.printWithImageMode(processedTemplate, labelData, config)
      } else {
        console.log('用户选择指令模式，使用动态组件渲染')
        await this.printWithInstructions(processedTemplate, labelData, config)
      }
    } catch (error) {
      console.error('CLodop打印失败:', error)
      throw error
    }
  }
  /**
   * 图片模式打印
   */
  private async printWithImageMode(
    template: any,
    labelData: any,
    config: PrintConfig
  ): Promise<void> {
    console.log('=== 图片模式打印开始 ===')

    // 生成解析后的base64图片
    const imageBase64 = await this.generateImageFromTemplate(
      template,
      labelData
    )

    if (!imageBase64) {
      console.warn('图片生成失败，回退到指令渲染模式')
      await this.printWithInstructions(template, labelData, config)
      return
    }

    // 使用生成的图片进行打印
    await this.printTemplateImage(template, imageBase64, config)
  }

  /**
   * 生成解析后的base64图片（集成templateToImage功能）
   */
  private async generateImageFromTemplate(
    template: any,
    labelData: any
  ): Promise<string | null> {
    try {
      console.log('=== 开始生成解析后的base64图片 ===')

      // 动态导入 templateToImage 模块
      const { templateToImage } = await import('../templateToImage')
      
      // 准备打印数据
      const printData = this.preparePrintData(labelData)
      
      console.log('准备的打印数据:', printData)
      
      // 生成图片
      const canvas = await templateToImage.convertTemplateToImage(template, printData)
      
      if (!canvas) {
        console.error('Canvas生成失败')
        return null
      }
      
      // 转换为base64
      const base64Image = canvas.toDataURL('image/png', 1.0)
      
      console.log('图片生成成功，base64长度:', base64Image.length)
      
      return base64Image
    } catch (error) {
      console.error('生成解析后的base64图片失败:', error)
      return null
    }
  }

  /**
   * 准备打印数据（将labelData转换为PrintData格式）
   */
  private preparePrintData(labelData: any): any {
    // 确保所有必需字段都存在
    return {
      materialCode: labelData.materialCode || labelData.material || '',
      materialDescription: labelData.materialDescription || labelData.description || '',
      batchNumber: labelData.batchNumber || labelData.batchNo || labelData.batch || '',
      supplier: labelData.supplier || labelData.supplierName || '',
      supplierCode: labelData.supplierCode || '',
      quantity: labelData.quantity || labelData.qty || 0,
      unit: labelData.unit || '个',
      boxNumber: labelData.boxNumber || '1',
      color: labelData.color || '',
      orderNumber: labelData.orderNumber || labelData.order || '',
      // 生成条码和二维码内容
      barcodeContent: this.generateBarcodeContent(labelData),
      qrcodeContent: this.generateQrcodeContent(labelData),
      // 保留原始数据的所有字段
      ...labelData
    }
  }

  /**
   * 生成条码内容
   */
  private generateBarcodeContent(labelData: any): string {
    // 简化条码内容：只使用物料编码
    const materialCode = labelData.materialCode || labelData.material || ''
    
    // 过滤条形码内容，移除中文字符，只保留ASCII字符
    const barcodeContent = materialCode
      .toString()
      .replace(/[\u4e00-\u9fff]/g, '') // 移除中文字符
      .replace(/[^\x20-\x7E]/g, '') // 只保留ASCII可打印字符
      .substring(0, 50) // 限制长度
    
    return barcodeContent || 'DEFAULT-BARCODE'
  }

  /**
   * 生成二维码内容
   */
  private generateQrcodeContent(labelData: any): string {
    // 使用简单的键值对格式，避免JSON转义问题
    const parts = [
      `MC:${labelData.materialCode || labelData.material || 'DEFAULT-MAT'}`,
      `SC:${labelData.supplierCode || labelData.supplier || 'DEFAULT-SUP'}`,
      `ON:${labelData.orderNumber || labelData.order || 'DEFAULT-ORDER'}`,
      `BN:${labelData.batchNumber || labelData.batchNo || 'DEFAULT-BATCH'}`,
      `QTY:${labelData.quantity || labelData.qty || '1'}`
    ]
    
    return parts.join('|')
  }

  /**
   * 使用指令渲染模式打印
   */
  private async printWithInstructions(
    template: any,
    labelData: any,
    config: PrintConfig
  ): Promise<void> {
    // 初始化打印任务
    const taskName = `标签打印_指令模式_${Date.now()}`
    this.CLODOP!.PRINT_INIT(taskName)
    this.currentItemIndex = 0 // 重置索引

    // 注册打印回调
    if (config.onPrintComplete) {
      this.registerPrintCallback(taskName, config.onPrintComplete)
    }

    // 打印机设置
    if (config.printerName) {
      console.log('指令模式设置打印机:', config.printerName)
      this.setPrinter(config.printerName)
    }

    // 设置页面尺寸（使用 0.1毫米 作为单位）
    const width = template.canvasConfig?.width || 75
    const height = template.canvasConfig?.height || 50
    const pageWidthIn01mm = Math.round(width * 10)  // 75mm → 750
    const pageHeightIn01mm = Math.round(height * 10)  // 50mm → 500
    const pageName = template.name || ''
    
    console.log(`设置页面尺寸: ${width}mm x ${height}mm → ${pageWidthIn01mm} x ${pageHeightIn01mm} (0.1mm单位)`)
    this.CLODOP!.SET_PRINT_PAGESIZE(1, pageWidthIn01mm, pageHeightIn01mm, pageName)

    // 渲染模板组件
    await this.renderTemplateComponents(template, labelData)

    // 执行打印
    if (config.preview !== false) {
      console.log('=== 指令模式打开打印预览 ===')
      
      this.CLODOP!.PREVIEW()
      
      // 预览模式下，CLodop会在用户点击预览窗口中的打印按钮时触发回调
      console.log('指令模式预览窗口已打开，等待用户在预览窗口中确认打印')
      console.log('💡 提示：用户可以在预览窗口中自由调整缩放比例和窗口尺寸')
    } else {
      console.log('指令模式直接打印')
      this.CLODOP!.PRINT()

      // 直接打印模式下，也会触发回调
    }

    console.log('指令模式打印任务完成')
  }

  /**
   * 使用base64图片打印
   */
  private async printTemplateImage(
    template: any,
    base64Image: string,
    config: PrintConfig
  ): Promise<void> {
    // 初始化打印任务
    const taskName = `标签图片打印_${Date.now()}`
    this.CLODOP!.PRINT_INIT(taskName)
    this.currentItemIndex = 0

    // 注册回调
    if (config.onPrintComplete) {
      this.registerPrintCallback(taskName, config.onPrintComplete)
    }

    // 打印机设置
    if (config.printerName) {
      console.log('图片打印模式设置打印机:', config.printerName)
      this.setPrinter(config.printerName)
    }

    // 设置页面尺寸（使用 0.1毫米 作为单位）
    const width = template.canvasConfig?.width || 75
    const height = template.canvasConfig?.height || 50
    const pageWidthIn01mm = Math.round(width * 10)  // 75mm → 750
    const pageHeightIn01mm = Math.round(height * 10)  // 50mm → 500
    const pageName = template.name || ''
    
    console.log(`图片打印模式设置页面尺寸: ${width}mm x ${height}mm → ${pageWidthIn01mm} x ${pageHeightIn01mm} (0.1mm单位)`)
    this.CLODOP!.SET_PRINT_PAGESIZE(1, pageWidthIn01mm, pageHeightIn01mm, pageName)

    // 添加图片（使用像素单位，96 DPI）
    const imageWidthPx = Math.round(width / 25.4 * 96)
    const imageHeightPx = Math.round(height / 25.4 * 96)
    
    console.log('图片打印模式：准备ADD_PRINT_IMAGE', {
      widthMm: width,
      heightMm: height,
      widthPx: imageWidthPx,
      heightPx: imageHeightPx,
      imageLength: base64Image?.length || 0,
      preview: config.preview
    })

    this.CLODOP!.ADD_PRINT_IMAGE(0, 0, imageWidthPx, imageHeightPx, base64Image)
    const imgIndex = this.getNextItemIndex()
    this.CLODOP!.SET_PRINT_STYLEA(imgIndex, 'Stretch', 2) // 2=按比例缩放填满

    // 预览 / 打印
    if (config.preview !== false) {
      console.log('图片打印模式打开预览')
      this.CLODOP!.PREVIEW()
    } else {
      console.log('图片打印模式直接打印')
      this.CLODOP!.PRINT()
    }
  }

  /**
   * 渲染模板组件
   */
  private async renderTemplateComponents(
    template: any,
    labelData: any
  ): Promise<void> {
    if (!template.components || !Array.isArray(template.components)) {
      console.warn('模板没有组件数据')
      return
    }

    console.log(`开始渲染 ${template.components.length} 个组件`)

    for (let i = 0; i < template.components.length; i++) {
      const component = template.components[i]

      try {
        await this.renderComponent(component, labelData, i)
      } catch (error) {
        console.error(`渲染组件 ${component.type} 失败:`, error)
        // 继续渲染其他组件
      }
    }
  }

  /**
   * 渲染单个组件
   */
  private async renderComponent(
    component: any,
    labelData: any,
    index: number
  ): Promise<void> {
    // 转换坐标（毫米转换为像素，96 DPI）
    // 像素 = 毫米 / 25.4 * 96
    const left = Math.round(component.x / 25.4 * 96)
    const top = Math.round(component.y / 25.4 * 96)
    const width = Math.round(component.width / 25.4 * 96)
    const height = Math.round(component.height / 25.4 * 96)

    console.log(
      `渲染组件 ${index}: ${component.type}, 位置: (${component.x}mm, ${component.y}mm) → (${left}px, ${top}px), 尺寸: ${component.width}mm x ${component.height}mm → ${width}px x ${height}px`
    )

    switch (component.type) {
      case 'text':
        await this.renderTextComponent(
          component,
          labelData,
          left,
          top,
          width,
          height
        )
        break

      case 'barcode':
        await this.renderBarcodeComponent(
          component,
          labelData,
          left,
          top,
          width,
          height
        )
        break

      case 'qrcode':
        await this.renderQrcodeComponent(
          component,
          labelData,
          left,
          top,
          width,
          height
        )
        break

      case 'table':
        await this.renderTableComponent(
          component,
          labelData,
          left,
          top,
          width,
          height
        )
        break

      default:
        console.warn(`不支持的组件类型: ${component.type}`)
    }
  }

  /**
   * 渲染文本组件
   */
  private async renderTextComponent(
    component: any,
    labelData: any,
    left: number,
    top: number,
    width: number,
    height: number
  ): Promise<void> {
    let text = component.content || '${text}'

    // 替换变量
    text = this.replaceVariables(text, labelData)

    // 添加文本
    this.CLODOP!.ADD_PRINT_TEXT(top, left, width, height, text)

    // 设置文本样式
    const itemIndex = this.getNextItemIndex()

    // 字体大小（毫米转换为磅）
    const fontSize = Math.round((component.fontSize || 3) * 2.83465)
    this.CLODOP!.SET_PRINT_STYLEA(itemIndex, 'FontSize', fontSize)

    // 字体
    if (component.fontFamily) {
      this.CLODOP!.SET_PRINT_STYLEA(itemIndex, 'FontName', component.fontFamily)
    }

    // 字体颜色
    if (component.color) {
      this.CLODOP!.SET_PRINT_STYLEA(itemIndex, 'FontColor', component.color)
    }

    // 对齐方式
    if (component.textAlign) {
      const align = TEXT_ALIGN_MAP[component.textAlign] || 0
      this.CLODOP!.SET_PRINT_STYLEA(itemIndex, 'Alignment', align)
    }

    // 字体粗细
    if (component.fontWeight && component.fontWeight !== 'normal') {
      this.CLODOP!.SET_PRINT_STYLEA(itemIndex, 'Bold', 1)
    }

    console.log(`文本组件渲染完成: "${text}"`)
  }

  /**
   * 渲染条形码组件
   */
  private async renderBarcodeComponent(
    component: any,
    labelData: any,
    left: number,
    top: number,
    width: number,
    height: number
  ): Promise<void> {
    let content = component.content || '${barcode}'

    // 替换变量
    content = this.replaceVariables(content, labelData)

    const codeType = BARCODE_TYPE_MAP[component.format || 'CODE128'] || '128A'

    // 添加条形码
    this.CLODOP!.ADD_PRINT_BARCODE(top, left, width, height, codeType, content)

    // 设置条形码样式
    const itemIndex = this.getNextItemIndex()

    // 是否显示文字
    if (component.displayValue === false) {
      this.CLODOP!.SET_PRINT_STYLEA(itemIndex, 'ShowBarText', 0)
    }

    console.log(`条形码组件渲染完成: "${content}", 类型: ${codeType}`)
  }

  /**
   * 渲染二维码组件
   */
  private async renderQrcodeComponent(
    component: any,
    labelData: any,
    left: number,
    top: number,
    width: number,
    height: number
  ): Promise<void> {
    let content = component.content || '${qrcode}'

    // 替换变量
    content = this.replaceVariables(content, labelData)

    // 添加二维码（使用条形码方式，类型为QRCode）
    this.CLODOP!.ADD_PRINT_BARCODE(top, left, width, height, 'QRCode', content)

    // 设置二维码样式
    const itemIndex = this.getNextItemIndex()

    // 纠错级别
    const errorLevel = component.errorCorrectionLevel || 'M'
    this.CLODOP!.SET_PRINT_STYLEA(itemIndex, 'QRCodeErrorLevel', errorLevel)

    console.log(`二维码组件渲染完成: "${content}"`)
  }
  /**
   * 渲染表格组件（动态处理版）
   */
  private async renderTableComponent(
    component: any,
    labelData: any,
    left: number,
    top: number,
    width: number,
    height: number
  ): Promise<void> {
    console.log('--- 表格组件渲染开始 ---')
    console.log('表格配置:', {
      rows: component.rows,
      cols: component.cols,
      columnWidths: component.columnWidths,
      rowHeights: component.rowHeights,
      tableData: component.tableData?.length || 0,
      borderWidth: component.borderWidth,
      borderColor: component.borderColor
    })

    const tableData = component.tableData || []
    const rows = component.rows || 2
    const cols = component.cols || 2
    const columnWidths = component.columnWidths || []
    const rowHeights = component.rowHeights || []
    const borderWidth = component.borderWidth || 1
    const borderColor = component.borderColor || '#000000'

    // 先计算毫米单位的默认列宽和行高
    const defaultColWidthMm = component.width / cols
    const defaultRowHeightMm = component.height / rows
    
    // 再转换为像素单位（96 DPI）
    const defaultColWidth = Math.round(defaultColWidthMm / 25.4 * 96)
    const defaultRowHeight = Math.round(defaultRowHeightMm / 25.4 * 96)

    console.log('表格尺寸计算:', {
      表格总宽度: component.width + 'mm → ' + width + 'px',
      表格总高度: component.height + 'mm → ' + height + 'px',
      默认列宽: defaultColWidthMm + 'mm → ' + defaultColWidth + 'px',
      默认行高: defaultRowHeightMm + 'mm → ' + defaultRowHeight + 'px',
      列宽配置: columnWidths.map((w: number) => w + 'mm'),
      行高配置: rowHeights.map((h: number) => h + 'mm')
    })

    // 1. 绘制表格外边框
    this.CLODOP!.ADD_PRINT_RECT(top, left, width, height, 0, 1)
    const borderItemIndex = this.getNextItemIndex()
    this.CLODOP!.SET_PRINT_STYLEA(borderItemIndex, 'PenWidth', borderWidth)
    this.CLODOP!.SET_PRINT_STYLEA(borderItemIndex, 'PenColor', borderColor)
    console.log('表格外边框绘制完成')

    // 2. 绘制内部网格线（动态处理）
    await this.drawTableGrid(left, top, width, height, rows, cols, columnWidths, rowHeights, borderWidth, borderColor, defaultColWidth, defaultRowHeight)

    // 3. 创建单元格占用矩阵，动态处理合并单元格
    const cellMatrix: boolean[][] = Array(rows)
      .fill(null)
      .map(() => Array(cols).fill(false))

    console.log('=== 开始渲染表格内容 ===')

    // 4. 动态渲染表格内容
    let currentTop = top

    for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
      console.log(`--- 渲染第 ${rowIndex + 1} 行 ---`)
      const rowData = tableData[rowIndex] || []
      // 动态获取行高（先获取毫米值，再转换为像素）
      const rowHeightMm = rowHeights[rowIndex] || defaultRowHeightMm
      const rowHeight = Math.round(rowHeightMm / 25.4 * 96)

      let currentLeft = left
      let dataIndex = 0 // 用于跟踪rowData数组的索引

      for (let colIndex = 0; colIndex < cols; colIndex++) {
        console.log(`--- 检查单元格 [${rowIndex + 1}, ${colIndex + 1}] ---`)

        // 检查当前位置是否已被合并单元格占用
        if (cellMatrix[rowIndex][colIndex]) {
          console.log(
            `单元格 [${rowIndex + 1}, ${colIndex + 1}] 被合并单元格占用，跳过`
          )
          // 动态获取列宽（先获取毫米值，再转换为像素）
          const colWidthMm = columnWidths[colIndex] || defaultColWidthMm
          const colWidth = Math.round(colWidthMm / 25.4 * 96)
          currentLeft += colWidth
          continue
        }

        // 获取当前数据索引对应的单元格数据
        const cellData = rowData[dataIndex]
        // 动态获取列宽（先获取毫米值，再转换为像素）
        const colWidthMm = columnWidths[colIndex] || defaultColWidthMm
        const colWidth = Math.round(colWidthMm / 25.4 * 96)

        // 修复：如果当前列没有数据，跳过
        if (!cellData) {
          console.log(`单元格 [${rowIndex + 1}, ${colIndex + 1}] 无数据，跳过`)
          currentLeft += colWidth
          continue
        }

        if (cellData && !cellData.hidden) {
          // 动态处理合并单元格
          const colspan = cellData.colspan || 1
          const rowspan = cellData.rowspan || 1

          console.log('单元格信息:', {
            位置: `[${rowIndex + 1}, ${colIndex + 1}]`,
            内容: cellData.content,
            类型: cellData.type,
            合并列数: colspan,
            合并行数: rowspan,
            数据索引: dataIndex
          })

          // 动态计算合并后的实际宽度和高度（先计算毫米，再转换为像素）
          let cellWidthMm = 0
          for (let c = 0; c < colspan; c++) {
            const targetColIndex = colIndex + c
            if (targetColIndex < cols) {
              cellWidthMm += columnWidths[targetColIndex] || defaultColWidthMm
            }
          }
          const cellWidth = Math.round(cellWidthMm / 25.4 * 96)

          let cellHeightMm = 0
          for (let r = 0; r < rowspan; r++) {
            const targetRowIndex = rowIndex + r
            if (targetRowIndex < rows) {
              cellHeightMm += rowHeights[targetRowIndex] || defaultRowHeightMm
            }
          }
          const cellHeight = Math.round(cellHeightMm / 25.4 * 96)

          console.log('单元格最终渲染参数:', {
            位置: `(${currentLeft}px, ${currentTop}px)`,
            尺寸: `${cellWidth}px x ${cellHeight}px (${cellWidthMm}mm x ${cellHeightMm}mm)`
          })

          // 动态标记合并单元格占用的位置
          for (let r = 0; r < rowspan; r++) {
            for (let c = 0; c < colspan; c++) {
              const targetRow = rowIndex + r
              const targetCol = colIndex + c
              if (targetRow < rows && targetCol < cols) {
                cellMatrix[targetRow][targetCol] = true
              }
            }
          }

          // 动态渲染单元格内容
          await this.renderTableCell(
            cellData,
            labelData,
            currentLeft,
            currentTop,
            cellWidth,
            cellHeight
          )
          console.log(`单元格 [${rowIndex + 1}, ${colIndex + 1}] 渲染完成`)

          // 移动到下一个数据索引
          dataIndex++
        }

        currentLeft += colWidth
      }

      currentTop += rowHeight
    }

    console.log('--- 表格组件渲染完成 ---')
  }

  /**
   * 动态绘制表格网格线（支持单元格合并）
   */
  private async drawTableGrid(
    left: number,
    top: number,
    width: number,
    height: number,
    rows: number,
    cols: number,
    columnWidths: number[],
    rowHeights: number[],
    borderWidth: number,
    borderColor: string,
    defaultColWidth: number,
    defaultRowHeight: number
  ): Promise<void> {
    console.log('--- 跳过表格网格线绘制（支持单元格合并） ---')
    // 不绘制内部网格线，因为CLodop不支持单元格合并
    // 只绘制外边框，内容通过单元格边框来实现表格效果
    console.log('--- 表格网格线绘制完成（跳过内部网格线以支持合并） ---')
  }

  /**
   * 动态渲染表格单元格
   */
  private async renderTableCell(
    cellData: any,
    labelData: any,
    left: number,
    top: number,
    width: number,
    height: number
  ): Promise<void> {
    console.log('--- 单元格渲染详情 ---')
    console.log('单元格数据:', JSON.stringify(cellData, null, 2))
    console.log('单元格位置和尺寸:', {
      left: left / 10 + 'mm',
      top: top / 10 + 'mm',
      width: width / 10 + 'mm',
      height: height / 10 + 'mm'
    })

    // 首先绘制单元格边框来模拟表格效果
    this.CLODOP!.ADD_PRINT_RECT(top, left, width, height, 0, 1)
    const borderItemIndex = this.getNextItemIndex()
    this.CLODOP!.SET_PRINT_STYLEA(borderItemIndex, 'PenWidth', 1)
    this.CLODOP!.SET_PRINT_STYLEA(borderItemIndex, 'PenColor', '#000000')

    // 动态获取单元格类型
    const cellType = cellData.type || 'text'
    let content = cellData.content || ''

    console.log('单元格类型:', cellType)
    console.log('原始内容:', content)

    // 动态替换变量
    const originalContent = content
    content = this.replaceVariables(content, labelData)

    // 为内容留出边距，避免与边框重叠
    const contentPadding = 5 // 0.5mm的内边距
    const contentLeft = left + contentPadding
    const contentTop = top + contentPadding
    const contentWidth = width - contentPadding * 2
    const contentHeight = height - contentPadding * 2

    console.log('变量替换结果:', {
      原始: originalContent,
      替换后: content,
      是否有变化: originalContent !== content
    })

    // 动态处理不同类型的单元格内容
    switch (cellType) {
      case 'text':
        console.log('渲染文本单元格')
        // 添加文本（使用带内边距的坐标）
        this.CLODOP!.ADD_PRINT_TEXT(
          contentTop,
          contentLeft,
          contentWidth,
          contentHeight,
          content
        )

        // 动态设置文本样式
        const textItemIndex = this.getNextItemIndex()
        console.log('文本单元格项索引:', textItemIndex)

        // 动态字体大小转换
        const fontSize = Math.round((cellData.fontSize || 3) * 2.83465)
        console.log('字体大小:', {
          原始: cellData.fontSize || 3,
          转换后: fontSize + 'pt'
        })
        this.CLODOP!.SET_PRINT_STYLEA(textItemIndex, 'FontSize', fontSize)

        // 动态对齐方式 - CLodop的对齐方式需要特殊处理
        if (cellData.textAlign) {
          const align = TEXT_ALIGN_MAP[cellData.textAlign] || 1
          console.log('对齐方式:', cellData.textAlign, '→', align)
          this.CLODOP!.SET_PRINT_STYLEA(textItemIndex, 'Alignment', align)
        } else {
          // 默认居中对齐
          this.CLODOP!.SET_PRINT_STYLEA(textItemIndex, 'Alignment', 1)
        }

        // 垂直居中对齐 - 使用ItemOrientation实现
        this.CLODOP!.SET_PRINT_STYLEA(textItemIndex, 'ItemOrientation', 1)

        // 动态文字颜色
        if (cellData.textColor) {
          console.log('文字颜色:', cellData.textColor)
          this.CLODOP!.SET_PRINT_STYLEA(
            textItemIndex,
            'FontColor',
            cellData.textColor
          )
        }

        // 动态字体粗细
        if (cellData.fontWeight && cellData.fontWeight !== 'normal') {
          console.log('字体粗细:', cellData.fontWeight)
          this.CLODOP!.SET_PRINT_STYLEA(textItemIndex, 'Bold', 1)
        }

        // 动态字体样式
        if (cellData.fontStyle && cellData.fontStyle === 'italic') {
          console.log('字体样式: 斜体')
          this.CLODOP!.SET_PRINT_STYLEA(textItemIndex, 'Italic', 1)
        }

        // 动态字体族
        if (cellData.fontFamily) {
          console.log('字体族:', cellData.fontFamily)
          this.CLODOP!.SET_PRINT_STYLEA(
            textItemIndex,
            'FontName',
            cellData.fontFamily
          )
        }
        break

      case 'barcode':
        console.log('渲染条形码单元格')
        
        const barcodeFormat = cellData.barcodeFormat || cellData.format || 'CODE128'
        const codeType = BARCODE_TYPE_MAP[barcodeFormat] || '128A'
        console.log('条形码类型:', barcodeFormat, '→', codeType)

        this.CLODOP!.ADD_PRINT_BARCODE(
          contentTop,
          contentLeft,
          contentWidth,
          contentHeight,
          codeType,
          content
        )

        const barcodeItemIndex = this.getNextItemIndex()
        console.log('条形码单元格项索引:', barcodeItemIndex)

        // 动态显示文字设置
        const showText =
          cellData.displayValue !== false && cellData.showBarText !== false
        console.log('是否显示条形码文字:', showText)
        if (!showText) {
          this.CLODOP!.SET_PRINT_STYLEA(barcodeItemIndex, 'ShowBarText', 0)
        }
        break

      case 'qrcode':
        console.log('渲染二维码单元格')

        // 动态处理二维码内容 - 优先使用替换后的内容
        if (!content || content.trim() === '') {
          console.warn('二维码内容为空，尝试使用其他字段')
          // 动态尝试其他可能的二维码字段
          content =
            labelData.qrcodeContent ||
            labelData.barcode ||
            labelData.materialCode ||
            labelData.orderNumber ||
            ''
          console.log('使用备用二维码内容:', content)
        }

        console.log('最终二维码内容:', content)

        // 确保内容不为空
        if (!content || content.trim() === '') {
          console.error('二维码内容仍为空，使用默认值')
          content = 'NO_CONTENT'
        }

        // 二维码需要正方形区域，使用较小的边距
        const qrPadding = 10 // 1mm的内边距，给二维码留出足够空间
        const qrSize = Math.min(width - qrPadding * 2, height - qrPadding * 2)

        // 居中二维码
        const qrCenterLeft = left + (width - qrSize) / 2
        const qrCenterTop = top + (height - qrSize) / 2

        console.log('二维码渲染参数:', {
          原始区域: {
            left: left / 10,
            top: top / 10,
            width: width / 10,
            height: height / 10
          },
          二维码区域: {
            left: qrCenterLeft / 10,
            top: qrCenterTop / 10,
            size: qrSize / 10
          },
          内容: content
        })

        // 添加二维码
        this.CLODOP!.ADD_PRINT_BARCODE(
          qrCenterTop,
          qrCenterLeft,
          qrSize,
          qrSize,
          'QRCode',
          content
        )

        const qrItemIndex = this.getNextItemIndex()
        console.log('二维码单元格项索引:', qrItemIndex)

        // 动态纠错级别
        const errorLevel =
          cellData.errorCorrectionLevel || cellData.errorLevel || 'M'
        console.log('二维码纠错级别:', errorLevel)
        this.CLODOP!.SET_PRINT_STYLEA(qrItemIndex, 'QRCodeVersion', errorLevel)

        // 动态颜色设置 - 使用正确的属性名
        const foreColor = cellData.textColor || cellData.color || '#000000'
        const backColor =
          cellData.backgroundColor || cellData.bgColor || '#FFFFFF'
        console.log('二维码颜色:', { 前景色: foreColor, 背景色: backColor })

        // 设置二维码前景色和背景色
        if (foreColor !== '#000000') {
          this.CLODOP!.SET_PRINT_STYLEA(qrItemIndex, 'FontColor', foreColor)
        }
        if (backColor !== '#FFFFFF') {
          this.CLODOP!.SET_PRINT_STYLEA(qrItemIndex, 'BackColor', backColor)
        }
        break

      default:
        console.warn('不支持的单元格类型:', cellType, '，按文本处理')
        // 对于未知类型，按文本处理
        this.CLODOP!.ADD_PRINT_TEXT(
          contentTop,
          contentLeft,
          contentWidth,
          contentHeight,
          content
        )
        const defaultItemIndex = this.getNextItemIndex()
        this.CLODOP!.SET_PRINT_STYLEA(
          defaultItemIndex,
          'FontSize',
          Math.round(3 * 2.83465)
        )
        this.CLODOP!.SET_PRINT_STYLEA(defaultItemIndex, 'Alignment', 1) // 居中对齐
        this.CLODOP!.SET_PRINT_STYLEA(defaultItemIndex, 'ItemOrientation', 1) // 垂直居中
    }

    console.log('--- 单元格渲染完成 ---')
  }
  /**
   * 动态替换文本中的变量
   */
  private replaceVariables(text: string, labelData: any): string {
    if (!labelData) {
      console.log('变量替换: 没有标签数据，返回原文本')
      return text
    }

    console.log('--- 变量替换过程 ---')
    console.log('原始文本:', text)
    console.log('可用数据键:', Object.keys(labelData))

    let result = text
    const replacements: Array<{ key: string; value: any; found: boolean }> = []

    // 动态替换所有 ${变量名} 格式的变量
    Object.keys(labelData).forEach((key) => {
      const value = labelData[key]
      if (value !== undefined && value !== null) {
        const regex = new RegExp(`\\$\\{${key}\\}`, 'g')
        const matches = text.match(regex)
        if (matches) {
          result = result.replace(regex, String(value))
          replacements.push({
            key,
            value,
            found: true
          })
        } else {
          replacements.push({
            key,
            value,
            found: false
          })
        }
      }
    })

    console.log(
      '替换详情:',
      replacements.filter((r) => r.found)
    )
    console.log('替换结果:', result)
    console.log('是否有变化:', text !== result)

    // 检查是否还有未替换的变量
    const remainingVariables = result.match(/\$\{[^}]+\}/g)
    if (remainingVariables) {
      console.warn('未替换的变量:', remainingVariables)

      // 尝试智能匹配相似的字段名
      remainingVariables.forEach((variable) => {
        const varName = variable.replace(/\$\{|\}/g, '')
        console.log(`尝试智能匹配变量: ${varName}`)

        // 查找相似的字段名（忽略大小写、下划线、驼峰命名等差异）
        const similarKeys = Object.keys(labelData).filter((key) => {
          const normalizedKey = key
            .toLowerCase()
            .replace(/[_-]/g, '')
            .replace(/([A-Z])/g, '$1')
            .toLowerCase()
          const normalizedVar = varName
            .toLowerCase()
            .replace(/[_-]/g, '')
            .replace(/([A-Z])/g, '$1')
            .toLowerCase()
          return (
            normalizedKey.includes(normalizedVar) ||
            normalizedVar.includes(normalizedKey)
          )
        })

        if (similarKeys.length > 0) {
          const matchedKey = similarKeys[0]
          const matchedValue = labelData[matchedKey]
          console.log(
            `找到相似字段: ${varName} → ${matchedKey} = ${matchedValue}`
          )
          result = result.replace(variable, String(matchedValue))
        } else {
          console.warn(`无法匹配变量: ${varName}`)
          // 保留原变量，便于调试
        }
      })
    }

    console.log('最终替换结果:', result)
    return result
  }

  /**
   * 设置打印回调处理
   */
  private setupPrintCallback(): void {
    if (!this.CLODOP) return

    // 设置打印回调函数
    this.CLODOP.On_Return = (taskID: any, result: boolean) => {
      console.log('CLodop打印回调:', { taskID, result })

      // 查找对应的回调函数
      const callback = this.printCallbacks.get(String(taskID))
      if (callback) {
        callback(result)
        // 清理回调
        this.printCallbacks.delete(String(taskID))
      }
    }

    // 设置保持回调
    this.CLODOP.On_Return_Remain = true
  }

  /**
   * 注册打印回调
   */
  private registerPrintCallback(
    taskName: string,
    callback: (success: boolean) => void
  ): void {
    this.printCallbacks.set(taskName, callback)
  }

  /**
   * 获取当前打印项索引并递增
   */
  private getNextItemIndex(): number {
    return this.currentItemIndex++
  }

  /**
   * 批量打印多个标签
   */
  async printMultipleLabels(
    template: any,
    labelDataList: any[],
    config: PrintConfig = {}
  ): Promise<void> {
    console.log(`开始批量打印 ${labelDataList.length} 个标签`)

    if (!this.isReady()) {
      throw new Error('CLodop未初始化，请先调用initialize()方法')
    }

    try {
      // 根据用户选择的模式进行批量打印
      if (config.useImageMode) {
        console.log('批量打印使用图片模式')
        await this.printMultipleLabelsWithImages(
          template,
          labelDataList,
          config
        )
      } else {
        console.log('批量打印使用指令模式')
        await this.printMultipleLabelsWithInstructions(
          template,
          labelDataList,
          config
        )
      }
    } catch (error) {
      console.error('批量打印失败:', error)
      throw error
    }
  }

  /**
   * 使用图片模式批量打印
   */
  private async printMultipleLabelsWithImages(
    template: any,
    labelDataList: any[],
    config: PrintConfig
  ): Promise<void> {
    console.log('开始图片模式批量打印')

    // 初始化打印任务
    const taskName = `批量标签打印_图片模式_${Date.now()}`
    this.CLODOP!.PRINT_INIT(taskName)
    this.currentItemIndex = 0

    // 注册打印回调
    if (config.onPrintComplete) {
      this.registerPrintCallback(taskName, config.onPrintComplete)
    }

    // 打印机设置
    if (config.printerName) {
      this.setPrinter(config.printerName)
    }

    // 设置页面尺寸（使用 0.1毫米 作为单位）
    const width = template.canvasConfig?.width || 75
    const height = template.canvasConfig?.height || 50
    const pageWidthIn01mm = Math.round(width * 10)
    const pageHeightIn01mm = Math.round(height * 10)
    const pageName = template.name || ''
    
    console.log(`批量图片模式设置页面尺寸: ${width}mm x ${height}mm → ${pageWidthIn01mm} x ${pageHeightIn01mm} (0.1mm单位)`)
    this.CLODOP!.SET_PRINT_PAGESIZE(1, pageWidthIn01mm, pageHeightIn01mm, pageName)

    // 计算图片尺寸（使用像素单位，96 DPI）
    const imageWidthPx = Math.round(width / 25.4 * 96)
    const imageHeightPx = Math.round(height / 25.4 * 96)

    // 为每个标签生成图片并添加到打印任务
    for (let i = 0; i < labelDataList.length; i++) {
      const labelData = labelDataList[i]

      console.log(`生成第 ${i + 1} 个标签的图片`)

      // 生成当前标签的图片
      const imageBase64 = await this.generateImageFromTemplate(
        template,
        labelData
      )

      if (!imageBase64) {
        console.error(`第 ${i + 1} 个标签图片生成失败，跳过`)
        continue
      }

      // 如果不是第一个标签，添加分页
      if (i > 0) {
        this.CLODOP!.NEWPAGE()
      }

      // 添加图片到打印任务（使用像素单位）
      this.CLODOP!.ADD_PRINT_IMAGE(0, 0, imageWidthPx, imageHeightPx, imageBase64)
      const imgIndex = this.getNextItemIndex()
      this.CLODOP!.SET_PRINT_STYLEA(imgIndex, 'Stretch', 2) // 按比例缩放填满

      console.log(`第 ${i + 1} 个标签图片已添加到打印任务`)
    }

    // 执行打印
    if (config.preview !== false) {
      console.log('打开批量图片模式打印预览')
      this.CLODOP!.PREVIEW()

      console.log('批量图片模式预览窗口已打开，等待用户在预览窗口中确认打印')
    } else {
      console.log('直接批量图片模式打印')
      this.CLODOP!.PRINT()
    }

    console.log('批量图片模式打印任务完成')
  }

  /**
   * 使用指令模式批量打印
   */
  private async printMultipleLabelsWithInstructions(
    template: any,
    labelDataList: any[],
    config: PrintConfig
  ): Promise<void> {
    // 初始化打印任务
    const taskName = `批量标签打印_指令模式_${Date.now()}`
    this.CLODOP!.PRINT_INIT(taskName)
    this.currentItemIndex = 0 // 重置索引

    // 注册打印回调
    if (config.onPrintComplete) {
      this.registerPrintCallback(taskName, config.onPrintComplete)
    }

    // 打印机设置
    if (config.printerName) {
      this.setPrinter(config.printerName)
    }

    // 设置页面尺寸（使用 0.1毫米 作为单位）
    const width = template.canvasConfig?.width || 75
    const height = template.canvasConfig?.height || 50
    const pageWidthIn01mm = Math.round(width * 10)
    const pageHeightIn01mm = Math.round(height * 10)
    const pageName = template.name || ''
    
    console.log(`批量指令模式设置页面尺寸: ${width}mm x ${height}mm → ${pageWidthIn01mm} x ${pageHeightIn01mm} (0.1mm单位)`)
    this.CLODOP!.SET_PRINT_PAGESIZE(1, pageWidthIn01mm, pageHeightIn01mm, pageName)

    // 设置打印份数
    if (config.copies && config.copies > 1) {
      this.CLODOP!.SET_PRINT_STYLEA(0, 'Copies', config.copies)
    }

    // 渲染所有标签到同一个打印任务中
    for (let i = 0; i < labelDataList.length; i++) {
      const labelData = labelDataList[i]

      // 如果不是第一个标签，添加分页
      if (i > 0) {
        this.CLODOP!.NEWPAGE()
      }

      // 渲染当前标签
      await this.renderTemplateComponents(template, labelData)
    }

    // 执行打印
    if (config.preview !== false) {
      console.log('打开批量指令模式打印预览')
      this.CLODOP!.PREVIEW()

      // 预览模式下，CLodop会在用户点击预览窗口中的打印按钮时触发回调
      console.log('批量指令模式预览窗口已打开，等待用户在预览窗口中确认打印')
    } else {
      console.log('直接批量指令模式打印')
      this.CLODOP!.PRINT()

      // 直接打印模式下，也会触发回调
    }

    console.log('批量指令模式打印任务完成')
  }

  /**
   * 动态模板预处理器
   * 在渲染前对模板进行预处理，确保所有配置都是完整的
   */
  private preprocessTemplate(template: any): any {
    console.log('--- 模板预处理开始 ---')
    console.log('原始模板:', JSON.stringify(template, null, 2))

    // 深拷贝模板，避免修改原始数据
    const processedTemplate = JSON.parse(JSON.stringify(template))

    // 确保画布配置存在
    if (!processedTemplate.canvasConfig) {
      processedTemplate.canvasConfig = {
        width: DEFAULT_CONFIG.canvasWidth,
        height: DEFAULT_CONFIG.canvasHeight,
        unit: DEFAULT_CONFIG.unit
      }
      console.log('添加默认画布配置')
    }

    // 确保组件数组存在
    if (!processedTemplate.components) {
      processedTemplate.components = []
      console.log('添加空组件数组')
    }

    // 预处理每个组件
    processedTemplate.components.forEach((component: any, index: number) => {
      console.log(`预处理组件 ${index + 1}: ${component.type}`)

      // 确保基础属性存在
      component.x = component.x || 0
      component.y = component.y || 0
      component.width = component.width || 10
      component.height = component.height || 10

      // 根据组件类型进行特殊处理
      switch (component.type) {
        case 'table':
          this.preprocessTableComponent(component)
          break
        case 'text':
          this.preprocessTextComponent(component)
          break
        case 'qrcode':
          this.preprocessQrcodeComponent(component)
          break
        case 'barcode':
          this.preprocessBarcodeComponent(component)
          break
      }
    })

    console.log('--- 模板预处理完成 ---')
    console.log('处理后模板:', JSON.stringify(processedTemplate, null, 2))

    return processedTemplate
  }

  /**
   * 预处理表格组件
   */
  private preprocessTableComponent(component: any): void {
    console.log('预处理表格组件')

    // 确保基础表格属性
    component.rows = component.rows || 2
    component.cols = component.cols || 2
    component.borderWidth = component.borderWidth || DEFAULT_CONFIG.borderWidth
    component.borderColor = component.borderColor || DEFAULT_CONFIG.borderColor

    // 确保列宽配置
    if (
      !component.columnWidths ||
      component.columnWidths.length !== component.cols
    ) {
      console.log('生成默认列宽配置')
      const avgWidth = component.width / component.cols
      component.columnWidths = Array(component.cols).fill(avgWidth)
    }

    // 确保行高配置
    if (
      !component.rowHeights ||
      component.rowHeights.length !== component.rows
    ) {
      console.log('生成默认行高配置')
      const avgHeight = component.height / component.rows
      component.rowHeights = Array(component.rows).fill(avgHeight)
    }

    // 确保表格数据存在
    if (!component.tableData) {
      console.log('生成空表格数据')
      component.tableData = Array(component.rows)
        .fill(null)
        .map(() =>
          Array(component.cols)
            .fill(null)
            .map(() => ({
              content: '',
              type: 'text',
              textAlign: 'center',
              verticalAlign: 'middle'
            }))
        )
    }

    // 预处理表格数据中的单元格
    component.tableData.forEach((row: any[], rowIndex: number) => {
      if (!row) return
      row.forEach((cell: any, colIndex: number) => {
        if (!cell) return

        // 确保单元格基础属性
        cell.type = cell.type || 'text'
        cell.content = cell.content || ''
        cell.textAlign = cell.textAlign || 'center'
        cell.verticalAlign = cell.verticalAlign || 'middle'
        cell.fontSize = cell.fontSize || component.fontSize || DEFAULT_CONFIG.fontSize
        cell.textColor = cell.textColor || component.textColor || DEFAULT_CONFIG.textColor
        cell.colspan = cell.colspan || 1
        cell.rowspan = cell.rowspan || 1

        console.log(`预处理单元格 [${rowIndex + 1}, ${colIndex + 1}]:`, {
          type: cell.type,
          content: cell.content,
          colspan: cell.colspan,
          rowspan: cell.rowspan
        })
      })
    })
  }

  /**
   * 预处理文本组件
   */
  private preprocessTextComponent(component: any): void {
    console.log('预处理文本组件')

    component.content = component.content || component.text || ''
    component.fontSize = component.fontSize || DEFAULT_CONFIG.fontSize
    component.fontFamily = component.fontFamily || DEFAULT_CONFIG.fontFamily
    component.color = component.color || DEFAULT_CONFIG.textColor
    component.textAlign = component.textAlign || 'left'
    component.fontWeight = component.fontWeight || 'normal'
    component.fontStyle = component.fontStyle || 'normal'
  }

  /**
   * 预处理二维码组件
   */
  private preprocessQrcodeComponent(component: any): void {
    console.log('预处理二维码组件')

    component.content = component.content || ''
    component.errorCorrectionLevel = component.errorCorrectionLevel || DEFAULT_CONFIG.errorCorrectionLevel
    component.color = component.color || DEFAULT_CONFIG.textColor
    component.backgroundColor = component.backgroundColor || '#FFFFFF'
  }

  /**
   * 预处理条形码组件
   */
  private preprocessBarcodeComponent(component: any): void {
    console.log('预处理条形码组件')

    component.content = component.content || ''
    component.format = component.format || 'CODE128'
    component.displayValue = component.displayValue !== false
  }
}

// 创建单例实例
const clodopPrinter = new ClodopPrinter()

// 导出实例
export { clodopPrinter }