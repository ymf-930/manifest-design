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

export interface TableComponent extends BaseComponent {
  type: 'table'
  rows: number
  cols: number
  tableData: Record<string, string>[]
  borderWidth: number
  borderColor: string
  fontSize: number
  cellPadding: number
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

// 模板
export interface Template {
  id: string
  name: string
  description?: string
  thumbnail?: string
  components: Component[]
  canvasConfig: CanvasConfig
  createdAt: number
  updatedAt: number
}