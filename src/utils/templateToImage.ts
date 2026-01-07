/**
 * 模板转图片转换器
 * 将标签设计引擎的模板转换为图片，然后发送给打印机
 */

import type { Component, Template, TableComponent, TextComponent, BarcodeComponent, QrcodeComponent, PrintData } from '@/types'
import { layoutTable } from '@/utils/tableLayout'
import { 
  CoordinateConverter, 
  FontSizeConverter, 
  BarcodeQRSizeConverter, 
  TableRenderingUnifier,
  TextRenderingUnifier,
  RENDERING_CONSTANTS 
} from '@/utils/renderingUnification'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'

export class TemplateToImageConverter {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private dpi = RENDERING_CONSTANTS.DPI // 使用统一的DPI
  // 图片预览使用更大的转换率以确保清晰度和合适的显示大小
  private mmToPx = 5.0 // 图片预览保持更高的分辨率
  
  // 使用统一的边距设置
  private readonly MARGIN_LEFT = RENDERING_CONSTANTS.PRINT_MARGINS.LEFT
  private readonly MARGIN_TOP = RENDERING_CONSTANTS.PRINT_MARGINS.TOP
  private readonly MARGIN_RIGHT = RENDERING_CONSTANTS.PRINT_MARGINS.RIGHT
  private readonly MARGIN_BOTTOM = RENDERING_CONSTANTS.PRINT_MARGINS.BOTTOM

  constructor() {
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')!
  }

  /**
   * 将毫米坐标转换为像素坐标，并添加边距
   */
  private mmToPxWithMargin(mmValue: number, isX: boolean = true): number {
    return CoordinateConverter.canvasToImage(mmValue, isX)
  }

  /**
   * 将毫米尺寸转换为像素尺寸（不添加边距）
   */
  private mmToPxSize(mmValue: number): number {
    return CoordinateConverter.sizeToImage(mmValue)
  }

  /**
   * 将模板转换为图片
   */
  async convertTemplateToImage(template: Template, data: PrintData): Promise<HTMLCanvasElement> {
    // 设置画布尺寸（基于模板配置 + 边距）
    // 画布需要包含边距空间，这样内容偏移后不会被裁剪
    const templateWidthMm = template.canvasConfig.width
    const templateHeightMm = template.canvasConfig.height
    const canvasWidthMm = templateWidthMm + this.MARGIN_LEFT + this.MARGIN_RIGHT
    const canvasHeightMm = templateHeightMm + this.MARGIN_TOP + this.MARGIN_BOTTOM
    
    const widthPx = Math.round(canvasWidthMm * this.mmToPx)
    const heightPx = Math.round(canvasHeightMm * this.mmToPx)
    
    this.canvas.width = widthPx
    this.canvas.height = heightPx
    
    console.log(`========== 图片转换调试（含边距） ==========`)
    console.log(`模板尺寸: ${templateWidthMm}mm x ${templateHeightMm}mm`)
    console.log(`画布尺寸（含边距）: ${canvasWidthMm}mm x ${canvasHeightMm}mm`)
    console.log(`画布像素: ${widthPx}px x ${heightPx}px`)
    console.log(`边距设置: 左${this.MARGIN_LEFT}mm, 上${this.MARGIN_TOP}mm, 右${this.MARGIN_RIGHT}mm, 下${this.MARGIN_BOTTOM}mm`)
    console.log(`DPI: ${this.dpi}, 转换率: ${this.mmToPx.toFixed(2)} px/mm`)
    console.log(`=======================================`)
    
    // 设置白色背景
    this.ctx.fillStyle = '#FFFFFF'
    this.ctx.fillRect(0, 0, widthPx, heightPx)
    
    // 按zIndex排序组件
    const sortedComponents = [...template.components].sort((a, b) => a.zIndex - b.zIndex)
    
    // 渲染每个组件
    for (const component of sortedComponents) {
      if (!component.visible) continue
      
      await this.renderComponent(component, data, template)
    }
    
    return this.canvas
  }

