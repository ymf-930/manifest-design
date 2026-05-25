type WindowWithLodop = Window &
  Partial<{
    getLodop: (...args: unknown[]) => unknown
    getCLodop: (...args: unknown[]) => unknown
    CLODOP: unknown
    CLodopJsState: string
  }>

export type ClodopDiagnosticCode =
  | 'ready'
  | 'helper_script_load_failed'
  | 'helper_not_injected'
  | 'helper_loading_timeout'
  | 'clodop_instance_unavailable'

export interface ClodopDiagnostics {
  ready: boolean
  code: ClodopDiagnosticCode
  message: string
  helperInjected: boolean
  helperUrl: string | null
  jsState: string | null
  hasGetCLodop: boolean
  hasCLODOP: boolean
  instanceAvailable: boolean
}

export interface ClodopSetupOptions {
  /** LodopFuncs.js URL, e.g. `/LodopFuncs.js`. Omit to only detect an already-loaded runtime. */
  scriptUrl?: string
  timeoutMs?: number
  scriptId?: string
}

const DEFAULT_SCRIPT_ID = 'manifest-clodop-helper'
const DEFAULT_TIMEOUT_MS = 8000

let helperLoadPromise: Promise<ClodopDiagnostics> | null = null
let helperScriptFailed = false
let activeScriptUrl: string | null = null

const getClodopInstance = (): unknown => {
  if (typeof window === 'undefined') {
    return null
  }

  const lodopWindow = window as WindowWithLodop
  if (lodopWindow.CLODOP) {
    return lodopWindow.CLODOP
  }

  if (typeof lodopWindow.getCLodop === 'function') {
    try {
      return lodopWindow.getCLodop()
    } catch (_error) {
      return null
    }
  }

  return null
}

export const isClodopRuntimeReady = (): boolean => {
  if (typeof window === 'undefined') {
    return false
  }

  const lodopWindow = window as WindowWithLodop
  return lodopWindow.CLodopJsState === 'complete' && Boolean(getClodopInstance())
}

const normalizeOptions = (options?: ClodopSetupOptions | number): ClodopSetupOptions => {
  if (typeof options === 'number') {
    return { timeoutMs: options }
  }

  return options || {}
}

const getCurrentDiagnostics = (scriptUrl: string | null, scriptId: string): ClodopDiagnostics => {
  if (typeof window === 'undefined') {
    return {
      ready: false,
      code: 'clodop_instance_unavailable',
      message: 'CLodop is unavailable in the current environment',
      helperInjected: false,
      helperUrl: scriptUrl,
      jsState: null,
      hasGetCLodop: false,
      hasCLODOP: false,
      instanceAvailable: false
    }
  }

  const lodopWindow = window as WindowWithLodop
  const instanceAvailable = Boolean(getClodopInstance())
  const helperInjected = Boolean(document.getElementById(scriptId))
  const jsState = lodopWindow.CLodopJsState || null
  const hasGetCLodop = typeof lodopWindow.getCLodop === 'function'
  const hasCLODOP = Boolean(lodopWindow.CLODOP)

  if (jsState === 'complete' && instanceAvailable) {
    return {
      ready: true,
      code: 'ready',
      message: 'CLodop is ready',
      helperInjected,
      helperUrl: scriptUrl,
      jsState,
      hasGetCLodop,
      hasCLODOP,
      instanceAvailable
    }
  }

  if (helperScriptFailed) {
    return {
      ready: false,
      code: 'helper_script_load_failed',
      message: 'Failed to load CLodop helper script',
      helperInjected,
      helperUrl: scriptUrl,
      jsState,
      hasGetCLodop,
      hasCLODOP,
      instanceAvailable
    }
  }

  if (!helperInjected) {
    return {
      ready: false,
      code: 'helper_not_injected',
      message: scriptUrl
        ? 'CLodop helper script has not been injected yet'
        : 'CLodop helper script URL is missing. Pass scriptUrl in ensureClodopReady()',
      helperInjected,
      helperUrl: scriptUrl,
      jsState,
      hasGetCLodop,
      hasCLODOP,
      instanceAvailable
    }
  }

  if (jsState !== 'complete') {
    return {
      ready: false,
      code: 'helper_loading_timeout',
      message:
        jsState === 'error'
          ? 'CLodop service script failed to load'
          : 'CLodop service script timed out or is unreachable',
      helperInjected,
      helperUrl: scriptUrl,
      jsState,
      hasGetCLodop,
      hasCLODOP,
      instanceAvailable
    }
  }

  return {
    ready: false,
    code: 'clodop_instance_unavailable',
    message: 'CLodop service script loaded but no usable instance was returned',
    helperInjected,
    helperUrl: scriptUrl,
    jsState,
    hasGetCLodop,
    hasCLODOP,
    instanceAvailable
  }
}

