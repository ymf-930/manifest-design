/**
 * 模板转打印指令转换器
 * 将标签设计引擎的模板转换为TSC打印指令
 */

import type { Component, Template, TableComponent, TextComponent, BarcodeComponent, QrcodeComponent } from '@/types'
import { layoutTable } from '@/utils/tableLayout'
import GBK from 'gbk.js'

export interface PrintData {
  [key: string]: string | number
}

export class TemplateToPrintConverter {
  // 打印机 DPI 转换率（mm → dots）
  // 实测 110mm 标签在佳博 GP-M322 上略偏大，因此这里使用略小于 8 的系数
  // 你可以通过 setDPI(实际DPI) 在运行时进一步调节
  private mmToDots = 7.2
  
  // 标签纸边距设置（单位：mm）
  // 在标签纸上下左右各留2mm边距，避免内容打印到边缘
  private readonly MARGIN_LEFT = 2    // 左边距 2mm
  private readonly MARGIN_TOP = 2     // 上边距 2mm
  private readonly MARGIN_RIGHT = 2   // 右边距 2mm  
  private readonly MARGIN_BOTTOM = 2  // 下边距 2mm

  /**
   * 设置DPI转换率（用于调试不同打印机）
   */
  setDPI(dpi: number): void {
    this.mmToDots = dpi / 25.4
    console.log(`DPI设置更新: ${dpi} DPI = ${this.mmToDots.toFixed(2)} dots/mm`)
  }

  /**
   * 将毫米坐标转换为打印机点坐标，并添加边距
   */
  private mmToDotsWithMargin(mmValue: number, isX: boolean = true): number {
    const margin = isX ? this.MARGIN_LEFT : this.MARGIN_TOP
    return Math.round((mmValue + margin) * this.mmToDots)
  }

  /**
   * 将毫米尺寸转换为打印机点尺寸（不添加边距）
   */
  private mmToDotsSize(mmValue: number): number {
    return Math.round(mmValue * this.mmToDots)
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
    
    const x = this.mmToDotsWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToDotsWithMargin(component.y, false)  // Y坐标添加上边距
    const content = this.replaceVariables(component.content, data)
    
    // 计算字体大小（TSC字体大小参数）
    // 使用统一的字体大小转换逻辑，确保所有文本大小一致
    // 调整映射比例，使打印字体更小
    const designerFontSize = component.fontSize
    let fontSizeParam: number
    
    // 统一转换为更小的字体大小
    if (designerFontSize <= 6) {
      fontSizeParam = 1  // 很小字体
    } else if (designerFontSize <= 8) {
      fontSizeParam = 2  // 小字体
    } else {
      fontSizeParam = 3  // 中等字体（最大不超过3）
    }
    
    console.log(`文本字体转换: 设计器${designerFontSize}mm -> 统一TSC参数${fontSizeParam}`)
    
    // 文本对齐转换
    let rotation = component.rotation || 0
    
    // 检查是否包含中文字符
    if (this.containsChinese(content)) {
      // 中文使用较大的点阵字体
      commands.push(`TEXT ${x},${y},"TSS24.BF2",${rotation},${fontSizeParam},${fontSizeParam},"${this.escapeText(content)}"\r\n`)
    } else {
      // 英文/数字使用更小的内置字体 "2"，在同一缩放系数下比 "3" 更细、更小一档
      const latinFont = '2'
      commands.push(`TEXT ${x},${y},"${latinFont}",${rotation},${fontSizeParam},${fontSizeParam},"${this.escapeText(content)}"\r\n`)
    }
    
    return commands
  }