  /**
   * 渲染单个组件
   */
  private async renderComponent(component: Component, data: PrintData, template: Template): Promise<void> {
    switch (component.type) {
      case 'text':
        this.renderTextComponent(component as TextComponent, data)
        break
      case 'table':
        await this.renderTableComponent(component as TableComponent, data, template)
        break
      case 'barcode':
        await this.renderBarcodeComponent(component as BarcodeComponent, data)
        break
      case 'qrcode':
        await this.renderQrcodeComponent(component as QrcodeComponent, data)
        break
      case 'horizontal-line':
      case 'vertical-line':
      case 'rectangle':
        this.renderShapeComponent(component, data)
        break
    }
  }

  /**
   * 渲染文本组件
   */
  private renderTextComponent(component: TextComponent, data: PrintData): void {
    const x = this.mmToPxWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToPxWithMargin(component.y, false)  // Y坐标添加上边距
    const content = this.replaceVariables(component.content, data)
    
    this.ctx.save()
    
    // 使用统一的文本渲染参数
    const renderParams = TextRenderingUnifier.getTextRenderingParams(component, 'image')
    
    this.ctx.font = `${renderParams.fontSize}px ${renderParams.fontFamily}`
    this.ctx.fillStyle = renderParams.color
    this.ctx.textAlign = (renderParams.textAlign as CanvasTextAlign) || 'left'
    this.ctx.textBaseline = 'top'
    
    console.log(`图片文本渲染: 设计器${component.fontSize}mm -> 像素${renderParams.fontSize}px`)
    
    // 处理旋转
    if (component.rotation) {
      this.ctx.translate(x, y)
      this.ctx.rotate((component.rotation * Math.PI) / 180)
      this.ctx.fillText(content, 0, 0)
    } else {
      this.ctx.fillText(content, x, y)
    }
    
    this.ctx.restore()
  }

