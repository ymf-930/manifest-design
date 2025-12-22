/**
 * 模板转打印指令转换器
 * 将标签设计引擎的模板转换为TSC打印指令
 */

import type { Component, Template, TableComponent, TextComponent, BarcodeComponent, QrcodeComponent } from '@/types'
import GBK from 'gbk.js'

export interface PrintData {
  [key: string]: string | number
}

export class TemplateToPrintConverter {
  private mmToDots = 8 // 基于简化模板成功经验调整：110mm对应约880点
  // 简化模板使用 BOX 24,24,800,500 成功打印，说明：
  // 实际可用宽度：800-24=776点 ≈ 104mm，所以 1mm ≈ 7.46点
  // 但为了兼容性，我们使用 8 点/mm，并调整坐标计算

  /**
   * 设置DPI转换率（用于调试不同打印机）
   */
  setDPI(dpi: number): void {
    this.mmToDots = dpi / 25.4
    console.log(`DPI设置更新: ${dpi} DPI = ${this.mmToDots.toFixed(2)} dots/mm`)
  }

  /**
   * 生成DPI测试打印指令
   */
  generateDPITestCommands(): string[] {
    const commands: string[] = []
    
    commands.push('SIZE 110 mm,70 mm\r\n')
    commands.push('CLS\r\n')
    commands.push('SPEED 4\r\n')
    commands.push('DENSITY 10\r\n')
    
    // 测试不同位置的文本，验证DPI设置
    commands.push('TEXT 80,80,"3",0,1,1,"10mm,10mm"\r\n')      // 10mm,10mm
    commands.push('TEXT 240,80,"3",0,1,1,"30mm,10mm"\r\n')     // 30mm,10mm  
    commands.push('TEXT 400,80,"3",0,1,1,"50mm,10mm"\r\n')     // 50mm,10mm
    commands.push('TEXT 560,80,"3",0,1,1,"70mm,10mm"\r\n')     // 70mm,10mm
    commands.push('TEXT 720,80,"3",0,1,1,"90mm,10mm"\r\n')     // 90mm,10mm
    
    commands.push('TEXT 80,160,"3",0,1,1,"10mm,20mm"\r\n')     // 10mm,20mm
    commands.push('TEXT 240,160,"3",0,1,1,"30mm,20mm"\r\n')    // 30mm,20mm
    commands.push('TEXT 400,160,"3",0,1,1,"50mm,20mm"\r\n')    // 50mm,20mm
    commands.push('TEXT 560,160,"3",0,1,1,"70mm,20mm"\r\n')    // 70mm,20mm
    commands.push('TEXT 720,160,"3",0,1,1,"90mm,20mm"\r\n')    // 90mm,20mm
    
    commands.push('TEXT 80,320,"3",0,1,1,"10mm,40mm"\r\n')     // 10mm,40mm
    commands.push('TEXT 240,320,"3",0,1,1,"30mm,40mm"\r\n')    // 30mm,40mm
    commands.push('TEXT 400,320,"3",0,1,1,"50mm,40mm"\r\n')    // 50mm,40mm
    commands.push('TEXT 560,320,"3",0,1,1,"70mm,40mm"\r\n')    // 70mm,40mm
    commands.push('TEXT 720,320,"3",0,1,1,"90mm,40mm"\r\n')    // 90mm,40mm
    
    commands.push('TEXT 80,480,"3",0,1,1,"10mm,60mm"\r\n')     // 10mm,60mm
    commands.push('TEXT 240,480,"3",0,1,1,"30mm,60mm"\r\n')    // 30mm,60mm
    commands.push('TEXT 400,480,"3",0,1,1,"50mm,60mm"\r\n')    // 50mm,60mm
    commands.push('TEXT 560,480,"3",0,1,1,"70mm,60mm"\r\n')    // 70mm,60mm
    commands.push('TEXT 720,480,"3",0,1,1,"90mm,60mm"\r\n')    // 90mm,60mm
    
    // 绘制边界框
    commands.push('BOX 80,80,720,480,1\r\n')  // 从10mm到90mm，10mm到60mm的框
    
    commands.push('PRINT 1,1\r\n')
    
    console.log('DPI测试指令:', commands.join(''))
    return commands
  }

  /**
   * 生成DPI测试的打印数据
   */
  generateDPITestData(): Uint8Array {
    const commands = this.generateDPITestCommands()
    const commandString = commands.join('')
    return new Uint8Array(GBK.encode(commandString))
  }

