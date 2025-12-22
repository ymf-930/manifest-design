/**
 * 蓝牙打印机服务
 * 使用Web Bluetooth API直接连接佳博GP-M322打印机
 */

import type { Template } from '@/types'
import { templateToPrint, type PrintData } from './templateToPrint'
import { templateToImage } from './templateToImage'
import GBK from 'gbk.js'

export interface LabelData {
  orderNumber: string
  supplier: string
  materialCode: string
  batchNumber: string
  materialDescription: string
  quantity: number
  labelCount: number
  // 扩展字段
  supplierCode?: string
  unit?: string
  boxNumber?: string
  color?: string
}

class BluetoothPrinterService {
  private device: BluetoothDevice | null = null
  private characteristic: BluetoothRemoteGATTCharacteristic | null = null
  private connected = false

  /**
   * 检查浏览器是否支持Web Bluetooth API
   */
  checkSupport(): boolean {
    if (!navigator.bluetooth) {
      throw new Error('此浏览器不支持Web Bluetooth API，请使用Chrome浏览器')
    }
    return true
  }

  /**
   * 连接蓝牙打印机
   */
  async connect(): Promise<boolean> {
    try {
      this.checkSupport()

      console.log('开始搜索蓝牙打印机...')
      
      // 请求蓝牙设备
      this.device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb', // 佳博打印机服务UUID
          '49535343-fe7d-4ae5-8fa9-9fafd205e455', // 通用打印机服务UUID
          '0000ff00-0000-1000-8000-00805f9b34fb', // 另一个常见的打印机服务UUID
          '6e400001-b5a3-f393-e0a9-e50e24dcca9e'  // Nordic UART服务UUID
        ]
      })

      console.log(`找到设备: ${this.device.name || '未知设备'}`)
      console.log(`设备ID: ${this.device.id}`)

      // 连接GATT服务器
      const server = await this.device.gatt!.connect()
      console.log('GATT服务器连接成功')

      // 尝试获取打印机服务
      let service: BluetoothRemoteGATTService | null = null
      const serviceUUIDs = [
        '000018f0-0000-1000-8000-00805f9b34fb',
        '49535343-fe7d-4ae5-8fa9-9fafd205e455',
        '0000ff00-0000-1000-8000-00805f9b34fb',
        '6e400001-b5a3-f393-e0a9-e50e24dcca9e'
      ]

      for (const uuid of serviceUUIDs) {
        try {
          console.log(`尝试连接服务: ${uuid}`)
          service = await server.getPrimaryService(uuid)
          if (service) {
            console.log(`成功找到服务UUID: ${uuid}`)
            break
          }
        } catch (e) {
          console.log(`服务UUID ${uuid} 连接失败:`, e)
          continue
        }
      }

      if (!service) {
        throw new Error('未找到兼容的打印机服务，请确保打印机支持蓝牙并处于配对模式')
      }

      // 尝试获取打印特征
      const characteristicUUIDs = [
        '00002af1-0000-1000-8000-00805f9b34fb',
        '49535343-8841-43f4-a8d4-ecbe34729bb3',
        '0000ff02-0000-1000-8000-00805f9b34fb',
        '6e400002-b5a3-f393-e0a9-e50e24dcca9e'
      ]

      for (const uuid of characteristicUUIDs) {
        try {
          console.log(`尝试获取特征: ${uuid}`)
          this.characteristic = await service.getCharacteristic(uuid)
          if (this.characteristic) {
            console.log(`成功找到特征UUID: ${uuid}`)
            break
          }
        } catch (e) {
          console.log(`特征UUID ${uuid} 获取失败:`, e)
          continue
        }
      }

      if (!this.characteristic) {
        throw new Error('未找到兼容的打印机特征，打印机可能不支持此连接方式')
      }

      // 监听断开连接事件
      this.device.addEventListener('gattserverdisconnected', this.onDisconnected.bind(this))

      this.connected = true
      console.log('蓝牙打印机连接成功')
      return true

    } catch (error) {
      this.connected = false
      console.error('连接蓝牙打印机失败:', error)
      throw error
    }
  }

  /**
   * 断开连接
   */
  async disconnect(): Promise<void> {
    if (this.device && this.device.gatt?.connected) {
      this.device.gatt.disconnect()
    }
    this.onDisconnected()
  }

  /**
   * 断开连接处理
   */
  private onDisconnected(): void {
    console.log('蓝牙打印机已断开连接')
    this.connected = false
    this.characteristic = null
  }

  /**
   * 发送打印数据
   */
  private async sendPrintData(data: Uint8Array, onProgress?: (progress: number, total: number) => void): Promise<void> {
    if (!this.characteristic) {
      throw new Error('打印机未连接')
    }

    try {
      console.log('开始发送打印数据，总长度:', data.length)
      console.log('打印数据预览（前200字符）:', new TextDecoder().decode(data.slice(0, 200)))
      
      // 分块发送数据，避免蓝牙传输限制
      const CHUNK_SIZE = 20 // 减小块大小，提高传输稳定性
      let sentBytes = 0
      
      for (let i = 0; i < data.length; i += CHUNK_SIZE) {
        const chunk = data.slice(i, Math.min(i + CHUNK_SIZE, data.length))
        
        try {
          await this.characteristic.writeValue(chunk)
          sentBytes += chunk.length
          
          // 调用进度回调
          if (onProgress) {
            onProgress(sentBytes, data.length)
          }
          
          // 增加延迟确保数据传输稳定
          await new Promise(resolve => setTimeout(resolve, 100))
        } catch (chunkError) {
          console.error(`发送数据块失败 (${i}-${i + chunk.length}):`, chunkError)
          throw chunkError
        }
      }
      
      console.log('打印数据发送完成，总共发送:', sentBytes, '字节')
      
      // 发送完成后等待一段时间确保打印机处理完成
      await new Promise(resolve => setTimeout(resolve, 500))
      
    } catch (error) {
      console.error('发送打印数据失败:', error)
      throw new Error(`发送打印数据失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  /**
   * 生成TSC打印指令
   */
  private generateTSCCommands(labelData: LabelData, width: number = 70, height: number = 50): Uint8Array {
    const commands: string[] = []
    
    // 不设置字符编码，使用默认
    // commands.push('CODEPAGE UTF-8\r\n')
    
    // 动态设置标签大小
    commands.push(`SIZE ${width} mm,${height} mm\r\n`)
    
    // 设置间隙
    commands.push('GAP 2 mm\r\n')
    
    // 清除缓存
    commands.push('CLS\r\n')
    
    // 设置打印速度和浓度
    commands.push('SPEED 4\r\n')
    commands.push('DENSITY 10\r\n')
    
    // 打印文本信息
    let yPos = 30
    const lineHeight = 30
    
    // 令号
    commands.push(`TEXT 10,${yPos},"TSS24.BF2",0,1,1,"Order: ${labelData.orderNumber}"\r\n`)
    yPos += lineHeight
    
    // 供应商
    commands.push(`TEXT 10,${yPos},"TSS24.BF2",0,1,1,"Supplier: ${labelData.supplier}"\r\n`)
    yPos += lineHeight
    
    // 物料编码
    commands.push(`TEXT 10,${yPos},"TSS24.BF2",0,1,1,"Material: ${labelData.materialCode}"\r\n`)
    yPos += lineHeight
    
    // 批次号
    if (labelData.batchNumber) {
      commands.push(`TEXT 10,${yPos},"TSS24.BF2",0,1,1,"Batch: ${labelData.batchNumber}"\r\n`)
      yPos += lineHeight
    }
    
    // 数量
    commands.push(`TEXT 10,${yPos},"TSS24.BF2",0,1,1,"Qty: ${labelData.quantity}"\r\n`)
    yPos += lineHeight + 20
    
    // 条形码 (使用物料编码作为条形码内容)
    commands.push(`BARCODE 10,${yPos},"128",60,1,0,2,3,"${labelData.materialCode}"\r\n`)
    
    // 打印指令
    commands.push(`PRINT ${labelData.labelCount},1\r\n`)
    
    // 将字符串命令转换为字节数组，使用GBK编码
    const fullCommand = commands.join('')
    console.log('生成的TSC指令:', fullCommand)
    return new Uint8Array(GBK.encode(fullCommand))
  }

  /**
   * 智能选择打印方式（优先使用指令方式）
   */
  async printWithTemplateSmart(template: Template, labelData: LabelData, onProgress?: (progress: number, total: number) => void): Promise<void> {
    if (!this.connected) {
      throw new Error('打印机未连接')
    }

    try {
      // 检查模板是否适合指令打印
      if (this.canUseInstructionPrint(template)) {
        console.log('使用指令方式打印（智能选择）')
        await this.printWithTemplate(template, labelData, onProgress)
      } else {
        console.log('模板包含复杂元素，使用图片方式打印（智能选择）')
        await this.printWithTemplateAsImage(template, labelData, onProgress)
      }
    } catch (error) {
      console.error('智能打印失败:', error)
      throw error
    }
  }

  /**
   * 检查模板是否可以使用指令打印
   */
  private canUseInstructionPrint(template: Template): boolean {
    // 检查是否包含不支持指令打印的复杂元素
    const hasComplexElements = template.components.some(component => {
      // 目前所有组件类型都支持指令打印
      // 如果将来有不支持的类型（如图片、复杂图形等），在这里添加判断
      if (component.type === 'image') {
        return true // 图片组件需要使用图片方式
      }
      
      // 检查是否有复杂样式（如渐变、阴影等）
      if ((component as any).hasGradient || (component as any).hasShadow) {
        return true
      }
      
      return false
    })
    
    return !hasComplexElements
  }

  /**
   * 使用模板打印标签（指令方式）
   */
  async printWithTemplate(template: Template, labelData: LabelData, onProgress?: (progress: number, total: number) => void): Promise<void> {
    if (!this.connected) {
      throw new Error('打印机未连接')
    }

    try {
      // 准备打印数据
      const printData: PrintData = {
        materialCode: labelData.materialCode,
        materialDescription: labelData.materialDescription,
        batchNumber: labelData.batchNumber || '',
        supplier: labelData.supplier,
        supplierCode: labelData.supplierCode || '',
        quantity: labelData.quantity,
        unit: labelData.unit || '个',
        boxNumber: labelData.boxNumber || '1',
        color: labelData.color || '黑色',
        orderNumber: labelData.orderNumber,
        // 添加条码和二维码内容
        barcodeContent: this.generateBarcodeContent(labelData),
        qrcodeContent: this.generateQrcodeContent(labelData)
      }

      // 生成打印指令
      const printData_bytes = templateToPrint.generatePrintData(template, printData, labelData.labelCount)
      
      await this.sendPrintData(printData_bytes, onProgress)
      console.log('模板标签打印成功')
    } catch (error) {
      console.error('模板标签打印失败:', error)
      throw error
    }
  }

  /**
   * 使用模板打印标签（图片方式）
   */
  async printWithTemplateAsImage(template: Template, labelData: LabelData, onProgress?: (progress: number, total: number) => void): Promise<void> {
    if (!this.connected) {
      throw new Error('打印机未连接')
    }

    try {
      console.log('开始图片方式打印...')
      
      // 准备打印数据
      const printData: PrintData = {
        materialCode: labelData.materialCode,
        materialDescription: labelData.materialDescription,
        batchNumber: labelData.batchNumber || '',
        supplier: labelData.supplier,
        supplierCode: labelData.supplierCode || '',
        quantity: labelData.quantity,
        unit: labelData.unit || '个',
        boxNumber: labelData.boxNumber || '1',
        color: labelData.color || '黑色',
        orderNumber: labelData.orderNumber,
        // 添加条码和二维码内容
        barcodeContent: this.generateBarcodeContent(labelData),
        qrcodeContent: this.generateQrcodeContent(labelData)
      }

      // 生成图片
      const canvas = await templateToImage.convertTemplateToImage(template, printData)
      const canvasInfo = templateToImage.getCanvasInfo()
      
      console.log('图片生成完成:', canvasInfo)
      
      // 转换为TSC图片打印指令
      const imageCommands = await this.generateImagePrintCommands(canvas, template, labelData.labelCount)
      
      await this.sendPrintData(imageCommands, onProgress)
      console.log('图片模板标签打印成功')
    } catch (error) {
      console.error('图片模板标签打印失败:', error)
      throw error
    }
  }

  /**
   * 生成图片打印的TSC指令
   */
  private async generateImagePrintCommands(canvas: HTMLCanvasElement, template: Template, copies: number = 1): Promise<Uint8Array> {
    const commands: string[] = []
    
    // 设置标签尺寸
    commands.push(`SIZE ${template.canvasConfig.width} mm,${template.canvasConfig.height} mm\r\n`)
    commands.push('GAP 2 mm\r\n')
    commands.push('CLS\r\n')
    commands.push('SPEED 4\r\n')
    commands.push('DENSITY 10\r\n')
    
    // 将Canvas转换为黑白位图数据
    const bitmapData = this.canvasToBitmap(canvas)
    const bitmapHex = this.bitmapToHex(bitmapData)
    
    // 计算图片尺寸（以点为单位）
    const widthBytes = Math.ceil(canvas.width / 8)
    const height = canvas.height
    
    console.log(`图片尺寸: ${canvas.width}x${canvas.height}px, 数据长度: ${bitmapHex.length}`)
    
    // 使用BITMAP指令打印图片
    commands.push(`BITMAP 0,0,${widthBytes},${height},0,${bitmapHex}\r\n`)
    
    // 打印指令
    commands.push(`PRINT ${copies},1\r\n`)
    
    const commandString = commands.join('')
    console.log('图片打印指令长度:', commandString.length)
    
    return new Uint8Array(GBK.encode(commandString))
  }

  /**
   * 将Canvas转换为黑白位图数据
   */
  private canvasToBitmap(canvas: HTMLCanvasElement): Uint8Array {
    const ctx = canvas.getContext('2d')!
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    
    const widthBytes = Math.ceil(canvas.width / 8)
    const bitmap = new Uint8Array(widthBytes * canvas.height)
    
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const pixelIndex = (y * canvas.width + x) * 4
        const r = data[pixelIndex]
        const g = data[pixelIndex + 1]
        const b = data[pixelIndex + 2]
        
        // 转换为灰度并判断黑白
        const gray = (r * 0.299 + g * 0.587 + b * 0.114)
        const isBlack = gray < 128 // 阈值可调整
        
        if (isBlack) {
          const byteIndex = y * widthBytes + Math.floor(x / 8)
          const bitIndex = 7 - (x % 8)
          bitmap[byteIndex] |= (1 << bitIndex)
        }
      }
    }
    
    return bitmap
  }

  /**
   * 将位图数据转换为十六进制字符串
   */
  private bitmapToHex(bitmap: Uint8Array): string {
    return Array.from(bitmap)
      .map(byte => byte.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  }

  /**
   * 预览图片（用于调试）
   */
  async previewTemplateAsImage(template: Template, labelData: LabelData): Promise<string> {
    try {
      // 准备打印数据
      const printData: PrintData = {
        materialCode: labelData.materialCode,
        materialDescription: labelData.materialDescription,
        batchNumber: labelData.batchNumber || '',
        supplier: labelData.supplier,
        supplierCode: labelData.supplierCode || '',
        quantity: labelData.quantity,
        unit: labelData.unit || '个',
        boxNumber: labelData.boxNumber || '1',
        color: labelData.color || '黑色',
        orderNumber: labelData.orderNumber,
        // 添加条码和二维码内容
        barcodeContent: this.generateBarcodeContent(labelData),
        qrcodeContent: this.generateQrcodeContent(labelData)
      }

      // 生成图片
      const canvas = await templateToImage.convertTemplateToImage(template, printData)
      return templateToImage.getImageDataURL()
    } catch (error) {
      console.error('图片预览失败:', error)
      throw error
    }
  }

  /**
   * 打印标签（兼容旧接口）
   */
  async printLabel(labelData: LabelData, width: number = 70, height: number = 50, onProgress?: (progress: number, total: number) => void): Promise<void> {
    if (!this.connected) {
      throw new Error('打印机未连接')
    }

    try {
      const printData = this.generateTSCCommands(labelData, width, height)
      await this.sendPrintData(printData, onProgress)
      console.log('标签打印成功')
    } catch (error) {
      console.error('打印标签失败:', error)
      throw error
    }
  }

  /**
   * 打印测试页
   */
  async printTestPage(width: number = 70, height: number = 50): Promise<void> {
    if (!this.connected) {
      throw new Error('打印机未连接')
    }

    try {
      // 生成动态尺寸的测试指令
      const testCommands = [
        `SIZE ${width} mm,${height} mm\r\n`,
        'GAP 2 mm,0 mm\r\n',
        'CLS\r\n',
        'DIRECTION 0\r\n',
        'SPEED 4\r\n',
        'DENSITY 10\r\n',
        'REFERENCE 0,0\r\n',
        'TEXT 50,50,"3",0,1,1,"TEST"\r\n',
        'PRINT 1\r\n'
      ]
      
      const testCommand = testCommands.join('')
      console.log('测试打印指令:', testCommand)
      
      // 使用GBK编码
      const testData = new Uint8Array(GBK.encode(testCommand))
      await this.sendPrintData(testData)
      console.log('测试页打印完成')
    } catch (error) {
      console.error('打印测试页失败:', error)
      throw error
    }
  }

  /**
   * 打印单元格合并测试表格（直接TSC指令）
   */
  async printMergeTableTest(): Promise<void> {
    if (!this.connected) {
      throw new Error('打印机未连接')
    }

    try {
      console.log('开始生成单元格合并测试指令...')
      
      // 75mm×50mm标签的TSC指令
      const commands: string[] = []
      
      // 基本设置
      commands.push('SIZE 75 mm,50 mm\r\n')
      commands.push('GAP 2 mm,0 mm\r\n')
      commands.push('CLS\r\n')
      commands.push('DIRECTION 0\r\n')
      commands.push('SPEED 4\r\n')
      commands.push('DENSITY 10\r\n')
      commands.push('REFERENCE 0,0\r\n')
      
      // 计算表格参数（基于75mm×50mm，使用更保守的设置确保右边框显示）
      const margin = 24   // 3mm边距 = 24点，进一步增加边距
      const startX = margin  // 左边距3mm
      const startY = margin  // 上边距3mm
      const tableWidth = 75 * 8 - 2 * margin   // (75mm - 6mm边距) × 8点/mm = 552点
      const tableHeight = 50 * 8 - 2 * margin  // (50mm - 6mm边距) × 8点/mm = 352点
      const rowHeight = Math.floor(tableHeight / 5) // 5行，每行约70点
      const colWidth = Math.floor(tableWidth / 4)   // 4列，每列约138点
      
      console.log(`表格参数: 起始(${startX},${startY}), 尺寸${tableWidth}×${tableHeight}`)
      console.log(`行高: ${rowHeight}点, 列宽: ${colWidth}点`)
      console.log(`四周边距: ${margin}点 (3mm)`)
      console.log(`表格右边界: ${startX + tableWidth}点 (标签宽度=${75 * 8}点)`)
      console.log(`表格下边界: ${startY + tableHeight}点 (标签高度=${50 * 8}点)`)
      
      // 分别绘制四条外框线，而不是使用BOX指令
      const endX = startX + tableWidth
      const endY = startY + tableHeight
      
      // 上边框
      commands.push(`BAR ${startX},${startY},${tableWidth},2\r\n`)
      // 下边框
      commands.push(`BAR ${startX},${endY},${tableWidth},2\r\n`)
      // 左边框
      commands.push(`BAR ${startX},${startY},2,${tableHeight}\r\n`)
      // 右边框
      commands.push(`BAR ${endX - 2},${startY},2,${tableHeight}\r\n`)
      
      console.log(`外框线坐标: 上(${startX},${startY}), 下(${startX},${endY}), 左(${startX},${startY}), 右(${endX - 2},${startY})`)
      
      // 根据图片精确绘制分隔线
      
      // === 水平分隔线（行分隔线）===
      // 第1行和第2行之间：完整的线
      const row1Bottom = startY + rowHeight
      commands.push(`BAR ${startX},${row1Bottom},${tableWidth},1\r\n`)
      
      // 第2行和第3行之间：完整的线
      const row2Bottom = startY + 2 * rowHeight
      commands.push(`BAR ${startX},${row2Bottom},${tableWidth},1\r\n`)
      
      // 第3行和第4行之间：完整的线
      const row3Bottom = startY + 3 * rowHeight
      commands.push(`BAR ${startX},${row3Bottom},${tableWidth},1\r\n`)
      
      // 第4行和第5行之间：完整的线
      const row4Bottom = startY + 4 * rowHeight
      commands.push(`BAR ${startX},${row4Bottom},${tableWidth},1\r\n`)
      
      // === 垂直分隔线（列分隔线）===
      // 第1列和第2列之间：完整的线（所有行都需要）
      const col1Right = startX + colWidth
      commands.push(`BAR ${col1Right},${startY},1,${tableHeight}\r\n`)
      
      // 第2列和第3列之间：只画第3行的部分（第1-2行合并，第4-5行合并）
      const col2Right = startX + 2 * colWidth
      commands.push(`BAR ${col2Right},${row2Bottom},1,${rowHeight}\r\n`)
      
      // 第3列和第4列之间：画第1-3行的部分（第1-2行右侧有竖线，第3行有竖线，第4-5行合并无竖线）
      const col3Right = startX + 3 * colWidth
      commands.push(`BAR ${col3Right},${startY},1,${3 * rowHeight}\r\n`)
      
      // 添加文本内容
      const textOffsetX = 8  // 文本左边距
      const textOffsetY = Math.floor(rowHeight / 2) - 8 // 垂直居中
      
      // 第1行左：标签1
      const row1TextY = startY + textOffsetY
      commands.push(`TEXT ${startX + textOffsetX},${row1TextY},"TSS24.BF2",0,1,1,"物料编码"\r\n`)
      
      // 第1行中：值1（跨2列，居中）
      const row1ValueX = startX + colWidth + colWidth - 40
      commands.push(`TEXT ${row1ValueX},${row1TextY},"TSS24.BF2",0,1,1,"MT12345678"\r\n`)
      
      // 第1行右：状态（跨2行，垂直居中）
      const statusX = startX + 3 * colWidth + textOffsetX
      const statusY = startY + rowHeight / 2 - 8
      commands.push(`TEXT ${statusX},${statusY},"TSS24.BF2",0,1,1,"正常"\r\n`)
      
      // 第2行左：标签2
      const row2TextY = startY + rowHeight + textOffsetY
      commands.push(`TEXT ${startX + textOffsetX},${row2TextY},"TSS24.BF2",0,1,1,"供应商"\r\n`)
      
      // 第2行中：值2（跨2列，居中）
      const row2ValueX = startX + colWidth + colWidth - 60
      commands.push(`TEXT ${row2ValueX},${row2TextY},"TSS24.BF2",0,1,1,"测试供应商"\r\n`)
      
      // 第3行：4个独立单元格
      const row3TextY = startY + 2 * rowHeight + textOffsetY
      commands.push(`TEXT ${startX + textOffsetX},${row3TextY},"TSS24.BF2",0,1,1,"令号"\r\n`)
      commands.push(`TEXT ${startX + colWidth + textOffsetX},${row3TextY},"TSS24.BF2",0,1,1,"PO123"\r\n`)
      commands.push(`TEXT ${startX + 2 * colWidth + textOffsetX},${row3TextY},"TSS24.BF2",0,1,1,"批次"\r\n`)
      commands.push(`TEXT ${startX + 3 * colWidth + textOffsetX},${row3TextY},"TSS24.BF2",0,1,1,"B001"\r\n`)
      
      // 第4行左：标签3
      const row4TextY = startY + 3 * rowHeight + textOffsetY
      commands.push(`TEXT ${startX + textOffsetX},${row4TextY},"TSS24.BF2",0,1,1,"数量"\r\n`)
      
      // 第4行中：值3（跨3列，居中）
      const row4ValueX = startX + colWidth + colWidth
      commands.push(`TEXT ${row4ValueX},${row4TextY},"TSS24.BF2",0,1,1,"100个"\r\n`)
      
      // 第5行左：标签4
      const row5TextY = startY + 4 * rowHeight + textOffsetY
      commands.push(`TEXT ${startX + textOffsetX},${row5TextY},"TSS24.BF2",0,1,1,"备注"\r\n`)
      
      // 第5行中：值4（跨3列，居中）
      const row5ValueX = startX + colWidth + colWidth - 60
      commands.push(`TEXT ${row5ValueX},${row5TextY},"TSS24.BF2",0,1,1,"合并测试成功"\r\n`)
      
      // 打印指令
      commands.push('PRINT 1,1\r\n')
      
      const commandString = commands.join('')
      console.log('单元格合并测试指令生成完成')
      console.log('指令总长度:', commandString.length, '字符')
      console.log('合并效果说明:')
      console.log('- 第1行: 物料编码值跨2列，状态跨2行')
      console.log('- 第2行: 供应商值跨2列，状态继续')
      console.log('- 第3行: 正常4列')
      console.log('- 第4行: 数量值跨3列')
      console.log('- 第5行: 备注值跨3列')
      
      // 使用GBK编码发送
      const testData = new Uint8Array(GBK.encode(commandString))
      await this.sendPrintData(testData)
      console.log('单元格合并测试打印完成')
    } catch (error) {
      console.error('单元���合并测试打印失败:', error)
      throw error
    }
  }

  get isConnected(): boolean {
    return this.connected && this.device?.gatt?.connected === true
  }

  /**
   * 生成条码内容
   */
  private generateBarcodeContent(labelData: LabelData): string {
    // 生成条码内容：物料编码+供应商编号+令号+批次号
    const parts = [
      labelData.materialCode || '',
      labelData.supplierCode || labelData.supplier.substring(0, 6) || '',
      labelData.orderNumber || '',
      labelData.batchNumber || ''
    ]
    return parts.filter(part => part.length > 0).join('')
  }

  /**
   * 生成二维码内容
   */
  private generateQrcodeContent(labelData: LabelData): string {
    // 生成包含完整信息的JSON格式二维码内容
    const qrData = {
      materialCode: labelData.materialCode,
      supplier: labelData.supplier,
      orderNumber: labelData.orderNumber,
      batchNumber: labelData.batchNumber,
      quantity: labelData.quantity,
      unit: labelData.unit || '个'
    }
    return JSON.stringify(qrData)
  }
}

// 导出单例实例
export const bluetoothPrinter = new BluetoothPrinterService()
export default bluetoothPrinter