/**
 * 渲染统一化工具
 * 确保画布、图片、打印三种渲染方式的一致性
 */

import type { TableComponent, TableCellData } from '@/types'

// 统一的渲染常量
const RENDERING_CONSTANTS = {
  // 单位转换 - 再次调整字体转换率使字体更小
  MM_TO_PX: 2.4,            // 1mm = 2.4px (从2.8进一步调整为2.4，使字体更小)
  DPI: 203,                 // 打印机DPI
  MM_TO_DOTS: 203 / 25.4,   // 1mm = 8.03 dots (203 DPI)
  
  // 打印边距（mm）- 微调边距找到平衡点
  PRINT_MARGINS: {
    LEFT: -1,    // 轻微向左偏移1mm，平衡左右边距
    TOP: 2,
    RIGHT: -1,   // 轻微向右扩展1mm
    BOTTOM: 2
  },
  
  // 字体大小映射和缩放
  FONT_SIZE_MAPPING: {
    TSC_SMALL: 1,    // <= 6mm
    TSC_MEDIUM: 2,   // 6-8mm
    TSC_LARGE: 3     // > 8mm
  },
  
  // 字体缩放系数（再次缩小）
  FONT_SCALE_FACTORS: {
    TEXT: 0.8,       // 普通文本缩小20%
    TABLE: 0.7,      // 表格文本缩小30%
    LABEL: 0.6       // 标签文本缩小40%
  }
} as const

// 渲染模式类型
export type RenderMode = 'canvas' | 'image' | 'print'

/**
 * 统一的字体大小转换器
 */
class FontSizeConverter {
  /**
   * 毫米转像素（用于画布和图片渲染）
   */
  static mmToPx(mmSize: number, scaleType: 'TEXT' | 'TABLE' | 'LABEL' = 'TEXT'): number {
    const scaleFactor = RENDERING_CONSTANTS.FONT_SCALE_FACTORS[scaleType]
    return mmSize * RENDERING_CONSTANTS.MM_TO_PX * scaleFactor
  }

  /**
   * 毫米转TSC字体参数（用于打印）
   */
  static mmToTSCParam(mmSize: number): number {
    if (mmSize <= 6) return RENDERING_CONSTANTS.FONT_SIZE_MAPPING.TSC_SMALL
    if (mmSize <= 8) return RENDERING_CONSTANTS.FONT_SIZE_MAPPING.TSC_MEDIUM
    return RENDERING_CONSTANTS.FONT_SIZE_MAPPING.TSC_LARGE
  }

  /**
   * 根据渲染模式获取字体大小
   */
  static getFontSize(mmSize: number, mode: RenderMode, scaleType: 'TEXT' | 'TABLE' | 'LABEL' = 'TEXT'): number {
    switch (mode) {
      case 'canvas':
        return this.mmToPx(mmSize, scaleType)
      case 'image':
        // 图片预览字体需要适中，不要太大
        const imageBasePx = mmSize * 3.5 // 从4.2进一步降低到3.5，使字体更小
        const scaleFactor = RENDERING_CONSTANTS.FONT_SCALE_FACTORS[scaleType]
        return imageBasePx * scaleFactor
      case 'print':
        return this.mmToTSCParam(mmSize)
      default:
        return mmSize
    }
  }
}

/**
 * 统一的坐标转换器
 */
class CoordinateConverter {
  /**
   * 画布坐标（mm）-> 显示坐标（px）
   */
  static canvasToDisplay(mmValue: number): number {
    return mmValue * RENDERING_CONSTANTS.MM_TO_PX
  }

  /**
   * 画布坐标（mm）-> 打印坐标（dots，含边距）
   */
  static canvasToPrint(mmValue: number, isX: boolean = true): number {
    const margin = isX ? RENDERING_CONSTANTS.PRINT_MARGINS.LEFT : RENDERING_CONSTANTS.PRINT_MARGINS.TOP
    return Math.round((mmValue + margin) * RENDERING_CONSTANTS.MM_TO_DOTS)
  }

