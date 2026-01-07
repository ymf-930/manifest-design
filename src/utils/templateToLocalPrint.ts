/**
 * 模板转本地打印转换器
 * 将标签设计引擎的模板转换为适合本地打印机的格式
 */

import type { Template, PrintData, TableComponent } from '@/types'
import { layoutTable } from '@/utils/tableLayout'
import { templateToImage } from './templateToImage'
// 移除自定义ZPL实现，使用成熟的ZPL SDK组件

export interface LocalPrintOptions {
  // 打印方式
  printMode: 'text' | 'image' | 'html' | 'zpl'
  // 纸张设置
  paperSize?: string // 'A4', 'A5', 'custom'
  paperWidth?: number // mm
  paperHeight?: number // mm
  // 边距设置
  marginTop?: number // mm
  marginBottom?: number // mm
  marginLeft?: number // mm
  marginRight?: number // mm
  // 字体设置
  fontSize?: number // pt
  fontFamily?: string
  // 图片设置（仅图片模式）
  imageFormat?: 'png' | 'jpeg'
  imageQuality?: number
  imageDpi?: number
  // ZPL设置（仅ZPL模式） - 现在使用ZebraPrinter组件处理
  zplOptions?: {
    ip?: string
    port?: string
    labelSize?: string
    copies?: number
  }
}

export class TemplateToLocalPrintConverter {
  private defaultOptions: LocalPrintOptions = {
    printMode: 'html',
    paperSize: 'A4',
    marginTop: 10,
    marginBottom: 10,
    marginLeft: 10,
    marginRight: 10,
    fontSize: 12,
    fontFamily: 'Arial, sans-serif',
    imageFormat: 'png',
    imageQuality: 0.9,
    imageDpi: 300,
    zplOptions: {
      ip: '127.0.0.1',
      port: '9099',
      labelSize: '75*50',
      copies: 1
    }
  }

  /**
   * 将模板转换为本地打印格式
   */
  async convertTemplate(
    template: Template, 
    data: PrintData, 
    options: Partial<LocalPrintOptions> = {}
  ): Promise<{
    content: string
    contentType: 'text/plain' | 'text/html' | 'image/png' | 'image/jpeg' | 'application/zpl'
    printOptions: any
  }> {
    const opts = { ...this.defaultOptions, ...options }
    
    switch (opts.printMode) {
      case 'text':
        return this.convertToText(template, data, opts)
      case 'image':
        return await this.convertToImage(template, data, opts)
      case 'zpl':
        return this.convertToZPL(template, data, opts)
      case 'html':
      default:
        return this.convertToHTML(template, data, opts)
    }
  }

  /**
   * 转换为纯文本格式
   */
  private convertToText(template: Template, data: PrintData, options: LocalPrintOptions): {
    content: string
    contentType: 'text/plain'
    printOptions: any
  } {
    const lines: string[] = []
    
    // 添加标题
    lines.push('物料标签')
    lines.push('='.repeat(50))
    lines.push('')
    
    // 处理模板组件
    const sortedComponents = [...template.components].sort((a, b) => a.y - b.y)
    
    for (const component of sortedComponents) {
      if (!component.visible) continue
      
      switch (component.type) {
        case 'text':
          const textContent = this.replaceVariables(component.content, data)
          if (textContent.trim()) {
            lines.push(textContent)
          }
          break
          
        case 'table':
          const tableLines = this.convertTableToText(component as TableComponent, data)
          lines.push(...tableLines)
          break
          
        case 'barcode':
          const barcodeContent = this.replaceVariables(component.content, data)
          lines.push(`条形码: ${barcodeContent}`)
          break
          
        case 'qrcode':
          const qrcodeContent = this.replaceVariables(component.content, data)
          lines.push(`二维码: ${qrcodeContent}`)
          break
      }
    }
    
    lines.push('')
    lines.push('='.repeat(50))
    lines.push(`打印时间: ${new Date().toLocaleString()}`)
    
    return {
      content: lines.join('\n'),
      contentType: 'text/plain',
      printOptions: {
        fontSize: options.fontSize,
        fontFamily: options.fontFamily,
        margins: {
          top: options.marginTop,
          bottom: options.marginBottom,
          left: options.marginLeft,
          right: options.marginRight
        }
      }
    }
  }