  /**
   * 渲染表格组件
   */
  private async renderTableComponent(component: TableComponent, data: PrintData, template: Template): Promise<void> {
    const startX = this.mmToPxWithMargin(component.x, true)   // X坐标添加左边距
    const startY = this.mmToPxWithMargin(component.y, false)  // Y坐标添加上边距
    const totalWidth = this.mmToPxSize(component.width)       // 宽度不添加边距
    const totalHeight = this.mmToPxSize(component.height)     // 高度不添加边距
    
    console.log(`渲染表格: 位置(${startX}, ${startY}), 尺寸(${totalWidth} x ${totalHeight})`)

    // 统一布局（与画布 / 指令共用逻辑）
    const layout = layoutTable(component)

    // 列宽 / 起点（像素）
    const cellWidths: number[] = []
    const columnStartX: number[] = []

    for (let i = 0; i < layout.cols; i++) {
      cellWidths[i] = this.mmToPxSize(layout.colWidthsMm[i])
      columnStartX[i] = startX + this.mmToPxSize(layout.colStartMm[i])
    }

    // 行起点 / 高度（像素）
    const rowStartPx: number[] = []
    const rowHeightsPx: number[] = []

    for (let i = 0; i < layout.rows; i++) {
      rowStartPx[i] = startY + this.mmToPxSize(layout.rowStartMm[i])
      rowHeightsPx[i] = this.mmToPxSize(layout.rowHeightsMm[i])
    }
    
    // 绘制表格边框（完全使用 layout 的线段，保证与画布/指令一致）
    if (component.borderWidth > 0) {
      this.ctx.strokeStyle = component.borderColor || '#000000'
      this.ctx.lineWidth = component.borderWidth

      // 水平线
      layout.horizontalBorders.forEach(seg => {
        const x1 = Math.round(startX + this.mmToPxSize(seg.xMm))
        const x2 = Math.round(x1 + this.mmToPxSize(seg.widthMm))
        const y = Math.round(startY + this.mmToPxSize(seg.yMm))
        this.ctx.beginPath()
        this.ctx.moveTo(x1, y)
        this.ctx.lineTo(x2, y)
        this.ctx.stroke()
      })

      // 垂直线
      layout.verticalBorders.forEach(seg => {
        const x = Math.round(startX + this.mmToPxSize(seg.xMm))
        const y1 = Math.round(startY + this.mmToPxSize(seg.yMm))
        const y2 = Math.round(y1 + this.mmToPxSize(seg.heightMm))
        this.ctx.beginPath()
        this.ctx.moveTo(x, y1)
        this.ctx.lineTo(x, y2)
        this.ctx.stroke()
      })
    }
    
    // 填充表格内容
    if (component.tableData) {
      // 创建已处理单元格的映射，避免重复渲染合并单元格
      const processedCells = new Set<string>()
      
      for (let row = 0; row < Math.min(component.rows, component.tableData.length); row++) {
        const rowData = component.tableData[row]
        
        // 使用智能映射来处理 colspan 和 rowspan
        let tableCol = 0  // 表格中的实际列位置
        let dataIndex = 0 // 数据数组中的索引
        
        while (tableCol < component.cols && dataIndex < rowData.length) {
          const cellKey = `${row}-${tableCol}`
          
          // 跳过已处理的合并单元格
          if (processedCells.has(cellKey)) {
            tableCol++
            continue
          }
          
          const cellData = rowData[dataIndex]
          
          if (cellData && typeof cellData === 'object' && 'content' in cellData) {
            const cellContent = this.replaceVariables(cellData.content, data)
            console.log(`处理单元格 [${row},${tableCol}]: type=${cellData.type}, content="${cellData.content}" -> "${cellContent}"`)
            
            // 对于二维码，即使内容为空也要尝试渲染（可能是变量未解析）
            const shouldRender = cellContent.trim() || cellData.type === 'qrcode'
            
            if (shouldRender) {
              
              const cellStartX = columnStartX[tableCol]
              const cellStartY = rowStartPx[row]
              const cellWidth = cellWidths[tableCol]
              
              // 计算跨行跨列
              const colspan = cellData.colspan || 1
              const rowspan = cellData.rowspan || 1
              
              console.log(`单元格 [${row},${tableCol}] 跨度: colspan=${colspan}, rowspan=${rowspan}`)
              
              let actualCellWidth = cellWidth
              if (colspan > 1) {
                for (let i = 1; i < colspan && tableCol + i < component.cols; i++) {
                  actualCellWidth += cellWidths[tableCol + i]
                }
              }
              
              // 按布局的行高叠加计算真实高度
              let actualCellHeight = 0
              for (let r = row; r < row + rowspan && r < layout.rows; r++) {
                actualCellHeight += rowHeightsPx[r]
              }
              
              console.log(`单元格 [${row},${tableCol}] 实际尺寸: ${actualCellWidth} x ${actualCellHeight}`)
              
              // 标记所有被合并的单元格为已处理
              for (let r = row; r < row + rowspan && r < component.rows; r++) {
                for (let c = tableCol; c < tableCol + colspan && c < component.cols; c++) {
                  processedCells.add(`${r}-${c}`)
                }
              }
              
              if (cellData.type === 'barcode') {
                console.log(`渲染条形码: [${row},${tableCol}]`)
                await this.renderBarcode(cellContent, cellStartX + 4, cellStartY + 4, actualCellWidth - 8, actualCellHeight - 8, cellData)
              } else if (cellData.type === 'qrcode') {
                console.log(`渲染二维码: [${row},${tableCol}], 内容="${cellContent}"`)
                // 对于二维码，在合并单元格中完美居中
                // 直接传递单元格的起始位置和尺寸，让renderQRCode内部处理居中
                await this.renderQRCode(cellContent, cellStartX, cellStartY, actualCellWidth, actualCellHeight, cellData)
              } else {
                console.log(`渲染文本: [${row},${tableCol}]`)
                // 文本
                this.renderCellText(cellContent, cellStartX, cellStartY, actualCellWidth, actualCellHeight, cellData, component)
              }
              
              // 跳过被 colspan 占用的列
              tableCol += colspan
            } else {
              console.log(`单元格 [${row},${tableCol}] 内容为空，跳过渲染`)
              tableCol++
            }
          } else {
            tableCol++
          }
          dataIndex++
        }
      }
    }
  }

