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
  private readonly STORAGE_KEY = 'bluetooth_printer_config'

  // 存储的打印机配置
  private savedPrinterConfig: {
    deviceId: string
    deviceName: string
    serviceUUID: string
    characteristicUUID: string
    lastConnected: number
  } | null = null

  /**
   * 初始化服务 - 加载保存的配置
   */
  async initialize(): Promise<void> {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY)
      if (saved) {
        this.savedPrinterConfig = JSON.parse(saved)
        console.log('已加载保存的打印机配置:', this.savedPrinterConfig?.deviceName)
      }
    } catch (error) {
      console.error('加载打印机配置失败:', error)
    }
  }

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

      // 保存打印机配置（使用找到的UUID）
      if (service && this.characteristic) {
        const usedServiceUUID = (service as any).uuid || '000018f0-0000-1000-8000-00805f9b34fb'
        const usedCharacteristicUUID = (this.characteristic as any).uuid || '00002af1-0000-1000-8000-00805f9b34fb'
        this.savePrinterConfig(usedServiceUUID, usedCharacteristicUUID)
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

  get isConnected(): boolean {
    return this.connected && this.device?.gatt?.connected === true
  }

  /**
   * 生成条码内容
   */
  private generateBarcodeContent(labelData: LabelData): string {
    // 简化条码内容：只使用物料编码
    return labelData.materialCode || ''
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

  /**
   * 获取保存的打印机信息
   */
  getSavedPrinterInfo(): { deviceName: string; lastConnected: Date } | null {
    if (!this.savedPrinterConfig) {
      return null
    }
    return {
      deviceName: this.savedPrinterConfig.deviceName,
      lastConnected: new Date(this.savedPrinterConfig.lastConnected)
    }
  }

  /**
   * 清除保存的打印机配置
   */
  clearSavedConfig(): void {
    this.savedPrinterConfig = null
    localStorage.removeItem(this.STORAGE_KEY)
    console.log('已清除保存的打印机配置')
  }

  /**
   * 自动连接已保存的打印机
   */
  async autoConnect(): Promise<boolean> {
    if (!this.savedPrinterConfig) {
      console.log('没有保存的打印机配置，无法自动连接')
      return false
    }

    try {
      this.checkSupport()
      
      // 检查浏览器是否支持getDevices
      if (!(navigator.bluetooth as any).getDevices) {
        console.log('浏览器不支持自动连接功能')
        return false
      }

      console.log('尝试自动连接打印机:', this.savedPrinterConfig.deviceName)

      // 获取已配对的设备
      const devices = await (navigator.bluetooth as any).getDevices()
      const savedDevice = devices.find((device: BluetoothDevice) => device.id === this.savedPrinterConfig!.deviceId)

      if (!savedDevice) {
        console.log('未找到已配对的设备')
        return false
      }

      this.device = savedDevice
      console.log(`找到已配对设备: ${this.device?.name || '未知设备'}`)

      // 连接到设备
      if (this.device?.gatt && !this.device.gatt.connected) {
        await this.device.gatt.connect()
      }

      // 获取服务和特征
      if (this.device?.gatt && this.savedPrinterConfig) {
        const service = await this.device.gatt.getPrimaryService(this.savedPrinterConfig.serviceUUID)
        if (service) {
          this.characteristic = await service.getCharacteristic(this.savedPrinterConfig.characteristicUUID)
        }
      }

      // 监听断开连接事件
      if (this.device) {
        this.device.addEventListener('gattserverdisconnected', this.onDisconnected.bind(this))
      }

      this.connected = true
      console.log('自动连接成功')
      return true
    } catch (error) {
      console.error('自动连接失败:', error)
      return false
    }
  }

  /**
   * 获取支持的自动连接方法
   */
  getAutoConnectMethods(): string[] {
    const methods: string[] = []
    
    if (navigator.bluetooth) {
      if ((navigator.bluetooth as any).getDevices) {
        methods.push('getDevices')
      }
      if (typeof navigator.bluetooth.requestDevice === 'function') {
        methods.push('requestDevice')
      }
    }
    
    return methods
  }

  /**
   * 获取详细的浏览器支持信息（用于诊断）
   */
  getBrowserSupportInfo(): {
    hasWebBluetooth: boolean
    hasGetDevices: boolean
    hasRequestDevice: boolean
    userAgent: string
    isHttps: boolean
    chromeVersion: string | null
  } {
    const userAgent = navigator.userAgent
    const chromeMatch = userAgent.match(/Chrome\/(\d+)/)
    const chromeVersion = chromeMatch ? chromeMatch[1] : null
    
    return {
      hasWebBluetooth: !!navigator.bluetooth,
      hasGetDevices: !!(navigator.bluetooth as any)?.getDevices,
      hasRequestDevice: typeof navigator.bluetooth?.requestDevice === 'function',
      userAgent,
      isHttps: location.protocol === 'https:',
      chromeVersion
    }
  }

  /**
   * 保存打印机配置
   */
  private savePrinterConfig(serviceUUID: string, characteristicUUID: string): void {
    if (!this.device) return

    this.savedPrinterConfig = {
      deviceId: this.device.id,
      deviceName: this.device.name || '未知设备',
      serviceUUID,
      characteristicUUID,
      lastConnected: Date.now()
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.savedPrinterConfig))
    console.log('已保存打印机配置')
  }
}

// 导出单例实例
export const bluetoothPrinter = new BluetoothPrinterService()
export default bluetoothPrinter