  /**
   * 画布坐标（mm）-> 图片坐标（px，含边距）- 使用更高分辨率
   */
  static canvasToImage(mmValue: number, isX: boolean = true): number {
    const margin = isX ? RENDERING_CONSTANTS.PRINT_MARGINS.LEFT : RENDERING_CONSTANTS.PRINT_MARGINS.TOP
    // 图片预览使用5.0的更高分辨率转换，确保预览足够大
    return (mmValue + margin) * 5.0
  }

  /**
   * 尺寸转换（不含边距）
   */
  static sizeToDisplay(mmSize: number): number {
    return mmSize * RENDERING_CONSTANTS.MM_TO_PX
  }

  static sizeToPrint(mmSize: number): number {
    return Math.round(mmSize * RENDERING_CONSTANTS.MM_TO_DOTS)
  }

  static sizeToImage(mmSize: number): number {
    // 图片预览使用5.0的更高分辨率转换
    return mmSize * 5.0
  }
}

/**
 * 条形码和二维码尺寸转换器
 */
class BarcodeQRSizeConverter {
  /**
   * 统一的条形码高度转换
   */
  static getBarcodeHeight(designHeightMm: number, containerHeightPx?: number): {
    displayHeight: number,  // 画布显示高度(px)
    printHeight: number,    // 打印高度(dots)
    imageHeight: number     // 图片高度(px)
  } {
    const displayHeight = containerHeightPx 
      ? Math.min(designHeightMm * RENDERING_CONSTANTS.MM_TO_PX, containerHeightPx * 0.7)
      : designHeightMm * RENDERING_CONSTANTS.MM_TO_PX
    
    const printHeight = Math.round(designHeightMm * RENDERING_CONSTANTS.MM_TO_DOTS)
    const imageHeight = designHeightMm * RENDERING_CONSTANTS.MM_TO_PX
    
    return { displayHeight, printHeight, imageHeight }
  }

  /**
   * 统一的二维码尺寸转换
   */
  static getQRCodeSize(designSizeMm: number): {
    displaySize: number,    // 画布显示尺寸(px)
    printModules: number,   // 打印模块参数
    imageSize: number       // 图片尺寸(px)
  } {
    const displaySize = designSizeMm * RENDERING_CONSTANTS.MM_TO_PX
    
    // 估算二维码模块数（通常25-33个模块）
    const estimatedModules = 33
    const moduleDots = Math.round((designSizeMm * RENDERING_CONSTANTS.MM_TO_DOTS) / estimatedModules)
    // 进一步减小打印模块参数，让二维码更小
    const printModules = Math.max(1, Math.min(4, Math.round(moduleDots * 0.5))) // 限制最大为4，并缩小50%
    
    // 图片预览中的二维码使用更大的尺寸
    const imageSize = designSizeMm * 6.0 // 使用6.0倍转换让二维码在图片中更大
    
    return { displaySize, printModules, imageSize }
  }
}

/**
 * 表格渲染统一器
 */
