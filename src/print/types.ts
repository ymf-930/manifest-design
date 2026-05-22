import type { CanvasConfig, Component } from '@/types'

export type PrintEngine = 'browser' | 'clodop'

export interface DesignTemplateSnapshot {
  components: Component[]
  canvasConfig: CanvasConfig
}

export interface PrintTemplate {
  schemaVersion: '1.0'
  source: 'manifest-design'
  components: Component[]
  canvasConfig: CanvasConfig
}

export interface PrintJobOptions {
  engine: PrintEngine
  copies?: number
  preview?: boolean
  printerName?: string
}

export interface PrintJobResult {
  success: boolean
  message?: string
  error?: unknown
}

export interface PrintAdapter {
  readonly engine: PrintEngine
  isAvailable: () => boolean | Promise<boolean>
  print: (template: PrintTemplate, options: PrintJobOptions) => Promise<PrintJobResult>
}
