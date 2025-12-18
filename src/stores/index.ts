import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 主应用状态
export const useAppStore = defineStore('app', () => {
  // 状态
  const theme = ref<'light' | 'dark'>('light')
  const locale = ref('zh-CN')
  const collapsed = ref(false)
  const loading = ref(false)

  // 计算属性
  const isDark = computed(() => theme.value === 'dark')

  // 方法
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  const setLocale = (newLocale: string) => {
    locale.value = newLocale
  }

  const toggleSidebar = () => {
    collapsed.value = !collapsed.value
  }

  const setLoading = (status: boolean) => {
    loading.value = status
  }

  return {
    // 状态
    theme,
    locale,
    collapsed,
    loading,
    // 计算属性
    isDark,
    // 方法
    toggleTheme,
    setLocale,
    toggleSidebar,
    setLoading
  }
})

// 设计器状态
export const useDesignStore = defineStore('design', () => {
  // 当前选中的组件
  const selectedComponent = ref<any>(null)
  
  // 多选组件
  const selectedComponents = ref<string[]>([])
  
  // 画布配置（默认使用常用标签尺寸 60×40mm）
  const canvasConfig = ref({
    width: 60,
    height: 40,
    unit: 'mm',
    zoom: 1,
    showGrid: true,
    showRuler: true
  })

  // 预览模式
  const previewMode = ref(false)

  // 组件列表
  const components = ref<any[]>([])

  // 历史记录
  const history = ref<any[]>([])
  const historyIndex = ref(-1)

  // 方法
  const selectComponent = (component: any) => {
    selectedComponent.value = component
  }

  const addComponent = (component: any) => {
    components.value.push(component)
    addHistory('add', component)
  }

  const removeComponent = (id: string) => {
    const index = components.value.findIndex(c => c.id === id)
    if (index > -1) {
      const component = components.value.splice(index, 1)[0]
      addHistory('remove', component)
      // 如果删除的是当前选中的组件，清除选择
      if (selectedComponent.value?.id === id) {
        selectedComponent.value = null
      }
    }
  }

  const updateComponent = (id: string, updates: any) => {
    const component = components.value.find(c => c.id === id)
    if (component) {
      const oldData = { ...component }
      Object.assign(component, updates)
      addHistory('update', { id, oldData, newData: updates })
    }
  }

  const clearComponents = () => {
    components.value = []
    selectedComponent.value = null
    history.value = []
    historyIndex.value = -1
  }

  const updateCanvasConfig = (config: Partial<typeof canvasConfig.value>) => {
    Object.assign(canvasConfig.value, config)
  }

  const addHistory = (type: string, data: any) => {
    // 清除当前位置之后的历史记录
    history.value = history.value.slice(0, historyIndex.value + 1)
    
    // 添加新的历史记录
    history.value.push({ type, data, timestamp: Date.now() })
    historyIndex.value = history.value.length - 1
    
    // 限制历史记录数量，避免内存泄漏
    const maxHistory = 50
    if (history.value.length > maxHistory) {
      history.value = history.value.slice(-maxHistory)
      historyIndex.value = history.value.length - 1
    }
  }

  const undo = () => {
    if (historyIndex.value > 0) {
      historyIndex.value--
      const historyItem = history.value[historyIndex.value]
      applyHistoryItem(historyItem, true)
    }
  }

  const redo = () => {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      const historyItem = history.value[historyIndex.value]
      applyHistoryItem(historyItem, false)
    }
  }

  // 应用历史记录项
  const applyHistoryItem = (historyItem: any, isUndo: boolean) => {
    const { type, data } = historyItem
    
    switch (type) {
      case 'add':
        if (isUndo) {
          // 撤销添加 = 删除组件
          const index = components.value.findIndex(c => c.id === data.id)
          if (index > -1) {
            components.value.splice(index, 1)
          }
        } else {
          // 重做添加 = 添加组件
          components.value.push(data)
        }
        break
        
      case 'remove':
        if (isUndo) {
          // 撤销删除 = 添加组件
          components.value.push(data)
        } else {
          // 重做删除 = 删除组件
          const index = components.value.findIndex(c => c.id === data.id)
          if (index > -1) {
            components.value.splice(index, 1)
          }
        }
        break
        
      case 'update':
        const component = components.value.find(c => c.id === data.id)
        if (component) {
          if (isUndo) {
            // 撤销更新 = 恢复旧数据
            Object.assign(component, data.oldData)
          } else {
            // 重做更新 = 应用新数据
            Object.assign(component, data.newData)
          }
        }
        break
    }
  }

  // 清空画布
  const clearCanvas = () => {
    components.value = []
    selectedComponent.value = null
    history.value = []
    historyIndex.value = -1
  }

  // 加载模板
  const loadTemplate = (template: any) => {
    components.value = template.components || []
    canvasConfig.value = { ...canvasConfig.value, ...template.canvasConfig }
    selectedComponent.value = null
    selectedComponents.value = []
    history.value = []
    historyIndex.value = -1
  }

  // 设置多选
  const setMultiSelection = (componentIds: string[]) => {
    selectedComponents.value = componentIds
    selectedComponent.value = null
  }

  // 清除多选
  const clearMultiSelection = () => {
    selectedComponents.value = []
  }

  // 设置预览模式
  const setPreviewMode = (mode: boolean) => {
    previewMode.value = mode
  }

  return {
    // 状态
    selectedComponent,
    selectedComponents,
    canvasConfig,
    components,
    history,
    historyIndex,
    previewMode,
    // 方法
    selectComponent,
    addComponent,
    removeComponent,
    updateComponent,
    clearComponents,
    updateCanvasConfig,
    undo,
    redo,
    clearCanvas,
    loadTemplate,
    setMultiSelection,
    clearMultiSelection,
    setPreviewMode
  }
})