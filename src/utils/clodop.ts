import lodopHelperUrl from '@/assets/script/LodopFuncs.js?url'

type WindowWithLodop = Window &
  Partial<{
    getLodop: (...args: unknown[]) => unknown
    getCLodop: (...args: unknown[]) => unknown
    CLODOP: unknown
    CLodopJsState: string
  }>

const SCRIPT_ID = 'manifest-clodop-helper'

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
  helperUrl: string
  jsState: string | null
  hasGetCLodop: boolean
  hasCLODOP: boolean
  instanceAvailable: boolean
}

let helperLoadPromise: Promise<ClodopDiagnostics> | null = null
let helperScriptFailed = false

const hasClodopHelper = (): boolean => {
  if (typeof window === 'undefined') {
    return false
  }

  const lodopWindow = window as WindowWithLodop
  return Boolean(lodopWindow.getLodop || lodopWindow.getCLodop || lodopWindow.CLODOP)
}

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

const getCurrentDiagnostics = (): ClodopDiagnostics => {
  if (typeof window === 'undefined') {
    return {
      ready: false,
      code: 'clodop_instance_unavailable',
      message: '当前环境不支持 CLodop',
      helperInjected: false,
      helperUrl: lodopHelperUrl,
      jsState: null,
      hasGetCLodop: false,
      hasCLODOP: false,
      instanceAvailable: false
    }
  }

  const lodopWindow = window as WindowWithLodop
  const instanceAvailable = Boolean(getClodopInstance())
  const helperInjected = Boolean(document.getElementById(SCRIPT_ID))
  const jsState = lodopWindow.CLodopJsState || null
  const hasGetCLodop = typeof lodopWindow.getCLodop === 'function'
  const hasCLODOP = Boolean(lodopWindow.CLODOP)

  if (jsState === 'complete' && instanceAvailable) {
    return {
      ready: true,
      code: 'ready',
      message: 'CLodop 已就绪',
      helperInjected,
      helperUrl: lodopHelperUrl,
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
      message: 'CLodop helper 脚本加载失败',
      helperInjected,
      helperUrl: lodopHelperUrl,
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
      message: 'CLodop helper 脚本尚未注入页面',
      helperInjected,
      helperUrl: lodopHelperUrl,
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
      message: jsState === 'error' ? 'CLodop 服务脚本加载失败' : 'CLodop 服务脚本加载超时或未连通',
      helperInjected,
      helperUrl: lodopHelperUrl,
      jsState,
      hasGetCLodop,
      hasCLODOP,
      instanceAvailable
    }
  }

  return {
    ready: false,
    code: 'clodop_instance_unavailable',
    message: 'CLodop 服务脚本已加载，但未返回可用实例',
    helperInjected,
    helperUrl: lodopHelperUrl,
    jsState,
    hasGetCLodop,
    hasCLODOP,
    instanceAvailable
  }
}

const isClodopReady = (): boolean => {
  if (typeof window === 'undefined') {
    return false
  }

  const lodopWindow = window as WindowWithLodop
  return lodopWindow.CLodopJsState === 'complete' && Boolean(getClodopInstance())
}

const waitForClodopReady = (timeoutMs: number): Promise<ClodopDiagnostics> => {
  return new Promise((resolve) => {
    const startTime = Date.now()

    const check = () => {
      if (isClodopReady()) {
        resolve(getCurrentDiagnostics())
        return
      }

      if (Date.now() - startTime >= timeoutMs) {
        resolve(getCurrentDiagnostics())
        return
      }

      window.setTimeout(check, 200)
    }

    check()
  })
}

export const ensureClodopReady = async (timeoutMs: number = 5000): Promise<ClodopDiagnostics> => {
  if (isClodopReady()) {
    return getCurrentDiagnostics()
  }

  if (!helperLoadPromise) {
    helperLoadPromise = new Promise<ClodopDiagnostics>((resolve) => {
      const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
      if (existingScript) {
        waitForClodopReady(timeoutMs).then(resolve)
        return
      }

      const script = document.createElement('script')
      script.id = SCRIPT_ID
      script.src = lodopHelperUrl
      script.async = true
      script.onload = () => {
        waitForClodopReady(timeoutMs).then(resolve)
      }
      script.onerror = () => {
        helperScriptFailed = true
        helperLoadPromise = null
        resolve(getCurrentDiagnostics())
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

export const ensureClodopHelperLoaded = async (timeoutMs: number = 5000): Promise<boolean> => {
  const diagnostics = await ensureClodopReady(timeoutMs)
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
    details.push('请检查 localhost:8000 或 localhost:18000 的 CLodop 服务是否可访问')
  }

  return details.join('，')
}
