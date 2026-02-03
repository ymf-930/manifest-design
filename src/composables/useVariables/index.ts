import { ref, computed } from 'vue'
import { useDesignStore } from '@/stores'
import type { Variable } from './types'
import { logger } from '@/utils/logger'

export type { Variable } from './types'

export function useVariables() {
  const designStore = useDesignStore()
  
  // 只保留基础变量
  const variables = ref<Variable[]>([
    { name: 'text', value: '文本内容', type: 'text', description: '文本' },
    { name: 'currentDate', value: new Date().toISOString().split('T')[0], type: 'date', description: '当前日期' },
    { name: 'currentTime', value: new Date().toLocaleTimeString('zh-CN', { hour12: false }), type: 'text', description: '当前时间' },
    { name: 'year', value: new Date().getFullYear().toString(), type: 'number', description: '当前年份' },
    { name: 'month', value: (new Date().getMonth() + 1).toString().padStart(2, '0'), type: 'number', description: '当前月份' },
    { name: 'day', value: new Date().getDate().toString().padStart(2, '0'), type: 'number', description: '当前日期' }
  ])

  // 变量映射
  const variableMap = computed(() => {
    const map: Record<string, string> = {}
    try {
      variables.value.forEach(variable => {
        if (variable && variable.name && variable.value !== undefined) {
          map[variable.name] = String(variable.value)
        }
      })
    } catch (error) {
      logger.warn('变量映射计算失败:', error)
    }
    return map
  })

  // 添加变量
  const addVariable = (variable: Variable) => {
    // 检查是否已存在
    const existingIndex = variables.value.findIndex(v => v.name === variable.name)
    if (existingIndex > -1) {
      // 更新现有变量
      variables.value[existingIndex] = variable
      logger.debug(`更新变量: ${variable.name}`)
    } else {
      // 添加新变量
      variables.value.push(variable)
      logger.debug(`添加变量: ${variable.name}`)
    }
  }

  // 删除变量
  const removeVariable = (name: string) => {
    const index = variables.value.findIndex(v => v.name === name)
    if (index > -1) {
      variables.value.splice(index, 1)
      logger.debug(`删除变量: ${name}`)
    }
  }

  // 更新变量
  const updateVariable = (name: string, updates: Partial<Variable>) => {
    const variable = variables.value.find(v => v.name === name)
    if (variable) {
      Object.assign(variable, updates)
      logger.debug(`更新变量: ${name}`)
    }
  }

  // 批量导入变量（从数据源）
  const importVariablesFromData = (data: Record<string, any>) => {
    Object.entries(data).forEach(([key, value]) => {
      // 推断类型
      let type: Variable['type'] = 'text'
      if (typeof value === 'number' || !isNaN(Number(value))) {
        type = 'number'
      } else if (value && /^\d{4}-\d{2}-\d{2}/.test(String(value))) {
        type = 'date'
      }

      addVariable({
        name: key,
        value: String(value),
        type,
        description: key
      })
    })
    logger.info(`从数据导入 ${Object.keys(data).length} 个变量`)
  }

  // 清空自定义变量（保留基础变量）
  const clearCustomVariables = () => {
    const basicVariableNames = ['text', 'currentDate', 'currentTime', 'year', 'month', 'day']
    variables.value = variables.value.filter(v => basicVariableNames.includes(v.name))
    logger.info('清空自定义变量')
  }

  // 解析变量文本
  const parseVariableText = (text: string): string => {
    if (!text) return text
    
    return text.replace(/\$\{([^}]+)\}/g, (match, varName) => {
      // 处理表格变量格式：table_行号_列号
      if (varName.startsWith('table_')) {
        const parts = varName.split('_')
        if (parts.length === 3) {
          const row = parseInt(parts[1])
          const col = parseInt(parts[2])
          return `单元格${row}-${col}`
        }
      }
      
      // 处理普通变量
      if (variableMap.value[varName]) {
        return variableMap.value[varName]
      }
      
      // 如果变量未找到，保持原始的变量格式
      return match
    })
  }

  // 检查文本是否包含变量
  const hasVariables = (text: string): boolean => {
    return /\$\{[^}]+\}/.test(text)
  }

  // 获取文本中的变量名
  const getVariableNames = (text: string): string[] => {
    const matches = text.match(/\$\{(\w+)\}/g)
    if (!matches) return []
    
    return matches.map(match => match.slice(2, -1))
  }

  // 预览模式：替换所有组件中的变量
  const previewWithVariables = () => {
    try {
      if (!designStore.components || !Array.isArray(designStore.components)) {
        return []
      }
      
      return designStore.components.map(component => {
        if (!component) return component
        
        const previewComponent = { ...component }
        
        // 处理文本组件
        if (component.type === 'text' && (component as any).content) {
          (previewComponent as any).content = parseVariableText((component as any).content)
        }
        
        // 处理条形码组件
        if (component.type === 'barcode' && (component as any).content) {
          (previewComponent as any).content = parseVariableText((component as any).content)
        }
        
        // 处理二维码组件
        if (component.type === 'qrcode' && (component as any).content) {
          (previewComponent as any).content = parseVariableText((component as any).content)
        }
        
        return previewComponent
      })
    } catch (error) {
      logger.warn('预览变量替换失败:', error)
      return []
    }
  }

  // 导出变量配置
  const exportVariables = () => {
    return JSON.stringify(variables.value, null, 2)
  }

  // 导入变量配置
  const importVariables = (jsonString: string) => {
    try {
      const importedVariables = JSON.parse(jsonString)
      if (Array.isArray(importedVariables)) {
        variables.value = importedVariables
        logger.info(`导入 ${importedVariables.length} 个变量`)
      }
    } catch (error) {
      logger.error('导入变量失败:', error)
    }
  }

  return {
    variables,
    variableMap,
    addVariable,
    removeVariable,
    updateVariable,
    importVariablesFromData,
    clearCustomVariables,
    parseVariableText,
    hasVariables,
    getVariableNames,
    previewWithVariables,
    exportVariables,
    importVariables
  }
}
