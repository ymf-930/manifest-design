/**
 * 下拉选项统一管理
 * 用于各种表单和属性编辑器的下拉选项配置
 */

// ==================== 画布相关选项 ====================

/**
 * 画布尺寸预设选项
 */
export interface CanvasSizeOption {
  value: string
  label: string
  width: number
  height: number
  description?: string
}

export const CANVAS_SIZE_OPTIONS = {
  // 常用标签尺寸
  label: [
    { value: 'label-40x30', label: '标签 40×30mm (常用商品标签)', width: 40, height: 30, description: '适用于常用商品标签' },
    { value: 'label-50x30', label: '标签 50×30mm (价格标签)', width: 50, height: 30, description: '适用于价格标签' },
    { value: 'label-60x40', label: '标签 60×40mm (物流标签)', width: 60, height: 40, description: '适用于物流标签' },
    { value: 'label-70x50', label: '标签 70×50mm (大型标签)', width: 70, height: 50, description: '适用于大型标签' },
    { value: 'label-75x50', label: '标签 75×50mm (收货标签)', width: 75, height: 50, description: '适用于收货标签' },
    { value: 'label-100x50', label: '标签 100×50mm (快递标签)', width: 100, height: 50, description: '适用于快递标签' },
    { value: 'label-100x100', label: '标签 100×100mm (正方形标签)', width: 100, height: 100, description: '适用于正方形标签' }
  ],
  // 热敏纸尺寸
  thermal: [
    { value: 'thermal-40x30', label: '热敏纸 40×30mm', width: 40, height: 30, description: '小型热敏打印' },
    { value: 'thermal-50x30', label: '热敏纸 50×30mm', width: 50, height: 30, description: '中型热敏打印' },
    { value: 'thermal-60x40', label: '热敏纸 60×40mm', width: 60, height: 40, description: '标准热敏打印' },
    { value: 'thermal-80x50', label: '热敏纸 80×50mm', width: 80, height: 50, description: '大型热敏打印' },
    { value: 'thermal-100x70', label: '热敏纸 100×70mm', width: 100, height: 70, description: '超大热敏打印' }
  ],
  // 票据尺寸
  receipt: [
    { value: 'receipt-58', label: '小票 58mm (宽度)', width: 58, height: 100, description: '标准收银小票' },
    { value: 'receipt-80', label: '小票 80mm (宽度)', width: 80, height: 100, description: '宽幅收银小票' },
    { value: 'ticket-100x50', label: '门票 100×50mm', width: 100, height: 50, description: '标准门票尺寸' },
    { value: 'ticket-120x60', label: '门票 120×60mm', width: 120, height: 60, description: '大型门票尺寸' }
  ],
  // 条码标签
  barcode: [
    { value: 'barcode-40x20', label: '条码标签 40×20mm', width: 40, height: 20, description: '小型条码标签' },
    { value: 'barcode-50x25', label: '条码标签 50×25mm', width: 50, height: 25, description: '中型条码标签' },
    { value: 'barcode-60x30', label: '条码标签 60×30mm', width: 60, height: 30, description: '标准条码标签' },
    { value: 'barcode-80x40', label: '条码标签 80×40mm', width: 80, height: 40, description: '大型条码标签' }
  ],
  // 标准纸张
  paper: [
    { value: 'A4', label: 'A4 (210×297mm)', width: 210, height: 297, description: '标准办公纸张' },
    { value: 'A5', label: 'A5 (148×210mm)', width: 148, height: 210, description: 'A4的一半' },
    { value: 'A6', label: 'A6 (105×148mm)', width: 105, height: 148, description: '明信片尺寸' }
  ]
} as const

/**
 * 获取所有画布尺寸选项（扁平化）
 */
export const getAllCanvasSizeOptions = (): CanvasSizeOption[] => {
  return [
    ...CANVAS_SIZE_OPTIONS.label,
    ...CANVAS_SIZE_OPTIONS.thermal,
    ...CANVAS_SIZE_OPTIONS.receipt,
    ...CANVAS_SIZE_OPTIONS.barcode,
    ...CANVAS_SIZE_OPTIONS.paper
  ]
}

/**
 * 根据 value 获取画布尺寸配置
 */
export const getCanvasSizeByValue = (value: string): CanvasSizeOption | undefined => {
  return getAllCanvasSizeOptions().find(option => option.value === value)
}