  /**
   * 转换为ZPL格式（斑马打印机专用）
   * 注意：ZPL模式现在推荐使用ZebraPrinter组件处理
   */
  private convertToZPL(template: Template, data: PrintData, options: LocalPrintOptions): {
    content: string
    contentType: 'application/zpl'
    printOptions: any
  } {
    // 返回模板和数据的JSON格式，由ZebraPrinter组件处理实际的ZPL转换
    const zplData = {
      template,
      data,
      options: options.zplOptions,
      message: 'Use ZebraPrinter component for ZPL printing'
    }
    
    return {
      content: JSON.stringify(zplData, null, 2),
      contentType: 'application/zpl',
      printOptions: {
        printerType: 'zebra',
        zplOptions: options.zplOptions,
        useComponent: true // 标识需要使用组件处理
      }
    }
  }

  /**
   * 转换为HTML格式
   */
  private convertToHTML(template: Template, data: PrintData, options: LocalPrintOptions): {
    content: string
    contentType: 'text/html'
    printOptions: any
  } {
    const { width, height } = template.canvasConfig
    
    // 计算缩放比例，将mm转换为合适的显示尺寸
    const scale = Math.min(200 / width, 280 / height) // 限制最大显示尺寸
    const displayWidth = width * scale
    const displayHeight = height * scale
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>标签打印</title>
  <style>
    @page {
      size: ${options.paperSize || 'A4'};
      margin: ${options.marginTop}mm ${options.marginRight}mm ${options.marginBottom}mm ${options.marginLeft}mm;
    }
    
    body {
      font-family: ${options.fontFamily};
      font-size: ${options.fontSize}pt;
      margin: 0;
      padding: 20px;
      background: white;
    }
    
    .label-container {
      width: ${displayWidth}mm;
      height: ${displayHeight}mm;
      border: 2px solid #333;
      position: relative;
      margin: 0 auto;
      background: white;
      page-break-inside: avoid;
    }
    
    .component {
      position: absolute;
      overflow: hidden;
    }
    
    .text-component {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 1mm;
      font-weight: normal;
    }
    
    .table-component {
      border-collapse: collapse;
      width: 100%;
      height: 100%;
    }
    
    .table-component td {
      border: 1px solid #333;
      padding: 1mm;
      text-align: center;
      vertical-align: middle;
      font-size: 10pt;
      word-wrap: break-word;
    }
    
    .barcode-component, .qrcode-component {
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px dashed #666;
      background: #f9f9f9;
      font-size: 8pt;
      color: #666;
    }
    
    .print-info {
      text-align: center;
      margin-top: 10mm;
      font-size: 10pt;
      color: #666;
    }
    
    @media print {
      body { padding: 0; }
      .print-info { display: none; }
    }
  </style>
</head>
<body>
  <div class="label-container">
    ${this.generateHTMLComponents(template, data, scale)}
  </div>
  
  <div class="print-info">
    标签尺寸: ${width}×${height}mm | 打印时间: ${new Date().toLocaleString()}
  </div>
</body>
</html>`

    return {
      content: html,
      contentType: 'text/html',
      printOptions: {
        paperSize: options.paperSize,
        margins: {
          top: options.marginTop,
          bottom: options.marginBottom,
          left: options.marginLeft,
          right: options.marginRight
        }
      }
    }
  }

  /**
   * 转换为图片格式
   */
  private async convertToImage(template: Template, data: PrintData, options: LocalPrintOptions): Promise<{
    content: string
    contentType: 'image/png' | 'image/jpeg'
    printOptions: any
  }> {
    // 使用现有的图片转换器
    const canvas = await templateToImage.convertTemplateToImage(template, data)
    
    const format = options.imageFormat === 'jpeg' ? 'image/jpeg' : 'image/png'
    const dataURL = canvas.toDataURL(format, options.imageQuality)
    
    return {
      content: dataURL,
      contentType: format,
      printOptions: {
        paperSize: options.paperSize,
        margins: {
          top: options.marginTop,
          bottom: options.marginBottom,
          left: options.marginLeft,
          right: options.marginRight
        },
        imageOptions: {
          dpi: options.imageDpi,
          quality: options.imageQuality
        }
      }
    }
  }

  /**
   * 生成HTML组件
   */
  private generateHTMLComponents(template: Template, data: PrintData, scale: number): string {
    const components: string[] = []
    
    // 按zIndex排序
    const sortedComponents = [...template.components].sort((a, b) => a.zIndex - b.zIndex)
    
    for (const component of sortedComponents) {
      if (!component.visible) continue
      
      const x = component.x * scale
      const y = component.y * scale
      const width = component.width * scale
      const height = component.height * scale
      
      const style = `left: ${x}mm; top: ${y}mm; width: ${width}mm; height: ${height}mm;`
      
      switch (component.type) {
        case 'text':
          const textContent = this.replaceVariables(component.content, data)
          components.push(`
            <div class="component text-component" style="${style}">
              ${this.escapeHtml(textContent)}
            </div>
          `)
          break
          
        case 'table':
          const tableHTML = this.convertTableToHTML(component as TableComponent, data, scale)
          components.push(`
            <div class="component" style="${style}">
              ${tableHTML}
            </div>
          `)
          break
          
        case 'barcode':
          const barcodeContent = this.replaceVariables(component.content, data)
          components.push(`
            <div class="component barcode-component" style="${style}">
              条形码<br>${this.escapeHtml(barcodeContent)}
            </div>
          `)
          break
          
        case 'qrcode':
          const qrcodeContent = this.replaceVariables(component.content, data)
          components.push(`
            <div class="component qrcode-component" style="${style}">
              二维码<br>${this.escapeHtml(qrcodeContent.substring(0, 20))}...
            </div>
          `)
          break
          
        case 'horizontal-line':
        case 'vertical-line':
          components.push(`
            <div class="component" style="${style} border-top: 1px solid #333;"></div>
          `)
          break
          
        case 'rectangle':
          components.push(`
            <div class="component" style="${style} border: 1px solid #333;"></div>
          `)
          break
      }
    }
    
    return components.join('\n')
  }

  /**
   * 将表格转换为文本
   */
  private convertTableToText(component: TableComponent, data: PrintData): string[] {
    const lines: string[] = []
    
    if (!component.tableData) return lines
    
    // 计算列宽
    const totalWidth = 50 // 总字符宽度
    const colWidths = component.columnWidths || []
    const normalizedWidths = colWidths.length > 0 
      ? colWidths.map(w => Math.floor(w / 100 * totalWidth))
      : Array(component.cols).fill(Math.floor(totalWidth / component.cols))
    
    // 处理表格数据
    for (let row = 0; row < Math.min(component.rows, component.tableData.length); row++) {
      const rowData = component.tableData[row]
      const cells: string[] = []
      
      for (let col = 0; col < Math.min(component.cols, rowData.length); col++) {
        const cellData = rowData[col]
        if (cellData && typeof cellData === 'object' && 'content' in cellData) {
          let content = this.replaceVariables(cellData.content, data)
          
          // 处理特殊类型
          if (cellData.type === 'barcode') {
            content = `[条码:${content}]`
          } else if (cellData.type === 'qrcode') {
            content = `[二维码]`
          }
          
          // 截断过长的内容
          const maxWidth = normalizedWidths[col] - 2
          if (content.length > maxWidth) {
            content = content.substring(0, maxWidth - 3) + '...'
          }
          
          cells.push(content.padEnd(normalizedWidths[col]))
        } else {
          cells.push(''.padEnd(normalizedWidths[col]))
        }
      }
      
      lines.push('|' + cells.join('|') + '|')
      
      // 添加分隔线
      if (row === 0) {
        const separator = normalizedWidths.map(w => '-'.repeat(w)).join('+')
        lines.push('+' + separator + '+')
      }
    }
    
    return lines
  }

  /**
   * 将表格转换为HTML
   */
  private convertTableToHTML(component: TableComponent, data: PrintData, scale: number): string {
    if (!component.tableData) return ''
    
    const layout = layoutTable(component)
    let html = '<table class="table-component">'
    
    // 处理表格数据
    const processedCells = new Set<string>()
    
    for (let row = 0; row < Math.min(component.rows, component.tableData.length); row++) {
      html += '<tr>'
      const rowData = component.tableData[row]
      
      let tableCol = 0
      let dataIndex = 0
      
      while (tableCol < component.cols && dataIndex < rowData.length) {
        const cellKey = `${row}-${tableCol}`
        
        if (processedCells.has(cellKey)) {
          tableCol++
          continue
        }
        
        const cellData = rowData[dataIndex]
        
        if (cellData && typeof cellData === 'object' && 'content' in cellData) {
          let content = this.replaceVariables(cellData.content, data)
          const colspan = cellData.colspan || 1
          const rowspan = cellData.rowspan || 1
          
          // 标记合并单元格
          for (let r = row; r < row + rowspan && r < component.rows; r++) {
            for (let c = tableCol; c < tableCol + colspan && c < component.cols; c++) {
              processedCells.add(`${r}-${c}`)
            }
          }
          
          // 处理特殊类型
          if (cellData.type === 'barcode') {
            content = `[条码: ${content}]`
          } else if (cellData.type === 'qrcode') {
            content = '[二维码]'
          }
          
          const colspanAttr = colspan > 1 ? ` colspan="${colspan}"` : ''
          const rowspanAttr = rowspan > 1 ? ` rowspan="${rowspan}"` : ''
          
          html += `<td${colspanAttr}${rowspanAttr}>${this.escapeHtml(content)}</td>`
          tableCol += colspan
        } else {
          html += '<td></td>'
          tableCol++
        }
        dataIndex++
      }
      
      html += '</tr>'
    }
    
    html += '</table>'
    return html
  }

  /**
   * 替换变量
   */
  private replaceVariables(content: string, data: PrintData): string {
    return content.replace(/\$\{([^}]+)\}/g, (match, key) => {
      // 处理特殊变量
      if (key === 'barcodeContent') {
        return this.generateBarcodeContent(data)
      }
      if (key === 'qrcodeContent') {
        return this.generateQrcodeContent(data)
      }
      
      // 处理数据映射
      const mappedKey = this.mapVariableKey(key)
      const value = data[mappedKey]
      return value !== undefined ? String(value) : match
    })
  }

  /**
   * 映射变量键名
   */
  private mapVariableKey(key: string): string {
    const keyMap: Record<string, string> = {
      'orderNumber': 'orderNumber',
      'batchNo': 'batchNumber',
      'supplierName': 'supplier',
      'materialCode': 'materialCode',
      'materialDescription': 'materialDescription',
      'qty': 'quantity',
      'unit': 'unit'
    }
    
    return keyMap[key] || key
  }

  /**
   * 生成条码内容
   */
  private generateBarcodeContent(data: PrintData): string {
    return String(data.materialCode || 'DEFAULT-BARCODE')
  }

  /**
   * 生成二维码内容
   */
  private generateQrcodeContent(data: PrintData): string {
    const qrcodeData = {
      mc: String(data.materialCode || 'DEFAULT-MAT'),
      sc: String(data.supplierCode || data.supplier || 'DEFAULT-SUP'),
      on: String(data.orderNumber || 'DEFAULT-ORDER'),
      bn: String(data.batchNumber || 'DEFAULT-BATCH'),
      qty: String(data.quantity || '1')
    }
    
    return JSON.stringify(qrcodeData)
  }

  /**
   * HTML转义
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }
}

// 导出单例实例
export const templateToLocalPrint = new TemplateToLocalPrintConverter()
export default templateToLocalPrint