  /**
   * 渲染单元格文本
   */
  private renderCellText(content: string, x: number, y: number, width: number, height: number, cellData: any, component: TableComponent): void {
    this.ctx.save()
    
    // 使用统一的表格渲染参数
    const renderParams = TableRenderingUnifier.getCellRenderingParams(cellData, component, 'image')
    
    this.ctx.font = `${renderParams.fontSize}px ${component.fontFamily || 'Arial'}`
    this.ctx.fillStyle = renderParams.textColor
    
    console.log(`表格文本渲染: 设计器${cellData.fontSize || component.fontSize || 8}mm -> 像素${renderParams.fontSize}px`)
    
    // 文本对齐
    const textAlign = renderParams.textAlign
    let textX = x + 4 // 默认左对齐，4px内边距
    
    if (textAlign === 'center') {
      textX = x + width / 2
      this.ctx.textAlign = 'center'
    } else if (textAlign === 'right') {
      textX = x + width - 4
      this.ctx.textAlign = 'right'
    } else {
      this.ctx.textAlign = 'left'
    }
    
    // 垂直居中
    const textY = y + height / 2
    
    // 处理长文本换行
    const maxWidth = width - 8 // 减去内边距
    const lines = this.wrapText(content, maxWidth, renderParams.fontSize)
    
    if (lines.length === 1) {
      // 单行文本：使用 middle 基线，简单居中
      this.ctx.textBaseline = 'middle'
      // 添加小幅向下偏移，补偿视觉居中效果
      const adjustedY = textY + renderParams.fontSize * 0.05 // 向下偏移字体大小的5%
      this.ctx.fillText(lines[0], textX, adjustedY)
    } else {
      // 多行文本：使用 top 基线，手动计算垂直居中位置
      this.ctx.textBaseline = 'top'
      const lineHeight = renderParams.fontSize * 1.15 // 稍微减小行高系数，让行间距更紧凑
      const totalTextHeight = lines.length * lineHeight
      // 添加小幅向下偏移，改善视觉居中效果
      const startY = textY - totalTextHeight / 2 + renderParams.fontSize * 0.1
      
      lines.forEach((line, index) => {
        this.ctx.fillText(line, textX, startY + index * lineHeight)
      })
    }
    
    this.ctx.restore()
  }

  /**
   * 文本换行处理
   */
  private wrapText(text: string, maxWidth: number, fontSize: number): string[] {
    const words = text.split('')
    const lines: string[] = []
    let currentLine = ''
    
    this.ctx.save()
    this.ctx.font = `${fontSize}px Arial`
    
    for (const char of words) {
      const testLine = currentLine + char
      const metrics = this.ctx.measureText(testLine)
      
      if (metrics.width > maxWidth && currentLine !== '') {
        lines.push(currentLine)
        currentLine = char
      } else {
        currentLine = testLine
      }
    }
    
    if (currentLine) {
      lines.push(currentLine)
    }
    
    this.ctx.restore()
    return lines
  }

