// 组件类型定义
export interface BaseComponent {
  id: string
  type: ComponentType
  name: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  zIndex: number
  locked: boolean
  visible: boolean
}

export interface TextComponent extends BaseComponent {
  type: 'text'
  content: string
  fontSize: number
  fontFamily: string
  fontWeight: string
  color: string
  textAlign: 'left' | 'center' | 'right'
  lineHeight: number
}

export interface InputComponent extends BaseComponent {
  type: 'input'
  content: string
  placeholder: string
  showLabel: boolean
  label: string
  labelPosition: 'left' | 'top'
  fontSize: number
  fontFamily: string
  color: string
  backgroundColor: string
  borderWidth: number
  borderColor: string
  borderRadius: number
  padding: number
  textAlign: 'left' | 'center' | 'right'
  labelFontSize: number
  labelFontFamily: string
  labelColor: string
  labelMargin: number
  labelWidth: number
  showUnderline: boolean
}

export interface ImageComponent extends BaseComponent {
  type: 'image'
  src: string
  fit: 'contain' | 'cover' | 'fill' | 'none'
}

export interface BarcodeComponent extends BaseComponent {
  type: 'barcode'
  content: string
  format: string
  displayValue: boolean
  fontSize: number
}

export interface QrcodeComponent extends BaseComponent {
  type: 'qrcode'
  content: string
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H'
}

// 表格单元格数据
export interface TableCellData {
  content: string
  type: 'text' | 'barcode' | 'qrcode' | 'variable'
  fontSize?: number
  textColor?: string
  textAlign?: 'left' | 'center' | 'right'
  backgroundColor?: string
  // 单元格合并
  rowspan?: number
  colspan?: number
  // 条形码/二维码特殊属性
  barcodeFormat?: string
  barcodeHeight?: number // 条形码高度（点数）
  barcodeWidth?: number  // 条形码宽度（线条宽度）
  qrcodeErrorLevel?: 'L' | 'M' | 'Q' | 'H'
  qrcodeSize?: number // 二维码尺寸（点数）
  displayValue?: boolean
  // 字体大小标记
  isCustomFontSize?: boolean // 标记是否为用户自定义字体大小
}

export interface TableComponent extends BaseComponent {
  type: 'table'
  rows: number
  cols: number
  tableData: TableCellData[][]
  borderWidth: number
  borderColor: string
  fontSize: number
  fontFamily: string
  textColor: string
  cellPadding: number
  columnWidths?: number[] // 可选的列宽配置（百分比数组）
  rowHeights?: number[]   // 可选的行高配置（mm 或百分比，由具体使用方解释）
}

export interface ShapeComponent extends BaseComponent {
  type: 'horizontal-line' | 'vertical-line' | 'rectangle' | 'circle'
  strokeWidth?: number
  strokeColor?: string
  strokeStyle?: 'solid' | 'dashed' | 'dotted'
  fill?: string
  stroke?: string
}

export type ComponentType = 'text' | 'input' | 'image' | 'barcode' | 'qrcode' | 'table' | 'horizontal-line' | 'vertical-line' | 'rectangle' | 'circle'

export type Component = TextComponent | InputComponent | ImageComponent | BarcodeComponent | QrcodeComponent | TableComponent | ShapeComponent

// 画布配置
export interface CanvasConfig {
  width: number
  height: number
  unit: 'mm' | 'px'
  zoom: number
  showGrid: boolean
  showRuler: boolean
  showGuides: boolean
}

// 历史记录
export interface HistoryItem {
  type: 'add' | 'remove' | 'update'
  data: any
  timestamp: number
}

// 模板分类 - 业务场景分类
export type TemplateCategory = 'industrial' | 'logistics' | 'retail' | 'healthcare' | 'food' | 'electronics' | 'receiving' | 'shipping' | 'inventory' | 'product' | 'asset' | 'custom'

// 打印数据接口
export interface PrintData {
  [key: string]: string | number
}

// 模板变量定义
export interface TemplateVariable {
  key: string                   // 变量名，如 materialCode
  name: string                  // 显示名称，如 "物料编码"
  type: 'text' | 'number' | 'date' | 'barcode' | 'qrcode'
  required: boolean             // 是否必填
  defaultValue?: string         // 默认值
  description?: string          // 变量说明
}

// 模板定义
export interface Template {
  id: string                    // 模板唯一标识
  name: string                  // 模板名称
  description?: string          // 模板描述
  category: TemplateCategory    // 模板分类
  
  // 设计数据（用于设计器回显和打印转换）
  components: Component[]       // 组件列表
  canvasConfig: CanvasConfig    // 画布配置
  variables: TemplateVariable[] // 模板变量定义
  
  // 元数据
  thumbnail?: string           // 缩略图
  isSystem: boolean            // 是否系统预设模板
  isActive: boolean            // 是否启用
  
  // 时间信息
  createdAt: number            // 创建时间戳
  updatedAt: number            // 更新时间戳
  
  // 使用统计
  usageCount: number           // 使用次数
  lastUsedAt?: number          // 最后使用时间
}