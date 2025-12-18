import { ref, computed } from 'vue'
import { useDesignStore } from '@/stores'

export function useMultiSelect() {
  const designStore = useDesignStore()
  
  // 选择框状态
  const isSelecting = ref(false)
  const selectionStart = ref({ x: 0, y: 0 })
  const selectionEnd = ref({ x: 0, y: 0 })
  const selectedComponents = ref<string[]>([])

  // 计算选择框样式
  const selectionBoxStyle = computed(() => {
    if (!isSelecting.value) return { display: 'none' }
    
    const left = Math.min(selectionStart.value.x, selectionEnd.value.x)
    const top = Math.min(selectionStart.value.y, selectionEnd.value.y)
    const width = Math.abs(selectionEnd.value.x - selectionStart.value.x)
    const height = Math.abs(selectionEnd.value.y - selectionStart.value.y)
    
    return {
      position: 'absolute' as const,
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
      border: '1px dashed #1890ff',
      backgroundColor: 'rgba(24, 144, 255, 0.1)',
      pointerEvents: 'none' as const,
      zIndex: 1000
    }
  })

  // 开始选择
  const startSelection = (event: MouseEvent, canvasRect: DOMRect) => {
    // 只有在空白区域才开始框选
    const target = event.target as HTMLElement
    if (target.closest('.canvas-component')) {
      return false
    }

    isSelecting.value = true
    const x = event.clientX - canvasRect.left
    const y = event.clientY - canvasRect.top
    
    selectionStart.value = { x, y }
    selectionEnd.value = { x, y }
    selectedComponents.value = []
    
    return true
  }

  // 更新选择
  const updateSelection = (event: MouseEvent, canvasRect: DOMRect) => {
    if (!isSelecting.value) return

    const x = event.clientX - canvasRect.left
    const y = event.clientY - canvasRect.top
    
    selectionEnd.value = { x, y }
    
    // 计算选择框范围
    const left = Math.min(selectionStart.value.x, selectionEnd.value.x)
    const top = Math.min(selectionStart.value.y, selectionEnd.value.y)
    const right = Math.max(selectionStart.value.x, selectionEnd.value.x)
    const bottom = Math.max(selectionStart.value.y, selectionEnd.value.y)
    
    // 转换为毫米单位（假设 1px = 0.264583mm）
    const scale = 0.264583
    const selectionRect = {
      left: left * scale,
      top: top * scale,
      right: right * scale,
      bottom: bottom * scale
    }
    
    // 检查哪些组件在选择框内
    const componentsInSelection = designStore.components.filter(component => {
      const compLeft = component.x
      const compTop = component.y
      const compRight = component.x + component.width
      const compBottom = component.y + component.height
      
      return (
        compLeft >= selectionRect.left &&
        compTop >= selectionRect.top &&
        compRight <= selectionRect.right &&
        compBottom <= selectionRect.bottom
      )
    })
    
    selectedComponents.value = componentsInSelection.map(c => c.id)
  }

  // 结束选择
  const endSelection = () => {
    if (!isSelecting.value) return

    isSelecting.value = false
    
    // 如果选中了多个组件，更新 store
    if (selectedComponents.value.length > 0) {
      designStore.setMultiSelection(selectedComponents.value)
    }
  }

  // 清除选择
  const clearSelection = () => {
    isSelecting.value = false
    selectedComponents.value = []
    selectionStart.value = { x: 0, y: 0 }
    selectionEnd.value = { x: 0, y: 0 }
  }

  // 批量操作
  const deleteSelected = () => {
    selectedComponents.value.forEach(id => {
      designStore.removeComponent(id)
    })
    clearSelection()
  }

  const copySelected = () => {
    if (selectedComponents.value.length > 0) {
      const components = designStore.components.filter(c => 
        selectedComponents.value.includes(c.id)
      )
      localStorage.setItem('clipboard_components', JSON.stringify(components))
    }
  }

  const pasteSelected = () => {
    const clipboardData = localStorage.getItem('clipboard_components')
    if (clipboardData) {
      try {
        const components = JSON.parse(clipboardData)
        components.forEach((component: any, index: number) => {
          const newComponent = {
            ...component,
            id: `${component.type}_${Date.now()}_${index}`,
            x: component.x + 10,
            y: component.y + 10
          }
          designStore.addComponent(newComponent)
        })
      } catch (error) {
        console.error('粘贴组件失败:', error)
      }
    }
  }

  return {
    isSelecting,
    selectionBoxStyle,
    selectedComponents,
    startSelection,
    updateSelection,
    endSelection,
    clearSelection,
    deleteSelected,
    copySelected,
    pasteSelected
  }
}