  /**
   * 渲染条形码
   */
  private async renderBarcode(content: string, x: number, y: number, width: number, height: number, cellData: any): Promise<void> {
    try {
      // 检查内容是否为空
      if (!content || content.trim() === '') {
        console.warn('条形码内容为空，显示占位文本')
        this.renderCellText('条形码', x, y, width, height, { textAlign: 'center' }, {} as TableComponent)
        return
      }

      // 过滤条形码内容，移除中文字符和特殊字符，只保留ASCII字符
      let filteredContent = content
        .replace(/[\u4e00-\u9fff]/g, '') // 移除中文字符
        .replace(/[^\x20-\x7E]/g, '') // 只保留ASCII可打印字符
        .replace(/[-]{2,}/g, '-') // 合并多个连续的横线
        .replace(/^-+|-+$/g, '') // 移除开头和结尾的横线
        .trim() // 移除首尾空格
      
      // 如果过滤后内容为空或太短，使用原始内容的数字和字母部分
      if (!filteredContent || filteredContent.length < 3) {
        filteredContent = content.replace(/[^A-Za-z0-9]/g, '').substring(0, 20)
      }
      
      // 最终检查，确保有有效内容
      if (!filteredContent || filteredContent.length < 1) {
        filteredContent = 'INVALID'
      }
      
      filteredContent = filteredContent.substring(0, 50) // 限制长度

      if (!filteredContent || filteredContent.length < 1) {
        console.warn('条形码内容过滤后为空，使用默认内容')
        this.renderCellText('无效条码', x, y, width, height, { textAlign: 'center' }, {} as TableComponent)
        return
      }

      console.log(`条形码内容过滤: "${content}" -> "${filteredContent}"`)

      // 验证并规范化条码格式
      const validFormats = [
        'CODE128', 'CODE128A', 'CODE128B', 'CODE128C',
        'EAN13', 'EAN8', 'EAN5', 'EAN2',
        'UPC', 'CODE39', 'ITF14', 'ITF',
        'MSI', 'MSI10', 'MSI11', 'MSI1010', 'MSI1110',
        'pharmacode', 'codabar'
      ]
      
      let format = cellData.barcodeFormat || 'CODE128'
      // 转换为大写并验证
      format = format.toUpperCase()
      if (!validFormats.includes(format)) {
        console.warn(`无效的条码格式: ${format}，使用默认格式 CODE128`)
        format = 'CODE128'
      }

      // 创建临时canvas生成条形码
      const barcodeCanvas = document.createElement('canvas')
      
      // 使用统一的条形码高度转换
      const designHeightMm = cellData.barcodeHeight ? cellData.barcodeHeight : height / this.mmToPx
      const barcodeHeights = BarcodeQRSizeConverter.getBarcodeHeight(designHeightMm, height)
      const barcodeHeight = Math.min(barcodeHeights.imageHeight, height * 0.8)
      
      JsBarcode(barcodeCanvas, filteredContent, {
        format: format,
        width: 2,
        height: barcodeHeight,
        displayValue: cellData.displayValue !== false,
        fontSize: 10,
        margin: 0
      })
      
      // 计算居中位置
      const drawWidth = Math.min(width, barcodeCanvas.width)
      const drawHeight = Math.min(height, barcodeCanvas.height)
      const drawX = x + (width - drawWidth) / 2
      const drawY = y + (height - drawHeight) / 2
      
      this.ctx.drawImage(barcodeCanvas, drawX, drawY, drawWidth, drawHeight)
    } catch (error) {
      console.error('条形码生成失败:', error)
      // 失败时显示文本
      this.renderCellText('条形码错误', x, y, width, height, { textAlign: 'center' }, {} as TableComponent)
    }
  }