/**
 * 缩放比例选项
 */
export const ZOOM_OPTIONS = [
  { value: 0.25, label: '25%' },
  { value: 0.5, label: '50%' },
  { value: 0.75, label: '75%' },
  { value: 1, label: '100%' },
  { value: 1.5, label: '150%' },
  { value: 2, label: '200%' },
  { value: 3, label: '300%' },
  { value: 4, label: '400%' },
  { value: 5, label: '500%' },
  { value: 8, label: '800%' }
] as const

// ==================== 文本相关选项 ====================

/**
 * 字体选项
 */
export const FONT_FAMILY_OPTIONS = [
  { value: 'Microsoft YaHei', label: '微软雅黑' },
  { value: 'SimSun', label: '宋体' },
  { value: 'SimHei', label: '黑体' },
  { value: 'KaiTi', label: '楷体' },
  { value: 'Arial', label: 'Arial' },
  { value: 'Times New Roman', label: 'Times New Roman' },
  { value: 'Courier New', label: 'Courier New' }
] as const

/**
 * 字重选项
 */
export const FONT_WEIGHT_OPTIONS = [
  { value: 'normal', label: '正常' },
  { value: 'bold', label: '粗体' },
  { value: '300', label: '细体' },
  { value: '500', label: '中等' },
  { value: '600', label: '半粗' },
  { value: '700', label: '粗体' },
  { value: '900', label: '特粗' }
] as const

/**
 * 文字对齐方式选项
 */
export const TEXT_ALIGN_OPTIONS = [
  { value: 'left', label: '左对齐' },
  { value: 'center', label: '居中' },
  { value: 'right', label: '右对齐' },
  { value: 'justify', label: '两端对齐' }
] as const

/**
 * 垂直对齐方式选项
 */
export const VERTICAL_ALIGN_OPTIONS = [
  { value: 'top', label: '顶部对齐' },
  { value: 'middle', label: '居中对齐' },
  { value: 'bottom', label: '底部对齐' }
] as const

// ==================== 条形码/二维码相关选项 ====================

/**
 * 条形码格式选项
 */
export const BARCODE_FORMAT_OPTIONS = [
  { value: 'CODE128', label: 'CODE128', description: '通用条形码，支持数字和字母' },
  { value: 'CODE39', label: 'CODE39', description: '工业标准条形码' },
  { value: 'EAN13', label: 'EAN13', description: '商品条形码（13位）' },
  { value: 'EAN8', label: 'EAN8', description: '商品条形码（8位）' },
  { value: 'UPC', label: 'UPC', description: '美国通用商品码' },
  { value: 'ITF14', label: 'ITF14', description: '物流条形码' }
] as const

/**
 * 二维码纠错级别选项
 */
export const QRCODE_ERROR_LEVEL_OPTIONS = [
  { value: 'L', label: 'L (低)', description: '约7%纠错能力' },
  { value: 'M', label: 'M (中)', description: '约15%纠错能力' },
  { value: 'Q', label: 'Q (较高)', description: '约25%纠错能力' },
  { value: 'H', label: 'H (高)', description: '约30%纠错能力' }
] as const

// ==================== 图形样式相关选项 ====================

/**
 * 线条样式选项
 */
export const STROKE_STYLE_OPTIONS = [
  { value: 'solid', label: '实线' },
  { value: 'dashed', label: '虚线' },
  { value: 'dotted', label: '点线' }
] as const

/**
 * 线条端点样式选项
 */
export const LINE_CAP_OPTIONS = [
  { value: 'butt', label: '平头' },
  { value: 'round', label: '圆头' },
  { value: 'square', label: '方头' }
] as const

/**
 * 边框样式选项
 */
export const BORDER_STYLE_OPTIONS = [
  { value: 'none', label: '无边框' },
  { value: 'solid', label: '实线边框' },
  { value: 'dashed', label: '虚线边框' },
  { value: 'dotted', label: '点线边框' },
  { value: 'double', label: '双线边框' }
] as const

// ==================== 业务相关选项 ====================

/**
 * 收货状态选项
 */
export const RECEIVING_STATUS_OPTIONS = [
  { value: 'pending', label: '待收货', color: 'orange' },
  { value: 'received', label: '已收货', color: 'blue' },
  { value: 'completed', label: '已完成', color: 'green' },
  { value: 'cancelled', label: '已取消', color: 'red' }
] as const

