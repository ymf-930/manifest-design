import type { PrintEngine, PrintMode } from './types.js'

const PRINT_ENGINE_STORAGE_KEY = 'manifest-print-engine'
const PRINT_MODE_STORAGE_KEY = 'manifest-print-mode'
const LEGACY_ENGINE_STORAGE_KEYS = ['print_engine', 'label_print_engine']
const LEGACY_MODE_STORAGE_KEYS = ['print_mode', 'label_print_mode']

const isPrintEngine = (value: unknown): value is PrintEngine => {
  return value === 'browser' || value === 'clodop'
}

const isPrintMode = (value: unknown): value is PrintMode => {
  return value === 'image' || value === 'native'
}

const readStorageValue = (key: string): string | null => {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.localStorage.getItem(key)
  } catch (_error) {
    return null
  }
}

const writeStorageValue = (key: string, value: string): void => {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem(key, value)
  } catch (_error) {
    // Ignore localStorage unavailable scenarios.
  }
}

export const getStoredPrintEngine = (): PrintEngine | null => {
  const primary = readStorageValue(PRINT_ENGINE_STORAGE_KEY)
  if (isPrintEngine(primary)) {
    return primary
  }

  for (const key of LEGACY_ENGINE_STORAGE_KEYS) {
    const legacyValue = readStorageValue(key)
    if (isPrintEngine(legacyValue)) {
      writeStorageValue(PRINT_ENGINE_STORAGE_KEY, legacyValue)
      return legacyValue
    }
  }

  return null
}

export const getPreferredPrintEngine = (): PrintEngine => {
  return getStoredPrintEngine() || 'browser'
}

export const setPreferredPrintEngine = (engine: PrintEngine): void => {
  writeStorageValue(PRINT_ENGINE_STORAGE_KEY, engine)
}

export const getStoredPrintMode = (): PrintMode | null => {
  const primary = readStorageValue(PRINT_MODE_STORAGE_KEY)
  if (isPrintMode(primary)) {
    return primary
  }

  for (const key of LEGACY_MODE_STORAGE_KEYS) {
    const legacyValue = readStorageValue(key)
    if (isPrintMode(legacyValue)) {
      writeStorageValue(PRINT_MODE_STORAGE_KEY, legacyValue)
      return legacyValue
    }
  }

  return null
}

export const getPreferredPrintMode = (): PrintMode => {
  return getStoredPrintMode() || 'image'
}

export const setPreferredPrintMode = (mode: PrintMode): void => {
  writeStorageValue(PRINT_MODE_STORAGE_KEY, mode)
}