  /**
   * 渲染二维码
   */
  private async renderQRCode(content: string, x: number, y: number, cellWidth: number, cellHeight: number, cellData: any): Promise<void> {
    try {
      console.log(`渲染二维码: 内容="${content}", 位置(${x}, ${y}), 单元格尺寸=${cellWidth}x${cellHeight}`)
      
      // 检查内容是否为空或仍然是变量格式（未解析）
      if (!content || content.trim() === '' || content.includes('${')) {
        console.warn('二维码内容为空或未解析，内容:', content)
        this.renderCellText('二维码', x, y, cellWidth, cellHeight, { textAlign: 'center' }, {} as TableComponent)
        return
      }

      // 使用统一的二维码尺寸转换
      let designSizeMm = 15 // 默认尺寸
      if (cellData.qrcodeSize) {
        designSizeMm = cellData.qrcodeSize / this.mmToPx // 像素转毫米
      } else {
        // 使用单元格的较小边作为参考
        designSizeMm = Math.min(cellWidth, cellHeight) / this.mmToPx
      }
      
      const qrSizes = BarcodeQRSizeConverter.getQRCodeSize(designSizeMm)
      
      // 计算可用空间（留出边距）
      const availableWidth = cellWidth - 8  // 左右各留4像素边距
      const availableHeight = cellHeight - 8 // 上下各留4像素边距
      const maxAvailableSize = Math.min(availableWidth, availableHeight)
      
      // 最终二维码尺寸
      const qrSize = Math.min(qrSizes.imageSize, maxAvailableSize)
      
      console.log(`二维码尺寸计算: designSizeMm=${designSizeMm}, imageSize=${qrSizes.imageSize}, maxAvailableSize=${maxAvailableSize}, qrSize=${qrSize}`)
      
      const qrDataURL = await QRCode.toDataURL(content, {
        errorCorrectionLevel: cellData.qrcodeErrorLevel || 'M',
        margin: 0, // 减小边距
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: qrSize
      })
      
      console.log('二维码生成成功，开始绘制')
      
      return new Promise<void>((resolve) => {
        const img = new Image()
        img.onload = () => {
          // 在单元格中完美居中
          const drawX = x + (cellWidth - qrSize) / 2
          const drawY = y + (cellHeight - qrSize) / 2
          console.log(`绘制二维码: qrSize=${qrSize}, drawX=${drawX}, drawY=${drawY}, 单元格中心=(${x + cellWidth/2}, ${y + cellHeight/2})`)
          this.ctx.drawImage(img, drawX, drawY, qrSize, qrSize)
          resolve()
        }
        img.onerror = () => {
          console.error('二维码图片加载失败')
          this.renderCellText('二维码错误', x, y, cellWidth, cellHeight, { textAlign: 'center' }, {} as TableComponent)
          resolve()
        }
        img.src = qrDataURL
      })
    } catch (error) {
      console.error('二维码生成失败:', error)
      // 失败时显示文本
      this.renderCellText('二维码错误', x, y, cellWidth, cellHeight, { textAlign: 'center' }, {} as TableComponent)
    }
  }

  /**
   * 渲染条形码组件
   */
  private async renderBarcodeComponent(component: BarcodeComponent, data: PrintData): Promise<void> {
    const content = this.replaceVariables(component.content, data)
    const x = this.mmToPxWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToPxWithMargin(component.y, false)  // Y坐标添加上边距
    const width = this.mmToPxSize(component.width)       // 宽度不添加边距
    const height = this.mmToPxSize(component.height)     // 高度不添加边距
    
    await this.renderBarcode(content, x, y, width, height, component)
  }

  /**
   * 渲染二维码组件
   */
  private async renderQrcodeComponent(component: QrcodeComponent, data: PrintData): Promise<void> {
    const content = this.replaceVariables(component.content, data)
    const x = this.mmToPxWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToPxWithMargin(component.y, false)  // Y坐标添加上边距
    const width = this.mmToPxSize(component.width)       // 宽度
    const height = this.mmToPxSize(component.height)     // 高度
    
    await this.renderQRCode(content, x, y, width, height, component)
  }

