const PRIMARY_CLIPBOARD_KEY = 'design-clipboard'
const LEGACY_SINGLE_KEY = 'clipboard_component'
const LEGACY_MULTI_KEY = 'clipboard_components'

type ClipboardSinglePayload<T = any> = {
  kind: 'single'
  data: T
}

type ClipboardMultiPayload<T = any> = {
  kind: 'multi'
  data: T[]
}

type ClipboardPayload<T = any> = ClipboardSinglePayload<T> | ClipboardMultiPayload<T>

const parseJSONSafely = (raw: string | null): any | null => {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const writePayload = (payload: ClipboardPayload) => {
  localStorage.setItem(PRIMARY_CLIPBOARD_KEY, JSON.stringify(payload))
}

const normalizePrimaryPayload = (parsed: any): ClipboardPayload | null => {
  if (!parsed) return null

  if (parsed.kind === 'single' && parsed.data) {
    return { kind: 'single', data: parsed.data }
  }

  if (parsed.kind === 'multi' && Array.isArray(parsed.data)) {
    return { kind: 'multi', data: parsed.data }
  }

  // 兼容旧 primary 格式：直接对象或数组
  if (Array.isArray(parsed)) {
    return { kind: 'multi', data: parsed }
  }

  if (typeof parsed === 'object') {
    return { kind: 'single', data: parsed }
  }

  return null
}

const readLegacyPayload = (): ClipboardPayload | null => {
  const legacySingle = parseJSONSafely(localStorage.getItem(LEGACY_SINGLE_KEY))
  if (legacySingle && typeof legacySingle === 'object' && !Array.isArray(legacySingle)) {
    return { kind: 'single', data: legacySingle }
  }

  const legacyMulti = parseJSONSafely(localStorage.getItem(LEGACY_MULTI_KEY))
  if (Array.isArray(legacyMulti)) {
    return { kind: 'multi', data: legacyMulti }
  }

  return null
}

export const readClipboardPayload = (): ClipboardPayload | null => {
  const parsedPrimary = parseJSONSafely(localStorage.getItem(PRIMARY_CLIPBOARD_KEY))
  const normalizedPrimary = normalizePrimaryPayload(parsedPrimary)

  if (normalizedPrimary) {
    // 如果 primary 仍是旧格式，写回标准格式
    if (!parsedPrimary?.kind) {
      writePayload(normalizedPrimary)
    }
    return normalizedPrimary
  }

  const legacyPayload = readLegacyPayload()
  if (legacyPayload) {
    // 迁移旧 key 数据到新 key
    writePayload(legacyPayload)
  }
  return legacyPayload
}

export const hasClipboardData = () => {
  return readClipboardPayload() !== null
}

export const writeClipboardSingle = <T = any>(data: T) => {
  writePayload({ kind: 'single', data })
}

export const writeClipboardMulti = <T = any>(data: T[]) => {
  writePayload({ kind: 'multi', data })
}

export const readClipboardSingle = <T = any>(): T | null => {
  const payload = readClipboardPayload()
  if (!payload || payload.kind !== 'single') return null
  return payload.data as T
}

export const readClipboardMulti = <T = any>(): T[] | null => {
  const payload = readClipboardPayload()
  if (!payload || payload.kind !== 'multi') return null
  return payload.data as T[]
}