/**
 * 打印方式选项
 */
export const PRINT_METHOD_OPTIONS = [
  { value: 'clodop', label: 'CLodop打印', description: '使用CLodop打印控件' },
  { value: 'bluetooth', label: '蓝牙打印', description: '通过蓝牙连接打印机' },
  { value: 'browser', label: '浏览器打印', description: '使用浏览器原生打印' }
] as const

/**
 * 打印模式选项
 */
export const PRINT_MODE_OPTIONS = [
  { value: 'command', label: '指令模式', description: '使用打印机指令，质量高' },
  { value: 'image', label: '图片模式', description: '转换为图片打印，兼容性好' }
] as const

// ==================== 表格相关选项 ====================

/**
 * 表格边框样式选项
 */
export const TABLE_BORDER_OPTIONS = [
  { value: 'all', label: '全部边框' },
  { value: 'outer', label: '外边框' },
  { value: 'inner', label: '内边框' },
  { value: 'horizontal', label: '横向边框' },
  { value: 'vertical', label: '纵向边框' },
  { value: 'none', label: '无边框' }
] as const

/**
 * 单元格内容类型选项
 */
export const CELL_CONTENT_TYPE_OPTIONS = [
  { value: 'text', label: '文本' },
  { value: 'variable', label: '变量' },
  { value: 'barcode', label: '条形码' },
  { value: 'qrcode', label: '二维码' },
  { value: 'image', label: '图片' }
] as const

/**
 * 变量类型选项
 */
export const VARIABLE_TYPE_OPTIONS = [
  { value: 'text', label: '文本' },
  { value: 'number', label: '数字' },
  { value: 'date', label: '日期' },
  { value: 'boolean', label: '布尔值' }
] as const

/**
 * 货币类型选项
 */
export const CURRENCY_OPTIONS = [
  { value: 'CNY', label: '人民币 (￥)', symbol: '￥' },
  { value: 'USD', label: '美元 ($)', symbol: '$' },
  { value: 'EUR', label: '欧元 (€)', symbol: '€' },
  { value: 'JPY', label: '日元 (¥)', symbol: '¥' },
  { value: 'GBP', label: '英镑 (£)', symbol: '£' },
  { value: 'HKD', label: '港币 (HK$)', symbol: 'HK$' }
] as const

/**
 * 图片适应方式选项
 */
export const IMAGE_FIT_OPTIONS = [
  { value: 'contain', label: '适应', description: '保持比例，完整显示' },
  { value: 'cover', label: '覆盖', description: '保持比例，填满容器' },
  { value: 'fill', label: '拉伸', description: '拉伸填满容器' },
  { value: 'none', label: '原始', description: '原始尺寸' }
] as const

/**
 * 日期格式选项
 */
export const DATE_FORMAT_OPTIONS = [
  { value: 'YYYY-MM-DD', label: '2024-12-19', example: '2024-12-19' },
  { value: 'YYYY/MM/DD', label: '2024/12/19', example: '2024/12/19' },
  { value: 'MM/DD/YYYY', label: '12/19/2024', example: '12/19/2024' },
  { value: 'DD/MM/YYYY', label: '19/12/2024', example: '19/12/2024' },
  { value: 'YYYY年MM月DD日', label: '2024年12月19日', example: '2024年12月19日' },
  { value: 'MM月DD日', label: '12月19日', example: '12月19日' },
  { value: 'YYYY-MM-DD HH:mm', label: '2024-12-19 14:30', example: '2024-12-19 14:30' },
  { value: 'YYYY-MM-DD HH:mm:ss', label: '2024-12-19 14:30:25', example: '2024-12-19 14:30:25' }
] as const

// ==================== 工具函数 ====================

/**
 * 根据 value 获取选项的 label
 */
export const getOptionLabel = <T extends { value: string | number; label: string }>(
  options: readonly T[],
  value: string | number
): string => {
  const option = options.find(opt => opt.value === value)
  return option?.label || String(value)
}

/**
 * 根据 value 获取选项对象
 */
export const getOption = <T extends { value: string | number }>(
  options: readonly T[],
  value: string | number
): T | undefined => {
  return options.find(opt => opt.value === value)
}
