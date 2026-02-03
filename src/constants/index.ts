// 导出所有选项配置
export * from './options'

// 组件类型常量
export const COMPONENT_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  BARCODE: 'barcode',
  QRCODE: 'qrcode',
  TABLE: 'table',
  LINE: 'line',
  RECTANGLE: 'rectangle',
  CIRCLE: 'circle'
} as const

// 单位转换常量
export const UNITS = {
  MM_TO_PX: 3.779527559, // 1mm = 3.78px (96 DPI)
  PX_TO_MM: 0.264583333  // 1px = 0.26mm
} as const

// 默认组件尺寸
export const DEFAULT_COMPONENT_SIZES = {
  [COMPONENT_TYPES.TEXT]: { width: 60, height: 8 },
  [COMPONENT_TYPES.IMAGE]: { width: 40, height: 30 },
  [COMPONENT_TYPES.BARCODE]: { width: 40, height: 12 },
  [COMPONENT_TYPES.QRCODE]: { width: 20, height: 20 },
  [COMPONENT_TYPES.TABLE]: { width: 90, height: 60 },
  [COMPONENT_TYPES.LINE]: { width: 50, height: 5 },
  [COMPONENT_TYPES.RECTANGLE]: { width: 40, height: 20 },
  [COMPONENT_TYPES.CIRCLE]: { width: 20, height: 20 }
} as const

// 最小组件尺寸
export const MIN_COMPONENT_SIZES = {
  [COMPONENT_TYPES.BARCODE]: { width: 10, height: 3 },
  [COMPONENT_TYPES.QRCODE]: { width: 5, height: 5 },
  [COMPONENT_TYPES.LINE]: { width: 1, height: 0.5 },
  [COMPONENT_TYPES.TEXT]: { width: 5, height: 2 },
  default: { width: 5, height: 5 }
} as const

// 预设标签尺寸
export const PRESET_LABEL_SIZES = {
  // 常用标签尺寸
  'label-40x30': { width: 40, height: 30, name: '标签 40×30mm (常用商品标签)' },
  'label-50x30': { width: 50, height: 30, name: '标签 50×30mm (价格标签)' },
  'label-60x40': { width: 60, height: 40, name: '标签 60×40mm (物流标签)' },
  'label-70x50': { width: 70, height: 50, name: '标签 70×50mm (大型标签)' },
  'label-100x50': { width: 100, height: 50, name: '标签 100×50mm (快递标签)' },
  'label-100x100': { width: 100, height: 100, name: '标签 100×100mm (正方形标签)' },
  
  // 热敏纸尺寸
  'thermal-40x30': { width: 40, height: 30, name: '热敏纸 40×30mm' },
  'thermal-50x30': { width: 50, height: 30, name: '热敏纸 50×30mm' },
  'thermal-60x40': { width: 60, height: 40, name: '热敏纸 60×40mm' },
  'thermal-80x50': { width: 80, height: 50, name: '热敏纸 80×50mm' },
  'thermal-100x70': { width: 100, height: 70, name: '热敏纸 100×70mm' },
  
  // 票据尺寸
  'receipt-58': { width: 58, height: 100, name: '小票 58mm (宽度)' },
  'receipt-80': { width: 80, height: 100, name: '小票 80mm (宽度)' },
  'ticket-100x50': { width: 100, height: 50, name: '门票 100×50mm' },
  'ticket-120x60': { width: 120, height: 60, name: '门票 120×60mm' },
  
  // 条码标签
  'barcode-40x20': { width: 40, height: 20, name: '条码标签 40×20mm' },
  'barcode-50x25': { width: 50, height: 25, name: '条码标签 50×25mm' },
  'barcode-60x30': { width: 60, height: 30, name: '条码标签 60×30mm' },
  'barcode-80x40': { width: 80, height: 40, name: '条码标签 80×40mm' },
  
  // 标准纸张
  'A4': { width: 210, height: 297, name: 'A4 (210×297mm)' },
  'A5': { width: 148, height: 210, name: 'A5 (148×210mm)' },
  'A6': { width: 105, height: 148, name: 'A6 (105×148mm)' }
} as const

// 缩放级别
export const ZOOM_LEVELS = [0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4, 5] as const

// 历史记录限制
export const MAX_HISTORY_SIZE = 50

// 键盘快捷键
export const KEYBOARD_SHORTCUTS = {
  COPY: 'ctrl+c',
  PASTE: 'ctrl+v',
  DELETE: 'delete',
  UNDO: 'ctrl+z',
  REDO: 'ctrl+y',
  SELECT_ALL: 'ctrl+a',
  SAVE: 'ctrl+s'
} as const