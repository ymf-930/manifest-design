/**
 * 打印相关常量配置
 */

// 基础物理常量
export const PHYSICAL_CONSTANTS = {
  MM_TO_INCH: 25.4,           // 毫米转英寸
  POINTS_PER_INCH: 72,        // 每英寸点数（PostScript标准）
  STANDARD_DPI: 96            // 标准屏幕DPI
} as const

// 打印机相关常量
export const PRINTER_CONSTANTS = {
  DPI: 203,                   // 标准热敏打印机DPI
  MM_TO_DOTS: 203 / 25.4      // 毫米转点数比例
} as const

// 统一的单位转换常量
export const UNIT_CONVERSION = {
  // 打印相关转换
  MM_TO_DOTS: PRINTER_CONSTANTS.MM_TO_DOTS,
  DOTS_TO_MM: 1 / PRINTER_CONSTANTS.MM_TO_DOTS,
  
  // 屏幕显示转换
  MM_TO_PX: PHYSICAL_CONSTANTS.STANDARD_DPI / PHYSICAL_CONSTANTS.MM_TO_INCH,
  PX_TO_MM: PHYSICAL_CONSTANTS.MM_TO_INCH / PHYSICAL_CONSTANTS.STANDARD_DPI,
  
  // CLodop转换
  MM_TO_POINT: PHYSICAL_CONSTANTS.POINTS_PER_INCH / PHYSICAL_CONSTANTS.MM_TO_INCH,
  MM_TO_CLODOP: 10,           // CLodop使用0.1mm作为单位
  
  // 兼容性别名（保持向后兼容）
  MM_TO_INCH: PHYSICAL_CONSTANTS.MM_TO_INCH,
  PRINTER_DPI: PRINTER_CONSTANTS.DPI
} as const

// 导出便捷的转换函数
export const convertUnits = {
  mmToDots: (mm: number): number => Math.round(mm * UNIT_CONVERSION.MM_TO_DOTS),
  dotsToMm: (dots: number): number => dots * UNIT_CONVERSION.DOTS_TO_MM,
  mmToPx: (mm: number, dpi: number = PHYSICAL_CONSTANTS.STANDARD_DPI): number => 
    (mm * dpi) / PHYSICAL_CONSTANTS.MM_TO_INCH,
  pxToMm: (px: number, dpi: number = PHYSICAL_CONSTANTS.STANDARD_DPI): number => 
    (px * PHYSICAL_CONSTANTS.MM_TO_INCH) / dpi,
  mmToPoint: (mm: number): number => Math.round(mm * UNIT_CONVERSION.MM_TO_POINT),
  mmToClodop: (mm: number): number => Math.round(mm * UNIT_CONVERSION.MM_TO_CLODOP)
}

// 许可证信息（根据实际情况修改）
export const LICENSE_INFO = {
  companyName: '标签设计系统',
  license: '',
  licenseA: '',
  licenseB: ''
} as const

// 条形码类型映射
export const BARCODE_TYPE_MAP: Record<string, string> = {
  CODE128: '128A',
  CODE128A: '128A', 
  CODE128B: '128B',
  CODE128C: '128C',
  CODE39: '39',
  EAN13: 'EAN13',
  EAN8: 'EAN8',
  UPC: 'UPC'
} as const

// 打印机状态映射
export const PRINTER_STATUS_MAP: Record<number, string> = {
  0: '就绪', 1: '暂停', 2: '错误', 3: '正在删除',
  4: '纸张卡住', 5: '缺纸', 6: '需要手动送纸', 7: '出现问题',
  8: '离线', 9: '输入/输出活动', 10: '忙', 11: '正在打印',
  12: '输出纸盒已满', 13: '不可用', 14: '正在等待', 15: '正在处理',
  16: '正在初始化', 17: '正在预热', 18: '墨粉不足', 19: '无墨粉',
  20: '页面无法打印', 21: '需要用户干预', 22: '内存不足', 23: '门已打开'
} as const

// 文本对齐映射
export const TEXT_ALIGN_MAP: Record<string, number> = {
  left: 0,
  center: 1,
  right: 2
} as const

// 默认配置
export const DEFAULT_CONFIG = {
  fontSize: 3,
  fontFamily: 'Microsoft YaHei, Arial',
  textColor: '#000000',
  borderWidth: 1,
  borderColor: '#000000',
  errorCorrectionLevel: 'M',
  canvasWidth: 75,
  canvasHeight: 50,
  unit: 'mm'
} as const

// 兼容性别名（保持向后兼容）
export const MM_TO_DOTS_RATIO = UNIT_CONVERSION.MM_TO_DOTS