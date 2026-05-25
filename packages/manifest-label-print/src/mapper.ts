import type { DesignTemplateSnapshot, PrintCanvasConfig, PrintComponent, PrintTemplate } from './types.js'

type LegacyTemplateInput =
  | DesignTemplateSnapshot
  | {
      data?: unknown
      components?: unknown
      canvasConfig?: Partial<PrintCanvasConfig>
    }
  | PrintComponent[]

const defaultCanvasConfig: PrintCanvasConfig = {
  width: 60,
  height: 40,
  unit: 'mm',
  zoom: 1,
  showGrid: true,
  showRuler: true,
  showGuides: true
}

const deepClone = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const asComponents = (value: unknown): PrintComponent[] => {
  return Array.isArray(value) ? (value as PrintComponent[]) : []
}

export const normalizeTemplateInput = (input: LegacyTemplateInput): DesignTemplateSnapshot => {
  if (Array.isArray(input)) {
    return {
      components: deepClone(input),
      canvasConfig: deepClone(defaultCanvasConfig)
    }
  }

  if ('components' in input && 'canvasConfig' in input && Array.isArray(input.components)) {
    return {
      components: deepClone(asComponents(input.components)),
      canvasConfig: {
        ...defaultCanvasConfig,
        ...(input.canvasConfig || {}),
        unit: input.canvasConfig?.unit || 'mm'
      }
    }
  }

  if ('data' in input && Array.isArray(input.data)) {
    return {
      components: deepClone(asComponents(input.data)),
      canvasConfig: {
        ...defaultCanvasConfig,
        ...(input.canvasConfig || {}),
        unit: input.canvasConfig?.unit || 'mm'
      }
    }
  }

  return {
    components: [],
    canvasConfig: deepClone(defaultCanvasConfig)
  }
}

export const toPrintTemplate = (input: LegacyTemplateInput): PrintTemplate => {
  const normalized = normalizeTemplateInput(input)

  return {
    schemaVersion: '1.0',
    source: 'manifest-design',
    components: deepClone(normalized.components),
    canvasConfig: {
      ...deepClone(defaultCanvasConfig),
      ...deepClone(normalized.canvasConfig),
      unit: normalized.canvasConfig.unit || 'mm'
    }
  }
}
