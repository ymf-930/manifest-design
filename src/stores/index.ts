import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Component, CanvasConfig, HistoryItem, Template } from '@/types'
import { generateId, deepClone } from '@/utils'
import { MAX_HISTORY_SIZE } from '@/constants'
import { logger } from '@/utils/logger'

// 主应用状态
export const useAppStore = defineStore('app', () => {
  // 状态
  const theme = ref<'light' | 'dark'>('light')
  const collapsed = ref(false)
  const loading = ref(false)

  // 计算属性
  const isDark = computed(() => theme.value === 'dark')

  // 方法
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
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
    collapsed,
    loading,
    // 计算属性
    isDark,
    // 方法
    toggleTheme,
    toggleSidebar,
    setLoading
  }
})

// 设计器状态
export const useDesignStore = defineStore('design', () => {
  // 当前选中的组件
  const selectedComponent = ref<Component | null>(null)
  
  // 多选组件
  const selectedComponents = ref<string[]>([])
  
  // 画布配置（默认使用常用标签尺寸 100×80mm）
  const canvasConfig = ref<CanvasConfig>({
    width: 100,
    height: 80,
    unit: 'mm',
    zoom: 1,
    showGrid: true,
    showRuler: true,
    showGuides: true
  })

  // 计算智能缩放比例
  const calculateOptimalZoom = (containerWidth: number, containerHeight: number) => {
    const canvasWidthPx = canvasConfig.value.width * 3.779527559 // mm to px
    const canvasHeightPx = canvasConfig.value.height * 3.779527559
    
    // 预留边距（考虑标尺和边距）
    const rulerOffset = canvasConfig.value.showRuler ? 20 : 0
    const margin = 80 // 左右上下各40px边距
    const availableWidth = containerWidth - rulerOffset - margin
    const availableHeight = containerHeight - rulerOffset - margin
    
    // 计算缩放比例
    const scaleX = availableWidth / canvasWidthPx
    const scaleY = availableHeight / canvasHeightPx
    
    // 取较小值，确保完全显示，但不小于 150%，不大于 800%
    const optimalZoom = Math.min(scaleX, scaleY)
    return Math.max(1.5, Math.min(8, optimalZoom))
  }

  // 预览模式
  const previewMode = ref(false)

  // 组件列表
  const components = ref<Component[]>([])

  // 历史记录
  const history = ref<HistoryItem[]>([])
  const historyIndex = ref(-1)

  // 计算属性
  const canUndo = computed(() => historyIndex.value >= 0 && history.value.length > 0)
  const canRedo = computed(() => historyIndex.value < history.value.length - 1)
  const hasSelection = computed(() => selectedComponent.value !== null)
  const hasMultiSelection = computed(() => selectedComponents.value.length > 0)

  // 方法
  const selectComponent = (component: Component | null) => {
    selectedComponent.value = component
    // 清除多选
    selectedComponents.value = []
  }

  const addComponent = (component: Component) => {
    // 确保组件有唯一ID
    if (!component.id) {
      component.id = generateId()
    }
    components.value.push(component)
    addHistory('add', deepClone(component))
  }

  const removeComponent = (id: string) => {
    const index = components.value.findIndex(c => c.id === id)
    if (index > -1) {
      const component = components.value.splice(index, 1)[0]
      logger.debug('删除组件:', component)
      addHistory('remove', deepClone(component))
      if (selectedComponent.value?.id === id) {
        selectedComponent.value = null
      }
    }
  }

  const updateComponent = (id: string, updates: Partial<Component>) => {
    const component = components.value.find(c => c.id === id)
    if (component) {
      const oldData = deepClone(component)
      Object.assign(component, updates)
      addHistory('update', { id, oldData, newData: updates })
    }
  }

  // 临时更新组件（不记录历史，用于拖拽过程中）
  const updateComponentTemp = (id: string, updates: Partial<Component>) => {
    const component = components.value.find(c => c.id === id)
    if (component) {
      Object.assign(component, updates)
    }
  }

  // 完成组件更新（记录历史，用于拖拽结束时）
  const finishComponentUpdate = (id: string, oldData: Partial<Component>, newData: Partial<Component>) => {
    addHistory('update', { id, oldData, newData })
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

  const addHistory = (type: HistoryItem['type'], data: any) => {
    // 清除当前位置之后的历史记录
    history.value = history.value.slice(0, historyIndex.value + 1)
    
    // 添加新的历史记录
    history.value.push({ type, data, timestamp: Date.now() })
    historyIndex.value = history.value.length - 1
    
    // 限制历史记录数量，避免内存泄漏
    if (history.value.length > MAX_HISTORY_SIZE) {
      history.value = history.value.slice(-MAX_HISTORY_SIZE)
      historyIndex.value = history.value.length - 1
    }
  }

  const undo = () => {
    if (historyIndex.value >= 0 && historyIndex.value < history.value.length) {
      const historyItem = history.value[historyIndex.value]
      logger.debug('撤销操作:', historyItem.type)
      applyHistoryItem(historyItem, true)
      historyIndex.value--
    }
  }

  const redo = () => {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      const historyItem = history.value[historyIndex.value]
      logger.debug('重做操作:', historyItem.type)
      applyHistoryItem(historyItem, false)
    }
  }

  // 应用历史记录项
  const applyHistoryItem = (historyItem: HistoryItem, isUndo: boolean) => {
    const { type, data } = historyItem
    
    switch (type) {
      case 'add':
        if (isUndo) {
          // 撤销添加 = 删除组件
          const index = components.value.findIndex(c => c.id === data.id)
          if (index > -1) {
            components.value.splice(index, 1)
            // 删除后清除选择
            if (selectedComponent.value?.id === data.id) {
              selectedComponent.value = null
            }
          }
        } else {
          // 重做添加 = 添加组件
          components.value.push(data)
          // 重新添加后选中它
          selectedComponent.value = data
        }
        break
        
      case 'remove':
        if (isUndo) {
          // 撤销删除 = 恢复组件
          components.value.push(data)
          selectedComponent.value = data
        } else {
          // 重做删除 = 删除组件
          const index = components.value.findIndex(c => c.id === data.id)
          if (index > -1) {
            components.value.splice(index, 1)
            // 删除后清除选择
            if (selectedComponent.value?.id === data.id) {
              selectedComponent.value = null
            }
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
  const loadTemplate = (template: Template) => {
    logger.debug('加载模板:', template.name)
    
    // 清空当前组件
    components.value = []
    
    // 首先更新画布配置
    if (template.canvasConfig) {
      const templateCanvasConfig = {
        ...template.canvasConfig,
        showGuides: template.canvasConfig?.showGuides ?? true
      }
      canvasConfig.value = { ...canvasConfig.value, ...templateCanvasConfig }
    }
    
    // 加载模板组件并检查边界
    if (template.components && template.components.length > 0) {
      const templateComponents = JSON.parse(JSON.stringify(template.components))
      const canvasWidth = canvasConfig.value.width
      const canvasHeight = canvasConfig.value.height
      
      // 检查并调整组件位置和尺寸
      templateComponents.forEach((component: any) => {
        const rightEdge = component.x + component.width
        const bottomEdge = component.y + component.height
        
        // 检查是否超出画布边界
        if (rightEdge > canvasWidth || bottomEdge > canvasHeight || component.x < 0 || component.y < 0) {
          logger.warn(`组件 ${component.name} 超出画布边界，自动调整`)
          
          // 确保组件位置不为负数
          component.x = Math.max(0, component.x)
          component.y = Math.max(0, component.y)
          
          // 如果组件宽度超出画布，调整宽度
          if (component.width > canvasWidth) {
            component.width = Math.max(5, canvasWidth - 2)
            component.x = 1
          }
          
          // 如果组件高度超出画布，调整高度
          if (component.height > canvasHeight) {
            component.height = Math.max(5, canvasHeight - 2)
            component.y = 1
          }
          
          // 重新计算边界
          const newRightEdge = component.x + component.width
          const newBottomEdge = component.y + component.height
          
          // 如果右边界仍然超出，调整X位置
          if (newRightEdge > canvasWidth) {
            component.x = Math.max(0, canvasWidth - component.width)
          }
          
          // 如果下边界仍然超出，调整Y位置
          if (newBottomEdge > canvasHeight) {
            component.y = Math.max(0, canvasHeight - component.height)
          }
        }
        
        // 特殊处理表格组件的单元格数据
        if (component.type === 'table' && component.tableData) {
          if (!Array.isArray(component.tableData) || component.tableData.length !== component.rows) {
            logger.warn(`表格数据行数不匹配: ${component.name}`)
          }
        }
      })
      
      components.value = templateComponents
    }
    
    // 清除选择状态
    selectedComponent.value = null
    selectedComponents.value = []
    
    // 清除历史记录
    history.value = []
    historyIndex.value = -1
    
    logger.info(`模板加载完成: ${template.name}, ${components.value.length}个组件`)
  }

  // 导出模板
  const exportTemplate = (): Template => {
    return {
      id: generateId(),
      name: `模板_${new Date().toLocaleDateString()}`,
      description: '从设计器导出的模板',
      category: 'custom',
      components: deepClone(components.value),
      canvasConfig: deepClone(canvasConfig.value),
      variables: [], // 空变量列表，用户可以后续添加
      isSystem: false,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }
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
    // 计算属性
    canUndo,
    canRedo,
    hasSelection,
    hasMultiSelection,
    // 方法
    selectComponent,
    addComponent,
    removeComponent,
    updateComponent,
    updateComponentTemp,
    finishComponentUpdate,
    clearComponents,
    updateCanvasConfig,
    calculateOptimalZoom,
    undo,
    redo,
    clearCanvas,
    loadTemplate,
    exportTemplate,
    setMultiSelection,
    clearMultiSelection,
    setPreviewMode
  }
})