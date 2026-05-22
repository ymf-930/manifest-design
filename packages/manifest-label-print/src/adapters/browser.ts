import type { PrintAdapter, PrintJobOptions, PrintJobResult, PrintTemplate } from '../types'

export class BrowserPrintAdapter implements PrintAdapter {
  public readonly engine = 'browser' as const

  public isAvailable(): boolean {
    return typeof window !== 'undefined' && typeof window.print === 'function'
  }

  public async print(_template: PrintTemplate, options: PrintJobOptions): Promise<PrintJobResult> {
    if (!this.isAvailable()) {
      return {
        success: false,
        message: 'Browser print is unavailable'
      }
    }

    try {
      const copies = Math.max(1, options.copies || 1)
      for (let i = 0; i < copies; i++) {
        window.print()
      }
      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        message: 'Browser print failed',
        error
      }
    }
  }
}