  /**
   * 将模板转换为TSC打印指令
   */
  convertTemplate(template: Template, data: PrintData): string[] {
    const commands: string[] = []
    
    // 不设置CODEPAGE，使用默认编码
    // commands.push('CODEPAGE UTF-8\r\n')
    
    // 使用模板的画布配置尺寸，而不是写死的尺寸
    const canvasWidth = template.canvasConfig.width
    const canvasHeight = template.canvasConfig.height
    const unit = template.canvasConfig.unit || 'mm'
    
    commands.push(`SIZE ${canvasWidth} ${unit},${canvasHeight} ${unit}\r\n`)
    console.log(`========== 打印调试信息 ==========`)
    console.log(`模板尺寸: ${canvasWidth}${unit} x ${canvasHeight}${unit}`)
    console.log(`DPI转换率: 1mm = ${this.mmToDots} dots`)
    console.log(`理论打印区域: ${canvasWidth * this.mmToDots} x ${canvasHeight * this.mmToDots} 点`)
    console.log(`实际标签纸: 110mm x 70mm = ${110 * this.mmToDots} x ${70 * this.mmToDots} 点`)
    console.log(`===================================`)
    
    // 设置间隙
    commands.push('GAP 2 mm,0 mm\r\n')
    
    // 清除缓存
    commands.push('CLS\r\n')
    
    // 设置打印方向（正常）
    commands.push('DIRECTION 0\r\n')
    
    // 设置打印速度和浓度
    commands.push('SPEED 4\r\n')
    commands.push('DENSITY 10\r\n')
    
    // 设置参考点
    commands.push('REFERENCE 0,0\r\n')
    
    // 按zIndex排序组件
    const sortedComponents = [...template.components].sort((a, b) => a.zIndex - b.zIndex)
    
    // 转换每个组件
    for (const component of sortedComponents) {
      if (!component.visible) continue
      
      const componentCommands = this.convertComponent(component, data, template)
      commands.push(...componentCommands)
    }
    
    // 在打印指令最后添加一些调试信息
    console.log('TSC指令统计:')
    console.log('- 总指令数:', commands.length)
    console.log('- TEXT指令数:', commands.filter(cmd => cmd.startsWith('TEXT')).length)
    console.log('- BARCODE指令数:', commands.filter(cmd => cmd.startsWith('BARCODE')).length)
    console.log('- QRCODE指令数:', commands.filter(cmd => cmd.startsWith('QRCODE')).length)
    
    // 打印指令
    commands.push('PRINT 1,1\r\n')
    
    return commands
  }

  /**
   * 转换单个组件
   */
  private convertComponent(component: Component, data: PrintData, template: Template): string[] {
    const commands: string[] = []
    
    switch (component.type) {
      case 'text':
        commands.push(...this.convertTextComponent(component as TextComponent, data))
        break
      case 'table':
        commands.push(...this.convertTableComponent(component as TableComponent, data, template))
        break
      case 'barcode':
        commands.push(...this.convertBarcodeComponent(component as BarcodeComponent, data))
        break
      case 'qrcode':
        commands.push(...this.convertQrcodeComponent(component as QrcodeComponent, data))
        break
      case 'horizontal-line':
      case 'vertical-line':
      case 'rectangle':
        commands.push(...this.convertShapeComponent(component, data))
        break
    }
    
    return commands
  }

  /**
   * 转换文本组件
   */
  private convertTextComponent(component: TextComponent, data: PrintData): string[] {
    const commands: string[] = []
    
    const x = Math.round(component.x * this.mmToDots)
    const y = Math.round(component.y * this.mmToDots)
    const content = this.replaceVariables(component.content, data)
    
    // 计算字体大小（TSC字体大小参数）
    const fontSizeParam = Math.max(1, Math.round(component.fontSize / 8))
    
    // 文本对齐转换
    let rotation = component.rotation || 0
    
    // 检查是否包含中文字符
    if (this.containsChinese(content)) {
      // 使用中文字体
      commands.push(`TEXT ${x},${y},"TSS24.BF2",${rotation},${fontSizeParam},${fontSizeParam},"${this.escapeText(content)}"\r\n`)
    } else {
      // 使用英文字体
      commands.push(`TEXT ${x},${y},"3",${rotation},${fontSizeParam},${fontSizeParam},"${this.escapeText(content)}"\r\n`)
    }
    
    return commands
  }