  /**
   * 转换表格组件 - 支持单元格合并的智能边框绘制
   */
  private convertTableComponent(component: TableComponent, data: PrintData, template: Template): string[] {
    const commands: string[] = []
    
    const startX = this.mmToDotsWithMargin(component.x, true)   // X坐标添加左边距
    let startY = this.mmToDotsWithMargin(component.y, false)    // Y坐标添加上边距
    let totalWidth = this.mmToDotsSize(component.width)         // 宽度不添加边距
    
    // 特殊处理：小尺寸收货模板打印时优化空间利用，但保持居中
    let adjustedHeight = component.height
    let adjustedY = component.y
    if (template.id === 'system_receiving_compact') {
      // 标签纸尺寸：75×50mm
      // 模板表格尺寸：71×46mm（设计时）
      // 目标：在50mm高度内居中显示，适当扩展表格高度
      
      const labelHeight = 50  // 标签纸高度
      const designHeight = component.height  // 设计时表格高度 46mm
      
      // 适度扩展表格高度，但不完全占满，保持美观
      adjustedHeight = Math.min(48, designHeight + 4)  // 最大48mm，给上下各留1mm
      
      // 计算居中位置：(标签纸高度 - 表格高度) / 2 - 打印边距
      const centerY = (labelHeight - adjustedHeight) / 2  // 居中位置
      adjustedY = centerY - 2  // 减去打印边距补偿
      
      startY = this.mmToDotsWithMargin(adjustedY, false)
      console.log(`小尺寸模板居中优化: 高度 ${component.height}mm -> ${adjustedHeight}mm, Y位置 ${component.y}mm -> ${adjustedY}mm, 实际打印Y=${adjustedY + 2}mm (居中)`)
    }
    
    // 计算行高（支持 rowHeights，自定义行高与画布保持一致）
    const rows = component.rows
    const rawRowHeights = (component as any).rowHeights as number[] | undefined
    const rowHeightsMm: number[] = []
    
    if (rawRowHeights && rawRowHeights.length === rows && template.id !== 'system_receiving_compact') {
      // 普通模板使用模板中定义的行高（单位：mm）
      for (let i = 0; i < rows; i++) {
        rowHeightsMm[i] = rawRowHeights[i] > 0 ? rawRowHeights[i] : adjustedHeight / rows
      }
    } else if (template.id === 'system_receiving_compact') {
      // 小尺寸模板打印时：均分50mm高度，忽略模板中的行高配置
      const printRowHeight = adjustedHeight / rows  // 50mm ÷ 6行 ≈ 8.33mm
      for (let i = 0; i < rows; i++) {
        rowHeightsMm[i] = printRowHeight
      }
      console.log(`小尺寸模板行高优化: 打印时每行高度 ${printRowHeight.toFixed(2)}mm（模板设计中为 ${rawRowHeights ? rawRowHeights[0]?.toFixed(2) : 'N/A'}mm）`)
    } else {
      // 其他情况：均分总高度
      const avg = adjustedHeight / rows
      for (let i = 0; i < rows; i++) {
        rowHeightsMm[i] = avg
      }
    }
    
    // mm -> dots
    const rowHeightsDots = rowHeightsMm.map(h => Math.round(h * this.mmToDots))
    const totalHeight = rowHeightsDots.reduce((sum, h) => sum + h, 0)
    
    console.log(`========== 表格转换调试（支持单元格合并） ==========`)
    console.log(`表格位置: x=${component.x}mm, y=${component.y}mm`)
    console.log(`表格尺寸: ${component.width}mm x ${component.height}mm`)
    if (template.id === 'system_receiving_compact') {
      console.log(`小尺寸模板调整: 实际Y=${adjustedY}mm, 实际高度=${adjustedHeight}mm`)
    }
    console.log(`转换后位置: (${startX}, ${startY}) 点`)
    console.log(`转换后尺寸: ${totalWidth} x ${totalHeight} 点`)
    console.log(`行高(mm):`, rowHeightsMm)
    console.log(`行高(点):`, rowHeightsDots)
    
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
    
    // 计算每一行的起始 Y 位置
    const rowStartY: number[] = [startY]
    for (let i = 1; i < rows; i++) {
      rowStartY[i] = rowStartY[i - 1] + rowHeightsDots[i - 1]
    }
    
    console.log(`行高(点):`, rowHeightsDots, '行数:', rows, '列数:', component.cols)
    console.log(`列宽度:`, cellWidths)
    console.log(`列起始位置:`, columnStartX)

    // 使用统一布局（与画布共用）来计算边框线段
    // 对于小尺寸模板，需要使用调整后的高度来计算边框
    let layoutComponent = component
    if (template.id === 'system_receiving_compact') {
      // 创建一个调整后高度的组件副本用于边框计算
      layoutComponent = {
        ...component,
        height: adjustedHeight,
        // 同时调整行高配置，确保边框计算正确
        rowHeights: rowHeightsMm
      } as any
      console.log(`小尺寸模板边框调整: 使用高度 ${adjustedHeight}mm 计算边框`)
    }
    const layout = layoutTable(layoutComponent)
    
    // 创建单元格合并映射
    const mergeMap = new Map<string, {colspan: number, rowspan: number}>()
    const occupiedCells = new Set<string>()
    
    if (component.tableData) {
      // 使用与画布渲染相同的“智能列映射”来处理 colspan/rowspan，确保网格坐标一致
      for (let row = 0; row < Math.min(rows, component.tableData.length); row++) {
        const rowData = component.tableData[row]
        
        let tableCol = 0  // 实际表格中的列索引
        let dataIndex = 0 // 行数据数组中的索引
        
        while (tableCol < component.cols && dataIndex < rowData.length) {
          const cellData = rowData[dataIndex]
          
          if (cellData && typeof cellData === 'object' && 'content' in cellData) {
            const colspan = cellData.colspan || 1
            const rowspan = cellData.rowspan || 1
            
            if (colspan > 1 || rowspan > 1) {
              const key = `${row}-${tableCol}`
              mergeMap.set(key, { colspan, rowspan })
              
              // 标记被合并占用的网格单元
              for (let r = row; r < row + rowspan && r < rows; r++) {
                for (let c = tableCol; c < tableCol + colspan && c < component.cols; c++) {
                  if (r !== row || c !== tableCol) {
                    occupiedCells.add(`${r}-${c}`)
                  }
                }
              }
            }
            
            tableCol += colspan
          } else {
            tableCol++
          }
          
          dataIndex++
        }
      }
    }
    
    console.log('单元格合并映射:', Array.from(mergeMap.entries()))
    console.log('被占用的单元格:', Array.from(occupiedCells))

    // 使用统一布局的边框线段绘制边框，保证与画布一致
    if (component.borderWidth > 0) {
      const borderWidthDots = component.borderWidth

      // 水平线
      layout.horizontalBorders.forEach(seg => {
        const x = startX + this.mmToDotsSize(seg.xMm)
        const y = startY + this.mmToDotsSize(seg.yMm)
        const width = this.mmToDotsSize(seg.widthMm)
        commands.push(`BAR ${x},${y},${width},${borderWidthDots}\r\n`)
      })

      // 垂直线
      layout.verticalBorders.forEach(seg => {
        const x = startX + this.mmToDotsSize(seg.xMm)
        const y = startY + this.mmToDotsSize(seg.yMm)
        const height = this.mmToDotsSize(seg.heightMm)
        commands.push(`BAR ${x},${y},${borderWidthDots},${height}\r\n`)
      })
    }
    
    // 填充表格内容 - 处理所有单元格，包括跨行跨列
    if (component.tableData) {
      console.log('开始处理表格数据 - 支持单元格合并')
      
      // 创建已处理单元格的映射，避免重复处理合并单元格
      const processedCells = new Set<string>()
      
      for (let row = 0; row < Math.min(rows, component.tableData.length); row++) {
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
              
              // 计算跨行的实际高度（点），按 rowHeightsDots 叠加
              let actualCellHeight = 0
              for (let r = row; r < row + rowspan && r < rows; r++) {
                actualCellHeight += rowHeightsDots[r]
              }
              
              // 标记所有被合并的单元格为已处理
              for (let r = row; r < row + rowspan && r < component.rows; r++) {
                for (let c = tableCol; c < tableCol + colspan && c < component.cols; c++) {
                  processedCells.add(`${r}-${c}`)
                }
              }
              
              const cellStartX = columnStartX[tableCol]
              const textX = cellStartX + 8 // 8点内边距
              // 调整文字垂直位置：考虑TSC字体的基线特性，向上偏移一些
              const textY = rowStartY[row] + Math.round(actualCellHeight / 2) - Math.round(actualCellHeight * 0.15) // 向上偏移15%的单元格高度
              
              if (cellData.type === 'barcode') {
                // 条形码 - 使用模板中定义的高度和跨列宽度
                const customHeight = cellData.barcodeHeight || 40 // 使用自定义高度或默认值
                const barcodeHeight = Math.min(customHeight, Math.round(actualCellHeight * 0.7))
                const escapedContent = this.escapeText(cellContent)
                const barcodeX = cellStartX + 4
                const barcodeY = rowStartY[row] + Math.round((actualCellHeight - barcodeHeight) / 2)
                
                // 根据配置决定是否显示条形码文字
                // 配置了 displayValue: true 就显示，没配置或为 false 就不显示
                const displayValue = cellData.displayValue === true ? 1 : 0
                
                console.log(`生成条形码: 位置(${barcodeX},${barcodeY}), 高度${barcodeHeight}, 宽度${actualCellWidth}, 显示文字=${displayValue}, 内容: ${escapedContent}`)
                commands.push(`BARCODE ${barcodeX},${barcodeY},"128",${barcodeHeight},${displayValue},0,2,2,"${escapedContent}"\r\n`)
                
              } else if (cellData.type === 'qrcode') {
                // 二维码 - 将设计器中的像素尺寸换算为物理尺寸，再映射到 TSC 模块大小
                // 设计器中 qrcodeSize 以像素为单位，画布渲染时使用 1mm ≈ 3.78px
                const qrcodeSizePx = cellData.qrcodeSize || 60
                const qrcodeSizeMm = qrcodeSizePx / 3.78

                // 如果没有设置 qrcodeSize，则退回到单元格的物理高度
                const effectiveSizeMm = qrcodeSizeMm > 0 ? qrcodeSizeMm : (actualCellHeight / this.mmToDots)

                // 按照与独立二维码相同的逻辑估算模块大小，保证预览与打印的相对尺寸接近
                const estimatedModules = 33
                const moduleDots = (effectiveSizeMm > 0 && this.mmToDots > 0)
                  ? Math.round((effectiveSizeMm * this.mmToDots) / estimatedModules)
                  : 4

                const sizeParam = Math.max(1, Math.min(10, moduleDots || 4))

                const escapedContent = this.escapeText(cellContent)
                const qrCodeX = cellStartX + 4
                // 二维码垂直居中：估算二维码实际高度并居中放置
                const estimatedQrHeight = sizeParam * estimatedModules // 估算二维码高度（点）
                const qrCodeY = rowStartY[row] + Math.round((actualCellHeight - estimatedQrHeight) / 2)
                
                console.log(`生成二维码: 位置(${qrCodeX},${qrCodeY}), 预期物理尺寸≈${effectiveSizeMm.toFixed(2)}mm, 模块参数=${sizeParam}, 跨行高度${actualCellHeight}, 估算高度${estimatedQrHeight}, 内容: ${escapedContent}`)
                commands.push(`QRCODE ${qrCodeX},${qrCodeY},M,${sizeParam},A,0,"${escapedContent}"\r\n`)
                
              } else {
                // 文本 - 统一字体大小转换逻辑
                // 忽略模板中设置的不同字体大小，所有文本使用统一的字体大小
                // 使用表格组件的基础字体大小作为统一标准
                const unifiedFontSize = component.fontSize || 8  // 使用表格的基础字体大小
                let fontSize: number
                
                // 统一转换为更小的字体大小，确保标签和值都一样大
                if (unifiedFontSize <= 6) {
                  fontSize = 1  // 小表格用很小字体
                } else if (unifiedFontSize <= 8) {
                  fontSize = 2  // 中等表格用小字体
                } else {
                  fontSize = 3  // 大表格用中等字体（最大不超过3）
                }
                
                const escapedContent = this.escapeText(cellContent)
                
                console.log(`生成文本: 位置(${textX},${textY}), 统一字体大小TSC参数${fontSize}, 跨列宽度${actualCellWidth}, 跨行高度${actualCellHeight}, 内容: ${escapedContent}`)
                
                if (this.containsChinese(escapedContent)) {
                  commands.push(`TEXT ${textX},${textY},"TSS24.BF2",0,${fontSize},${fontSize},"${escapedContent}"\r\n`)
                } else {
                  // 表格中的英文/数字同样使用更小的字体 "2"
                  const latinFont = '2'
                  commands.push(`TEXT ${textX},${textY},"${latinFont}",0,${fontSize},${fontSize},"${escapedContent}"\r\n`)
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
    
    const x = this.mmToDotsWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToDotsWithMargin(component.y, false)  // Y坐标添加上边距
    const height = this.mmToDotsSize(component.height)     // 高度不添加边距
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

    const x = this.mmToDotsWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToDotsWithMargin(component.y, false)  // Y坐标添加上边距

    // 以组件在画布上的尺寸（mm）作为二维码物理尺寸的依据
    // 通过“期望物理尺寸(mm) → 打印点(dot) → 模块大小”来计算 TSC 的 size 参数
    const sizeMm = Math.min(component.width, component.height)

    // 典型二维码大约 25~33 个模块，这里略偏向更细的模块（33），让二维码整体更小更精细
    const estimatedModules = 33
    const moduleDots = (sizeMm > 0 && this.mmToDots > 0)
      ? Math.round((sizeMm * this.mmToDots) / estimatedModules)
      : 4

    // TSC 允许的模块尺寸一般在 1~10 之间，这里做一下夹紧
    const sizeParam = Math.max(1, Math.min(10, moduleDots || 4))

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
    
    const x = this.mmToDotsWithMargin(component.x, true)   // X坐标添加左边距
    const y = this.mmToDotsWithMargin(component.y, false)  // Y坐标添加上边距
    const width = this.mmToDotsSize(component.width)       // 宽度不添加边距
    const height = this.mmToDotsSize(component.height)     // 高度不添加边距
    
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