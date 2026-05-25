import { BrowserPrintAdapter } from './adapters/browser.js'
import { ClodopPrintAdapter } from './adapters/clodop.js'
import type { PrintAdapter, PrintEngine, PrintJobOptions, PrintJobResult, PrintTemplate } from './types.js'

const defaultAdapters: PrintAdapter[] = [new BrowserPrintAdapter(), new ClodopPrintAdapter()]

const getAdapterByEngine = (adapters: PrintAdapter[], engine: PrintEngine): PrintAdapter | undefined => {
  return adapters.find((adapter) => adapter.engine === engine)
}

export const resolvePrintAdapter = async (
  engine: PrintEngine,
  adapters: PrintAdapter[] = defaultAdapters,
  fallbackToBrowser: boolean = true
): Promise<PrintAdapter | null> => {
  const target = getAdapterByEngine(adapters, engine)
  if (target && (await target.isAvailable())) {
    return target
  }

  if (!fallbackToBrowser || engine === 'clodop') {
    return null
  }

  const browser = getAdapterByEngine(adapters, 'browser')
  if (browser && (await browser.isAvailable())) {
    return browser
  }

  return null
}

export const executePrint = async (
  template: PrintTemplate,
  options: PrintJobOptions,
  adapters: PrintAdapter[] = defaultAdapters
): Promise<PrintJobResult> => {
  const adapter = await resolvePrintAdapter(
    options.engine,
    adapters,
    options.fallbackToBrowser ?? options.engine === 'browser'
  )
  if (!adapter) {
    return {
      success: false,
      message: `${options.engine} print engine is unavailable`
    }
  }

  return adapter.print(template, options)
}

export const getDefaultPrintAdapters = (): PrintAdapter[] => defaultAdapters