class TableRenderingUnifier {
  /**
   * 统一的单元格样式计算（保持现有配置结构）
   */
  static getCellRenderingParams(
    cell: any, 
    component: TableComponent, 
    mode: RenderMode
  ): {
    fontSize: number,
    textColor: string,
    textAlign: string,
    barcodeHeight?: number,
    qrcodeSize?: number,
    [key: string]: any
  } {
    // 保持所有现有属性
    const baseFontSize = cell.fontSize || component.fontSize || 8
    const baseParams = {
      fontSize: baseFontSize,
      textColor: cell.textColor || component.textColor || '#000000',
      textAlign: cell.textAlign || 'center',
      rowspan: cell.rowspan || 1,
      colspan: cell.colspan || 1,
      type: cell.type || 'text',
      content: cell.content || '',
      // 条形码相关
      barcodeFormat: cell.barcodeFormat,
      barcodeHeight: cell.barcodeHeight,
      barcodeWidth: cell.barcodeWidth,
      displayValue: cell.displayValue,
      // 二维码相关
      qrcodeSize: cell.qrcodeSize,
      qrcodeErrorLevel: cell.qrcodeErrorLevel,
      // 其他属性
      backgroundColor: cell.backgroundColor
    }

    // 根据渲染模式调整参数
    switch (mode) {
      case 'canvas':
        return {
          ...baseParams,
          fontSize: FontSizeConverter.getFontSize(baseFontSize, 'canvas', 'TABLE'),
          barcodeHeight: baseParams.barcodeHeight 
            ? BarcodeQRSizeConverter.getBarcodeHeight(baseParams.barcodeHeight).displayHeight
            : undefined,
          qrcodeSize: baseParams.qrcodeSize 
            ? BarcodeQRSizeConverter.getQRCodeSize(baseParams.qrcodeSize / RENDERING_CONSTANTS.MM_TO_PX).displaySize
            : undefined
        }
      
      case 'image':
        return {
          ...baseParams,
          fontSize: FontSizeConverter.getFontSize(baseFontSize, 'image', 'TABLE'),
          barcodeHeight: baseParams.barcodeHeight 
            ? BarcodeQRSizeConverter.getBarcodeHeight(baseParams.barcodeHeight).imageHeight
            : undefined,
          qrcodeSize: baseParams.qrcodeSize 
            ? BarcodeQRSizeConverter.getQRCodeSize(baseParams.qrcodeSize / RENDERING_CONSTANTS.MM_TO_PX).imageSize
            : undefined
        }
      
      case 'print':
        return {
          ...baseParams,
          fontSize: FontSizeConverter.getFontSize(baseFontSize, 'print', 'TABLE'),
          barcodeHeight: baseParams.barcodeHeight 
            ? BarcodeQRSizeConverter.getBarcodeHeight(baseParams.barcodeHeight).printHeight
            : undefined,
          qrcodeSize: baseParams.qrcodeSize 
            ? BarcodeQRSizeConverter.getQRCodeSize(baseParams.qrcodeSize / RENDERING_CONSTANTS.MM_TO_PX).printModules
            : undefined
        }
      
      default:
        return baseParams
    }
  }

  /**
   * 检查文本是否包含中文字符
   */
  static containsChinese(text: string): boolean {
    return /[\u4e00-\u9fff]/.test(text)
  }

  /**
   * 转义文本中的特殊字符（用于打印）
   */
  static escapeText(text: string): string {
    return text
      .replace(/\\/g, '\\\\')  // 转义反斜杠
      .replace(/"/g, '\\"')    // 转义双引号
      .replace(/\r/g, '\\r')   // 转义回车
      .replace(/\n/g, '\\n')   // 转义换行
  }
}

/**
 * 文本渲染统一器
 */
class TextRenderingUnifier {
  /**
   * 统一的文本渲染参数计算
   */
  static getTextRenderingParams(
    component: any,
    mode: RenderMode
  ): {
    fontSize: number,
    fontFamily: string,
    fontWeight: string,
    color: string,
    textAlign: string,
    lineHeight: number
  } {
    const baseFontSize = component.fontSize || 8
    const baseParams = {
      fontSize: baseFontSize,
      fontFamily: component.fontFamily || 'Microsoft YaHei, Arial',
      fontWeight: component.fontWeight || 'normal',
      color: component.textColor || component.color || '#000000',
      textAlign: component.textAlign || 'left',
      lineHeight: component.lineHeight || 1.3
    }

    // 根据渲染模式调整字体大小
    switch (mode) {
      case 'canvas':
      case 'image':
        return {
          ...baseParams,
          fontSize: FontSizeConverter.getFontSize(baseFontSize, mode, 'TEXT')
        }
      case 'print':
        return {
          ...baseParams,
          fontSize: FontSizeConverter.getFontSize(baseFontSize, mode, 'TEXT')
        }
      default:
        return baseParams
    }
  }
}

// 导出所有工具类
export {
  RENDERING_CONSTANTS,
  FontSizeConverter,
  CoordinateConverter,
  BarcodeQRSizeConverter,
  TableRenderingUnifier,
  TextRenderingUnifier
}