  /**
   * 转换表格组件 - 支持单元格合并的智能边框绘制
   */
  private convertTableComponent(component: TableComponent, data: PrintData, template: Template): string[] {
    const commands: string[] = []
    
    const startX = Math.round(component.x * this.mmToDots)
    const startY = Math.round(component.y * this.mmToDots)
    const totalWidth = Math.round(component.width * this.mmToDots)
    const totalHeight = Math.round(component.height * this.mmToDots)
    
    console.log(`========== 表格转换调试（支持单元格合并） ==========`)
    console.log(`表格位置: x=${component.x}mm, y=${component.y}mm`)
    console.log(`表格尺寸: ${component.width}mm x ${component.height}mm`)
    console.log(`转换后位置: (${startX}, ${startY}) 点`)
    console.log(`转换后尺寸: ${totalWidth} x ${totalHeight} 点`)
    
    // 支持自定义列宽，如果没有定义则均分
    const columnWidths = (component as any).columnWidths || []
    const cellWidths: number[] = []
    
    if (columnWidths.length === component.cols) {
      // 使用自定义列宽（百分比）
      for (let i = 0; i < component.cols; i++) {
        cellWidths[i] = Math.round(totalWidth * (columnWidths[i] / 100))
      }
      console.log('使用自定义列宽:', columnWidths, '转换为像素:', cellWidths)
    } else {
      // 均分列宽
      const cellWidth = Math.round(totalWidth / component.cols)
      for (let i = 0; i < component.cols; i++) {
        cellWidths[i] = cellWidth
      }
      console.log('使用均分列宽:', cellWidths)
    }
    
    // 计算列的起始位置
    const columnStartX: number[] = [startX]
    for (let i = 1; i < component.cols; i++) {
      columnStartX[i] = columnStartX[i - 1] + cellWidths[i - 1]
    }
    
    const cellHeight = Math.round(totalHeight / component.rows)
    
    console.log(`单元格高度: ${cellHeight}, 行数:${component.rows}, 列数:${component.cols}`)
    console.log(`列宽度:`, cellWidths)
    console.log(`列起始位置:`, columnStartX)
    
    // 创建单元格合并映射
    const mergeMap = new Map<string, {colspan: number, rowspan: number}>()
    const occupiedCells = new Set<string>()
    
    if (component.tableData) {
      for (let row = 0; row < Math.min(component.rows, component.tableData.length); row++) {
        const rowData = component.tableData[row]
        for (let col = 0; col < Math.min(component.cols, rowData.length); col++) {
          const cellData = rowData[col]
          if (cellData && typeof cellData === 'object' && 'content' in cellData) {
            const colspan = cellData.colspan || 1
            const rowspan = cellData.rowspan || 1
            
            if (colspan > 1 || rowspan > 1) {
              mergeMap.set(`${row}-${col}`, {colspan, rowspan})
              
              // 标记被占用的单元格
              for (let r = row; r < row + rowspan && r < component.rows; r++) {
                for (let c = col; c < col + colspan && c < component.cols; c++) {
                  if (r !== row || c !== col) {
                    occupiedCells.add(`${r}-${c}`)
                  }
                }
              }
            }
          }
        }
      }
    }
    
    console.log('单元格合并映射:', Array.from(mergeMap.entries()))
    console.log('被占用的单元格:', Array.from(occupiedCells))
    
    // 绘制表格边框 - 智能处理单元格合并
    if (component.borderWidth > 0) {
      // 绘制外边框 - 使用分别绘制的方式确保显示
      const endX = startX + totalWidth
      const endY = startY + totalHeight
      const borderWidth = component.borderWidth
      
      // 上边框
      commands.push(`BAR ${startX},${startY},${totalWidth},${borderWidth}\r\n`)
      // 下边框
      commands.push(`BAR ${startX},${endY - borderWidth},${totalWidth},${borderWidth}\r\n`)
      // 左边框
      commands.push(`BAR ${startX},${startY},${borderWidth},${totalHeight}\r\n`)
      // 右边框
      commands.push(`BAR ${endX - borderWidth},${startY},${borderWidth},${totalHeight}\r\n`)
      
      // 绘制内部分隔线 - 考虑单元格合并
      
      // 水平分隔线（行分隔线）
      for (let row = 1; row < component.rows; row++) {
        const y = startY + row * cellHeight
        
        // 检查这一行的每一列是否需要水平分隔线
        let currentX = startX
        for (let col = 0; col < component.cols; col++) {
          const cellWidth = cellWidths[col]
          let needsLine = true
          
          // 检查上方单元格是否跨行到当前行
          const aboveCellKey = `${row - 1}-${col}`
          if (mergeMap.has(aboveCellKey)) {
            const merge = mergeMap.get(aboveCellKey)!
            if (merge.rowspan > 1) {
              needsLine = false // 上方单元格跨行，不需要分隔线
            }
          }
          
          // 检查当前单元格是否被上方的跨行单元格占用
          if (occupiedCells.has(`${row}-${col}`)) {
            // 查找占用此位置的原始单元格
            for (let checkRow = 0; checkRow < row; checkRow++) {
              const checkKey = `${checkRow}-${col}`
              if (mergeMap.has(checkKey)) {
                const merge = mergeMap.get(checkKey)!
                if (checkRow + merge.rowspan > row) {
                  needsLine = false
                  break
                }
              }
            }
          }
          
          if (needsLine) {
            commands.push(`BAR ${currentX},${y},${cellWidth},${borderWidth}\r\n`)
          }
          
          currentX += cellWidth
        }
      }
      
      // 垂直分隔线（列分隔线）
      for (let col = 1; col < component.cols; col++) {
        const x = columnStartX[col]
        
        // 检查这一列的每一行是否需要垂直分隔线
        let currentY = startY
        for (let row = 0; row < component.rows; row++) {
          let needsLine = true
          
          // 检查左侧单元格是否跨列到当前列
          const leftCellKey = `${row}-${col - 1}`
          if (mergeMap.has(leftCellKey)) {
            const merge = mergeMap.get(leftCellKey)!
            if (merge.colspan > 1) {
              needsLine = false // 左侧单元格跨列，不需要分隔线
            }
          }
          
          // 检查当前单元格是否被左侧的跨列单元格占用
          if (occupiedCells.has(`${row}-${col}`)) {
            // 查找占用此位置的原始单元格
            for (let checkCol = 0; checkCol < col; checkCol++) {
              const checkKey = `${row}-${checkCol}`
              if (mergeMap.has(checkKey)) {
                const merge = mergeMap.get(checkKey)!
                if (checkCol + merge.colspan > col) {
                  needsLine = false
                  break
                }
              }
            }
          }
          
          if (needsLine) {
            commands.push(`BAR ${x},${currentY},${borderWidth},${cellHeight}\r\n`)
          }
          
          currentY += cellHeight
        }
      }
    }
    
    // 填充表格内容 - 处理所有单元格，包括跨行跨列
    if (component.tableData) {
      console.log('开始处理表格数据 - 支持单元格合并')
      
      // 创建已处理单元格的映射，避免重复处理合并单元格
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
          
          // 处理所有单元格，包括跨行跨列的单元格
          if (cellData && typeof cellData === 'object' && 'content' in cellData) {
            const cellContent = this.replaceVariables(cellData.content, data)
            console.log(`处理单元格 [${row},${tableCol}]: type=${cellData.type}, content="${cellData.content}" -> "${cellContent}"`)
            
            // 对于二维码，即使内容为空也要尝试处理
            const shouldProcess = cellContent.trim() || cellData.type === 'qrcode'
            
            if (shouldProcess) {
              
              // 计算跨行跨列的实际尺寸
              const colspan = cellData.colspan || 1
              const rowspan = cellData.rowspan || 1
              
              let actualCellWidth = cellWidths[tableCol]
              if (colspan > 1) {
                for (let i = 1; i < colspan && tableCol + i < component.cols; i++) {
                  actualCellWidth += cellWidths[tableCol + i]
                }
              }
              
              const actualCellHeight = cellHeight * rowspan
              
              // 标记所有被合并的单元格为已处理
              for (let r = row; r < row + rowspan && r < component.rows; r++) {
                for (let c = tableCol; c < tableCol + colspan && c < component.cols; c++) {
                  processedCells.add(`${r}-${c}`)
                }
              }
              
              const cellStartX = columnStartX[tableCol]
              const textX = cellStartX + 8 // 8点内边距
              const textY = startY + row * cellHeight + Math.round(actualCellHeight / 3) // 简单的垂直定位
              
              if (cellData.type === 'barcode') {
                // 条形码 - 使用模板中定义的高度和跨列宽度
                const customHeight = cellData.barcodeHeight || 40 // 使用自定义高度或默认值
                const barcodeHeight = Math.min(customHeight, Math.round(actualCellHeight * 0.7))
                const escapedContent = this.escapeText(cellContent)
                const barcodeX = cellStartX + 4
                const barcodeY = startY + row * cellHeight + Math.round((actualCellHeight - barcodeHeight) / 2)
                
                console.log(`生成条形码: 位置(${barcodeX},${barcodeY}), 高度${barcodeHeight}, 宽度${actualCellWidth}, 内容: ${escapedContent}`)
                commands.push(`BARCODE ${barcodeX},${barcodeY},"128",${barcodeHeight},1,0,2,2,"${escapedContent}"\r\n`)
                
              } else if (cellData.type === 'qrcode') {
                // 二维码 - 使用模板中定义的尺寸和跨行高度
                const customSize = cellData.qrcodeSize || 64 // 使用自定义尺寸或默认值
                const qrSize = Math.min(customSize, actualCellWidth - 8, actualCellHeight - 8)
                const escapedContent = this.escapeText(cellContent)
                const qrCodeX = cellStartX + 4
                const qrCodeY = startY + row * cellHeight + 4
                
                console.log(`生成二维码: 位置(${qrCodeX},${qrCodeY}), 尺寸${qrSize}, 跨行高度${actualCellHeight}, 内容: ${escapedContent}`)
                commands.push(`QRCODE ${qrCodeX},${qrCodeY},M,${Math.max(1, Math.round(qrSize / 8))},A,0,"${escapedContent}"\r\n`)
                
              } else {
                // 文本 - 简化字体处理
                let fontSize = Math.max(1, Math.round((cellData.fontSize || component.fontSize || 8) / 8))
                const escapedContent = this.escapeText(cellContent)
                
                console.log(`生成文本: 位置(${textX},${textY}), 字体${fontSize}, 跨列宽度${actualCellWidth}, 跨行高度${actualCellHeight}, 内容: ${escapedContent}`)
                
                if (this.containsChinese(escapedContent)) {
                  commands.push(`TEXT ${textX},${textY},"TSS24.BF2",0,${fontSize},${fontSize},"${escapedContent}"\r\n`)
                } else {
                  commands.push(`TEXT ${textX},${textY},"3",0,${fontSize},${fontSize},"${escapedContent}"\r\n`)
                }
              }
              
              // 跳过被 colspan 占用的列
              tableCol += colspan
            } else {
              console.log(`单元格 [${row},${tableCol}] 内容为空，跳过处理`)
              tableCol++
            }
          } else {
            tableCol++
          }
          dataIndex++
        }
      }
    }
    
    console.log(`表格转换完成，生成${commands.length}条指令`)
    console.log(`=====================================`)
    return commands
  }

  /**
   * 转换条形码组件
   */
  private convertBarcodeComponent(component: BarcodeComponent, data: PrintData): string[] {
    const commands: string[] = []
    
    const x = Math.round(component.x * this.mmToDots)
    const y = Math.round(component.y * this.mmToDots)
    const height = Math.round(component.height * this.mmToDots)
    const content = this.replaceVariables(component.content, data)
    const escapedContent = this.escapeText(content)
    
    const format = component.format || '128'
    const displayValue = component.displayValue ? 1 : 0
    
    commands.push(`BARCODE ${x},${y},"${format}",${height},${displayValue},0,2,2,"${escapedContent}"\r\n`)
    
    return commands
  }

  /**
   * 转换二维码组件
   */
  private convertQrcodeComponent(component: QrcodeComponent, data: PrintData): string[] {
    const commands: string[] = []
    
    const x = Math.round(component.x * this.mmToDots)
    const y = Math.round(component.y * this.mmToDots)
    const size = Math.min(component.width, component.height)
    const sizeParam = Math.max(1, Math.round(size / 8))
    const content = this.replaceVariables(component.content, data)
    const escapedContent = this.escapeText(content)
    
    const errorLevel = component.errorCorrectionLevel || 'M'
    
    commands.push(`QRCODE ${x},${y},"${errorLevel}",${sizeParam},A,0,"${escapedContent}"\r\n`)
    
    return commands
  }

  /**
   * 转换形状组件
   */
  private convertShapeComponent(component: Component, data: PrintData): string[] {
    const commands: string[] = []
    
    const x = Math.round(component.x * this.mmToDots)
    const y = Math.round(component.y * this.mmToDots)
    const width = Math.round(component.width * this.mmToDots)
    const height = Math.round(component.height * this.mmToDots)
    
    if (component.type === 'horizontal-line') {
      commands.push(`BAR ${x},${y},${width},${height}\r\n`)
    } else if (component.type === 'vertical-line') {
      commands.push(`BAR ${x},${y},${width},${height}\r\n`)
    } else if (component.type === 'rectangle') {
      const strokeWidth = (component as any).strokeWidth || 1
      commands.push(`BOX ${x},${y},${x + width},${y + height},${strokeWidth}\r\n`)
    }
    
    return commands
  }

  /**
   * 替换变量
   */
  private replaceVariables(content: string, data: PrintData): string {
    return content.replace(/\$\{([^}]+)\}/g, (match, key) => {
      // 处理特殊的条码组合规则
      if (key === 'barcodeContent') {
        return this.generateBarcodeContent(data)
      }
      if (key === 'qrcodeContent') {
        return this.generateQrcodeContent(data)
      }
      
      const value = data[key]
      return value !== undefined ? String(value) : match
    })
  }

  /**
   * 生成条码内容：简化为只使用物料编码
   */
  private generateBarcodeContent(data: PrintData): string {
    // 简化条码内容：只使用物料编码
    const materialCode = (data.materialCode || '').toString()
    
    // 过滤条形码内容，移除中文字符，只保留ASCII字符
    const barcodeContent = materialCode
      .replace(/[\u4e00-\u9fff]/g, '') // 移除中文字符
      .replace(/[^\x20-\x7E]/g, '') // 只保留ASCII可打印字符
      .substring(0, 50) // 限制长度
    
    console.log('生成条码内容:', barcodeContent)
    return barcodeContent || 'DEFAULT-BARCODE' // 如果过滤后为空，使用默认值
  }

  /**
   * 生成二维码内容：使用简单的键值对格式，避免JSON转义问题
   */
  private generateQrcodeContent(data: PrintData): string {
    // 确保所有字段都有值，避免生成空内容
    const parts = [
      `MC:${data.materialCode || 'DEFAULT-MAT'}`,
      `SC:${data.supplierCode || data.supplier || 'DEFAULT-SUP'}`,
      `ON:${data.orderNumber || 'DEFAULT-ORDER'}`,
      `BN:${data.batchNumber || 'DEFAULT-BATCH'}`,
      `QTY:${data.quantity || '1'}`
    ]
    
    const qrcodeContent = parts.join('|')
    console.log('生成二维码内容（TSC）:', qrcodeContent, '长度:', qrcodeContent.length)
    return qrcodeContent
  }

  /**
   * 生成完整的打印指令字符串
   */
  generatePrintCommands(template: Template, data: PrintData): string {
    const commands = this.convertTemplate(template, data)
    return commands.join('')
  }

  /**
   * 生成完整的打印指令字节数组（GBK编码）
   */
  generatePrintData(template: Template, data: PrintData, copies: number = 1): Uint8Array {
    const commands = this.convertTemplate(template, data)
    
    // 修改打印指令以支持多份打印
    const lastCommandIndex = commands.length - 1
    if (commands[lastCommandIndex].startsWith('PRINT')) {
      // 尝试不同的PRINT指令格式
      commands[lastCommandIndex] = `PRINT ${copies}\r\n`
    }
    
    const commandString = commands.join('')
    console.log('生成的打印指令:', commandString)
    return new Uint8Array(GBK.encode(commandString))
  }

  /**
   * 检查文本是否包含中文字符
   */
  private containsChinese(text: string): boolean {
    return /[\u4e00-\u9fff]/.test(text)
  }

  /**
   * 转义文本中的特殊字符
   */
  private escapeText(text: string): string {
    return text
      .replace(/\\/g, '\\\\')  // 转义反斜杠
      .replace(/"/g, '\\"')    // 转义双引号
      .replace(/\r/g, '\\r')   // 转义回车
      .replace(/\n/g, '\\n')   // 转义换行
  }
}

// 导出单例实例
export const templateToPrint = new TemplateToPrintConverter()
export default templateToPrint