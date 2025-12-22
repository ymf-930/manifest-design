/**
 * 模板转图片转换器
 * 将标签设计引擎的模板转换为图片，然后发送给打印机
 */

import type { Component, Template, TableComponent, TextComponent, BarcodeComponent, QrcodeComponent } from '@/types'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'

export interface PrintData {
  [key: string]: string | number
}

export class TemplateToImageConverter {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private dpi = 203 // 打印机DPI
  private mmToPx = this.dpi / 25.4 // 1mm对应的像素数

  constructor() {
    this.canvas = document.createElement('canvas')
    this.ctx = this.canvas.getContext('2d')!
  }

  /**
   * 将模板转换为图片
   */
  async convertTemplateToImage(template: Template, data: PrintData): Promise<HTMLCanvasElement> {
    // 设置画布尺寸（基于模板配置）
    const widthPx = Math.round(template.canvasConfig.width * this.mmToPx)
    const heightPx = Math.round(template.canvasConfig.height * this.mmToPx)
    
    this.canvas.width = widthPx
    this.canvas.height = heightPx
    
    console.log(`========== 图片转换调试 ==========`)
    console.log(`模板尺寸: ${template.canvasConfig.width}mm x ${template.canvasConfig.height}mm`)
    console.log(`画布像素: ${widthPx}px x ${heightPx}px`)
    console.log(`DPI: ${this.dpi}, 转换率: ${this.mmToPx.toFixed(2)} px/mm`)
    console.log(`===================================`)
    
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
    const x = component.x * this.mmToPx
    const y = component.y * this.mmToPx
    const content = this.replaceVariables(component.content, data)
    
    this.ctx.save()
    
    // 设置字体
    const fontSize = component.fontSize * this.mmToPx / 3.5 // 调整字体大小比例
    this.ctx.font = `${fontSize}px ${component.fontFamily || 'Arial'}`
    this.ctx.fillStyle = component.color || '#000000'
    this.ctx.textAlign = (component.textAlign as CanvasTextAlign) || 'left'
    this.ctx.textBaseline = 'top'
    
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
    const startX = component.x * this.mmToPx
    const startY = component.y * this.mmToPx
    const totalWidth = component.width * this.mmToPx
    const totalHeight = component.height * this.mmToPx
    
    console.log(`渲染表格: 位置(${startX}, ${startY}), 尺寸(${totalWidth} x ${totalHeight})`)
    
    // 支持自定义列宽
    const columnWidths = (component as any).columnWidths || []
    const cellWidths: number[] = []
    
    if (columnWidths.length === component.cols) {
      // 使用自定义列宽（百分比）
      for (let i = 0; i < component.cols; i++) {
        cellWidths[i] = totalWidth * (columnWidths[i] / 100)
      }
    } else {
      // 均分列宽
      const cellWidth = totalWidth / component.cols
      for (let i = 0; i < component.cols; i++) {
        cellWidths[i] = cellWidth
      }
    }
    
    // 计算列的起始位置
    const columnStartX: number[] = [startX]
    for (let i = 1; i < component.cols; i++) {
      columnStartX[i] = columnStartX[i - 1] + cellWidths[i - 1]
    }
    
    const cellHeight = totalHeight / component.rows
    
    // 绘制表格边框
    if (component.borderWidth > 0) {
      this.ctx.strokeStyle = component.borderColor || '#000000'
      this.ctx.lineWidth = component.borderWidth
      
      // 外边框
      this.ctx.strokeRect(startX, startY, totalWidth, totalHeight)
      
      // 创建合并单元格映射
      const mergedCells = new Set<string>()
      if (component.tableData) {
        for (let row = 0; row < component.tableData.length; row++) {
          const rowData = component.tableData[row]
          for (let col = 0; col < rowData.length; col++) {
            const cellData = rowData[col]
            if (cellData && typeof cellData === 'object' && 'content' in cellData) {
              const colspan = cellData.colspan || 1
              const rowspan = cellData.rowspan || 1
              
              // 标记被合并的单元格
              for (let r = row; r < row + rowspan && r < component.rows; r++) {
                for (let c = col; c < col + colspan && c < component.cols; c++) {
                  if (r !== row || c !== col) { // 不包括起始单元格
                    mergedCells.add(`${r}-${c}`)
                  }
                }
              }
            }
          }
        }
      }
      
      // 垂直分隔线 - 跳过合并单元格的边界
      for (let col = 1; col < component.cols; col++) {
        const x = columnStartX[col]
        
        for (let row = 0; row < component.rows; row++) {
          const currentCellKey = `${row}-${col-1}`
          const nextCellKey = `${row}-${col}`
          
          // 检查是否需要绘制这段分隔线
          let shouldDraw = true
          
          // 检查当前行是否有跨列合并
          if (component.tableData && row < component.tableData.length) {
            const rowData = component.tableData[row]
            for (let c = 0; c < rowData.length; c++) {
              const cellData = rowData[c]
              if (cellData && typeof cellData === 'object' && 'content' in cellData) {
                const colspan = cellData.colspan || 1
                if (colspan > 1 && c <= col - 1 && c + colspan > col) {
                  shouldDraw = false
                  break
                }
              }
            }
          }
          
          if (shouldDraw) {
            const y1 = startY + row * cellHeight
            const y2 = startY + (row + 1) * cellHeight
            this.ctx.beginPath()
            this.ctx.moveTo(x, y1)
            this.ctx.lineTo(x, y2)
            this.ctx.stroke()
          }
        }
      }
      
      // 水平分隔线 - 跳过合并单元格的边界
      for (let row = 1; row < component.rows; row++) {
        const y = startY + row * cellHeight
        
        for (let col = 0; col < component.cols; col++) {
          const currentCellKey = `${row-1}-${col}`
          const nextCellKey = `${row}-${col}`
          
          // 检查是否需要绘制这段分隔线
          let shouldDraw = true
          
          // 检查当前列是否有跨行合并
          if (component.tableData) {
            for (let r = 0; r < component.tableData.length && r < row; r++) {
              const rowData = component.tableData[r]
              if (col < rowData.length) {
                const cellData = rowData[col]
                if (cellData && typeof cellData === 'object' && 'content' in cellData) {
                  const rowspan = cellData.rowspan || 1
                  if (rowspan > 1 && r <= row - 1 && r + rowspan > row) {
                    shouldDraw = false
                    break
                  }
                }
              }
            }
          }
          
          if (shouldDraw) {
            const x1 = columnStartX[col]
            const x2 = col + 1 < component.cols ? columnStartX[col + 1] : startX + totalWidth
            this.ctx.beginPath()
            this.ctx.moveTo(x1, y)
            this.ctx.lineTo(x2, y)
            this.ctx.stroke()
          }
        }
      }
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
              const cellStartY = startY + row * cellHeight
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
              
              const actualCellHeight = cellHeight * rowspan
              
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
                // 对于二维码，使用单元格的较小尺寸作为最大尺寸，确保二维码保持正方形
                const maxQrSize = Math.min(actualCellWidth - 8, actualCellHeight - 8)
                await this.renderQRCode(cellContent, cellStartX + 4, cellStartY + 4, maxQrSize, cellData)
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
    
    const fontSize = (cellData.fontSize || component.fontSize || 8) * this.mmToPx / 3.5
    this.ctx.font = `${fontSize}px ${component.fontFamily || 'Arial'}`
    this.ctx.fillStyle = cellData.textColor || component.textColor || '#000000'
    
    // 文本对齐
    const textAlign = cellData.textAlign || 'left'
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
    this.ctx.textBaseline = 'middle'
    
    // 处理长文本换行
    const maxWidth = width - 8 // 减去内边距
    const lines = this.wrapText(content, maxWidth, fontSize)
    const lineHeight = fontSize * 1.2
    const totalTextHeight = lines.length * lineHeight
    const startY = textY - totalTextHeight / 2
    
    lines.forEach((line, index) => {
      this.ctx.fillText(line, textX, startY + index * lineHeight)
    })
    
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

      // 创建临时canvas生成条形码
      const barcodeCanvas = document.createElement('canvas')
      
      // 使用模板中定义的高度或默认值
      const customHeight = cellData.barcodeHeight ? cellData.barcodeHeight * this.mmToPx / 8 : height * 0.6
      const barcodeHeight = Math.min(customHeight, height * 0.8)
      
      JsBarcode(barcodeCanvas, filteredContent, {
        format: cellData.barcodeFormat || 'CODE128',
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
  private async renderQRCode(content: string, x: number, y: number, maxSize: number, cellData: any): Promise<void> {
    try {
      console.log(`渲染二维码: 内容="${content}", 位置(${x}, ${y}), 最大尺寸=${maxSize}`)
      
      // 检查内容是否为空或仍然是变量格式（未解析）
      if (!content || content.trim() === '' || content.includes('${')) {
        console.warn('二维码内容为空或未解析，内容:', content)
        this.renderCellText('二维码', x, y, maxSize, maxSize, { textAlign: 'center' }, {} as TableComponent)
        return
      }

      // 计算二维码的实际尺寸 - 保持正方形
      const customSize = cellData.qrcodeSize ? cellData.qrcodeSize * this.mmToPx / 8 : 60
      const qrSize = Math.min(customSize, maxSize) // 使用较小的尺寸确保二维码是正方形
      
      console.log(`二维码尺寸计算: customSize=${customSize}, qrSize=${qrSize}, maxSize=${maxSize}`)
      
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
          // 二维码应该保持正方形，使用相同的宽度和高度
          const drawSize = qrSize
          // 在单元格中居中显示
          const drawX = x + (maxSize - drawSize) / 2
          const drawY = y + (maxSize - drawSize) / 2
          console.log(`绘制二维码: drawSize=${drawSize}, drawX=${drawX}, drawY=${drawY}`)
          this.ctx.drawImage(img, drawX, drawY, drawSize, drawSize)
          resolve()
        }
        img.onerror = () => {
          console.error('二维码图片加载失败')
          this.renderCellText('二维码错误', x, y, maxSize, maxSize, { textAlign: 'center' }, {} as TableComponent)
          resolve()
        }
        img.src = qrDataURL
      })
    } catch (error) {
      console.error('二维码生成失败:', error)
      // 失败时显示文本
      this.renderCellText('二维码错误', x, y, maxSize, maxSize, { textAlign: 'center' }, {} as TableComponent)
    }
  }

  /**
   * 渲染条形码组件
   */
  private async renderBarcodeComponent(component: BarcodeComponent, data: PrintData): Promise<void> {
    const content = this.replaceVariables(component.content, data)
    const x = component.x * this.mmToPx
    const y = component.y * this.mmToPx
    const width = component.width * this.mmToPx
    const height = component.height * this.mmToPx
    
    await this.renderBarcode(content, x, y, width, height, component)
  }

  /**
   * 渲染二维码组件
   */
  private async renderQrcodeComponent(component: QrcodeComponent, data: PrintData): Promise<void> {
    const content = this.replaceVariables(component.content, data)
    const x = component.x * this.mmToPx
    const y = component.y * this.mmToPx
    const size = Math.min(component.width, component.height) * this.mmToPx
    
    await this.renderQRCode(content, x, y, size, component)
  }

  /**
   * 渲染形状组件
   */
  private renderShapeComponent(component: Component, data: PrintData): void {
    const x = component.x * this.mmToPx
    const y = component.y * this.mmToPx
    const width = component.width * this.mmToPx
    const height = component.height * this.mmToPx
    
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