const waitForClodopReady = (
  timeoutMs: number,
  scriptUrl: string | null,
  scriptId: string
): Promise<ClodopDiagnostics> => {
  return new Promise((resolve) => {
    const startTime = Date.now()

    const check = () => {
      if (isClodopRuntimeReady()) {
        resolve(getCurrentDiagnostics(scriptUrl, scriptId))
        return
      }

      if (Date.now() - startTime >= timeoutMs) {
        resolve(getCurrentDiagnostics(scriptUrl, scriptId))
        return
      }

      window.setTimeout(check, 200)
    }

    check()
  })
}

export const ensureClodopReady = async (
  options?: ClodopSetupOptions | number
): Promise<ClodopDiagnostics> => {
  const normalized = normalizeOptions(options)
  const scriptUrl = normalized.scriptUrl || null
  const timeoutMs = normalized.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const scriptId = normalized.scriptId || DEFAULT_SCRIPT_ID

  if (isClodopRuntimeReady()) {
    return getCurrentDiagnostics(scriptUrl ?? activeScriptUrl, scriptId)
  }

  if (!scriptUrl) {
    return getCurrentDiagnostics(null, scriptId)
  }

  if (!helperLoadPromise || activeScriptUrl !== scriptUrl) {
    helperScriptFailed = false
    activeScriptUrl = scriptUrl
    helperLoadPromise = new Promise<ClodopDiagnostics>((resolve) => {
      const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null
      if (existingScript) {
        waitForClodopReady(timeoutMs, scriptUrl, scriptId).then(resolve)
        return
      }

      const script = document.createElement('script')
      script.id = scriptId
      script.src = scriptUrl
      script.async = true
      script.onload = () => {
        waitForClodopReady(timeoutMs, scriptUrl, scriptId).then(resolve)
      }
      script.onerror = () => {
        helperScriptFailed = true
        helperLoadPromise = null
        resolve(getCurrentDiagnostics(scriptUrl, scriptId))
      }
      document.head.appendChild(script)
    })
  }

  const diagnostics = await helperLoadPromise
  if (!diagnostics.ready) {
    helperLoadPromise = null
  }
  return diagnostics
}

export const ensureClodopHelperLoaded = async (
  options?: ClodopSetupOptions | number
): Promise<boolean> => {
  const diagnostics = await ensureClodopReady(options)
  return diagnostics.ready
}

export const formatClodopDiagnostics = (diagnostics: ClodopDiagnostics): string => {
  const details = [
    diagnostics.message,
    `jsState=${diagnostics.jsState || 'unknown'}`,
    `getCLodop=${diagnostics.hasGetCLodop ? 'yes' : 'no'}`,
    `CLODOP=${diagnostics.hasCLODOP ? 'yes' : 'no'}`,
    `instance=${diagnostics.instanceAvailable ? 'yes' : 'no'}`
  ]

  if (diagnostics.code === 'helper_loading_timeout') {
    details.push('Ensure CLodop service is running on localhost:8000 or localhost:18000')
  }

  if (diagnostics.code === 'helper_not_injected' && !diagnostics.helperUrl) {
    details.push('Call ensureClodopReady({ scriptUrl: "/LodopFuncs.js" }) before printing')
  }

  return details.join(', ')
}
