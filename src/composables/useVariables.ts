import { ref, computed } from 'vue'
import { useDesignStore } from '@/stores'

export interface Variable {
  name: string
  value: string
  type: 'text' | 'number' | 'date'
  description?: string
}

export function useVariables() {
  const designStore = useDesignStore()
  
  // 变量列表
  const variables = ref<Variable[]>([
    // 基础组件变量
    { name: 'text', value: '标签文本', type: 'text', description: '文本内容' },
    { name: 'input', value: '输入内容', type: 'text', description: '输入框内容' },
    { name: 'image', value: '图片', type: 'text', description: '图片路径' },
    { name: 'barcode', value: '1234567890', type: 'text', description: '条形码内容' },
    { name: 'qrcode', value: 'https://example.com', type: 'text', description: '二维码内容' },
    
    // 业务变量
    { name: 'productName', value: '商品名称', type: 'text', description: '商品名称' },
    { name: 'price', value: '99.99', type: 'number', description: '商品价格' },
    { name: 'date', value: new Date().toLocaleDateString(), type: 'date', description: '当前日期' }
  ])

  // 变量映射
  const variableMap = computed(() => {
    const map: Record<string, string> = {}
    variables.value.forEach(variable => {
      map[variable.name] = variable.value
    })
    return map
  })

  // 添加变量
  const addVariable = (variable: Variable) => {
    variables.value.push(variable)
  }

  // 删除变量
  const removeVariable = (name: string) => {
    const index = variables.value.findIndex(v => v.name === name)
    if (index > -1) {
      variables.value.splice(index, 1)
    }
  }

  // 更新变量
  const updateVariable = (name: string, updates: Partial<Variable>) => {
    const variable = variables.value.find(v => v.name === name)
    if (variable) {
      Object.assign(variable, updates)
    }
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
      
      // 如果变量未找到，返回友好的默认值而不是原始变量格式
      const defaultValues: Record<string, string> = {
        'text': '标签文本',
        'input': '输入内容', 
        'image': '图片',
        'barcode': '条形码',
        'qrcode': '二维码',
        'productName': '商品名称',
        'price': '价格',
        'date': '日期'
      }
      
      return defaultValues[varName] || `变量:${varName}`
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
    return designStore.components.map(component => {
      const previewComponent = { ...component }
      
      // 处理文本组件
      if (component.type === 'text' && component.content) {
        previewComponent.content = parseVariableText(component.content)
      }
      
      // 处理条形码组件
      if (component.type === 'barcode' && component.content) {
        previewComponent.content = parseVariableText(component.content)
      }
      
      // 处理二维码组件
      if (component.type === 'qrcode' && component.content) {
        previewComponent.content = parseVariableText(component.content)
      }
      
      return previewComponent
    })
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
      }
    } catch (error) {
      console.error('导入变量失败:', error)
    }
  }

  return {
    variables,
    variableMap,
    addVariable,
    removeVariable,
    updateVariable,
    parseVariableText,
    hasVariables,
    getVariableNames,
    previewWithVariables,
    exportVariables,
    importVariables
  }
}