  /**
   * 渲染形状组件
   */
  private renderShapeComponent(component: Component, data: PrintData): void {
    const x = this.mmToPxWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToPxWithMargin(component.y, false)  // Y坐标添加上边距
    const width = this.mmToPxSize(component.width)       // 宽度不添加边距
    const height = this.mmToPxSize(component.height)     // 高度不添加边距
    
    this.ctx.strokeStyle = (component as any).strokeColor || '#000000'
    this.ctx.lineWidth = (component as any).strokeWidth || 1
    
    if (component.type === 'horizontal-line' || component.type === 'vertical-line') {
      this.ctx.beginPath()
      this.ctx.moveTo(x, y)
      this.ctx.lineTo(x + width, y + height)
      this.ctx.stroke()
    } else if (component.type === 'rectangle') {
      this.ctx.strokeRect(x, y, width, height)
    }
  }

  /**
   * 替换变量
   */
  private replaceVariables(content: string, data: PrintData): string {
    const result = content.replace(/\$\{([^}]+)\}/g, (match, key) => {
      // 处理特殊的条码组合规则
      if (key === 'barcodeContent') {
        const barcodeContent = this.generateBarcodeContent(data)
        console.log(`生成条码内容: ${barcodeContent}`)
        return barcodeContent
      }
      if (key === 'qrcodeContent') {
        const qrcodeContent = this.generateQrcodeContent(data)
        console.log(`生成二维码内容: ${qrcodeContent}`)
        return qrcodeContent
      }
      
      const value = data[key]
      const finalValue = value !== undefined ? String(value) : match
      console.log(`变量替换: ${key} = ${finalValue}`)
      return finalValue
    })
    
    console.log(`变量替换结果: "${content}" -> "${result}"`)
    return result
  }

  /**
   * 生成条码内容：简化为只使用物料编码
   */
  private generateBarcodeContent(data: PrintData): string {
    // 简化条码内容：只使用物料编码
    const materialCode = (data.materialCode || '').toString()
    
    // 过滤掉中文字符，只保留英文数字和基本符号
    const barcodeContent = materialCode
      .replace(/[\u4e00-\u9fff]/g, '') // 移除中文字符
      .replace(/[^\w-]/g, '') // 只保留字母、数字、下划线和横线
    
    return barcodeContent || 'DEFAULT-BARCODE'
  }

  /**
   * 生成二维码内容
   */
  private generateQrcodeContent(data: PrintData): string {
    // 确保所有字段都有值，避免生成空内容
    const qrcodeData = {
      mc: data.materialCode || 'DEFAULT-MAT',
      sc: data.supplierCode || data.supplier || 'DEFAULT-SUP',
      on: data.orderNumber || 'DEFAULT-ORDER',
      bn: data.batchNumber || 'DEFAULT-BATCH',
      qty: data.quantity || '1'
    }
    
    // 使用简单的键值对格式，确保内容不为空
    const parts = [
      `MC:${qrcodeData.mc}`,
      `SC:${qrcodeData.sc}`,
      `ON:${qrcodeData.on}`,
      `BN:${qrcodeData.bn}`,
      `QTY:${qrcodeData.qty}`
    ]
    
    const result = parts.join('|')
    console.log('生成二维码内容:', result)
    return result
  }

  /**
   * 将画布转换为图片数据URL
   */
  getImageDataURL(format: string = 'image/png'): string {
    return this.canvas.toDataURL(format)
  }

  /**
   * 将画布转换为Blob
   */
  async getImageBlob(format: string = 'image/png', quality?: number): Promise<Blob> {
    return new Promise((resolve) => {
      this.canvas.toBlob((blob) => {
        resolve(blob!)
      }, format, quality)
    })
  }

  /**
   * 获取画布尺寸信息
   */
  getCanvasInfo() {
    return {
      width: this.canvas.width,
      height: this.canvas.height,
      widthMM: this.canvas.width / this.mmToPx,
      heightMM: this.canvas.height / this.mmToPx,
      dpi: this.dpi
    }
  }
}

// 导出单例实例
export const templateToImage = new TemplateToImageConverter()
export default templateToImage