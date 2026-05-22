import type { CanvasConfig, Component } from '@/types'
import { deepClone } from '@/utils'
import type { DesignTemplateSnapshot, PrintTemplate } from './types'

type LegacyTemplateInput =
  | DesignTemplateSnapshot
  | {
      data?: unknown
      components?: unknown
      canvasConfig?: Partial<CanvasConfig>
    }
  | Component[]

const defaultCanvasConfig: CanvasConfig = {
  width: 60,
  height: 40,
  unit: 'mm',
  zoom: 1,
  showGrid: true,
  showRuler: true,
  showGuides: true
}

const asComponents = (value: unknown): Component[] => {
  return Array.isArray(value) ? (value as Component[]) : []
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
