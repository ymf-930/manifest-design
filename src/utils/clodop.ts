import lodopHelperUrl from '@/assets/script/LodopFuncs.js?url'
import {
  ensureClodopHelperLoaded as ensureClodopHelperLoadedBase,
  ensureClodopReady as ensureClodopReadyBase,
  formatClodopDiagnostics
} from 'manifest-label-print'

export type {
  ClodopDiagnosticCode,
  ClodopDiagnostics,
  ClodopSetupOptions
} from 'manifest-label-print'

export { formatClodopDiagnostics, isClodopRuntimeReady } from 'manifest-label-print'

export const ensureClodopReady = (timeoutMs: number = 8000) => {
  return ensureClodopReadyBase({
    scriptUrl: lodopHelperUrl,
    timeoutMs
  })
}

export const ensureClodopHelperLoaded = (timeoutMs: number = 8000) => {
  return ensureClodopHelperLoadedBase({
    scriptUrl: lodopHelperUrl,
    timeoutMs
  })
}
