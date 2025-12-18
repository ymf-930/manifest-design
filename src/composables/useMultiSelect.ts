import { ref, computed } from 'vue'
import { useDesignStore } from '@/stores'

export function useMultiSelect() {
  const designStore = useDesignStore()
  
  // 选择框状态
  const isSelecting = ref(false)
  const justFinishedSelection = ref(false)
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
    
    // 获取画布信息来计算正确的转换比例
    const canvas = document.querySelector('.canvas') as HTMLElement
    if (!canvas) return { display: 'none' }
    
    const canvasRect = canvas.getBoundingClientRect()
    const zoom = designStore.canvasConfig.zoom || 1
    const canvasConfig = designStore.canvasConfig
    
    // 计算画布实际显示尺寸（未缩放）
    const canvasWidthPx = canvasRect.width / zoom
    const canvasHeightPx = canvasRect.height / zoom
    
    // 计算像素到毫米的转换比例
    const pxToMmX = canvasConfig.width / canvasWidthPx
    const pxToMmY = canvasConfig.height / canvasHeightPx
    
    return {
      position: 'absolute' as const,
      left: `${left * pxToMmX}mm`,
      top: `${top * pxToMmY}mm`,
      width: `${width * pxToMmX}mm`,
      height: `${height * pxToMmY}mm`,
      pointerEvents: 'none' as const,
      zIndex: 1000
    }
  })

  // 开始选择
  const startSelection = (event: MouseEvent) => {
    // 仅响应鼠标左键，避免右键、滚轮键触发框选
    if (event.button !== 0) {
      return false
    }

    // 只有在空白区域才开始框选
    const target = event.target as HTMLElement
    if (target.closest('.canvas-component') || target.closest('.multi-selection-area')) {
      return false
    }

    console.log('=== 开始框选 ===')
    isSelecting.value = true
    justFinishedSelection.value = false // 重置标志
    
    // 获取画布元素（实际的画布，不是包装器）
    const canvas = document.querySelector('.canvas') as HTMLElement
    if (!canvas) return false
    
    const canvasRect = canvas.getBoundingClientRect()
    const zoom = designStore.canvasConfig.zoom || 1
    
    // 相对于画布的坐标
    const rawX = event.clientX - canvasRect.left
    const rawY = event.clientY - canvasRect.top
    
    // 考虑缩放因子，转换为实际画布坐标（像素单位）
    const x = rawX / zoom
    const y = rawY / zoom
    
    selectionStart.value = { x, y }
    selectionEnd.value = { x, y }
    selectedComponents.value = []
    
    // 清除之前的选择状态
    designStore.clearMultiSelection()
    designStore.selectComponent(null)
    
    return true
  }

  // 更新选择
  const updateSelection = (event: MouseEvent) => {
    if (!isSelecting.value) return

    // 获取画布元素（实际的画布，不是包装器）
    const canvas = document.querySelector('.canvas') as HTMLElement
    if (!canvas) return
    
    const canvasRect = canvas.getBoundingClientRect()
    const zoom = designStore.canvasConfig.zoom || 1
    
    // 相对于画布的坐标
    const rawX = event.clientX - canvasRect.left
    const rawY = event.clientY - canvasRect.top
    
    // 考虑缩放因子，转换为实际画布坐标
    const x = rawX / zoom
    const y = rawY / zoom
    
    selectionEnd.value = { x, y }
    
    // 计算选择框范围（像素坐标，相对于画布）
    const left = Math.min(selectionStart.value.x, selectionEnd.value.x)
    const top = Math.min(selectionStart.value.y, selectionEnd.value.y)
    const right = Math.max(selectionStart.value.x, selectionEnd.value.x)
    const bottom = Math.max(selectionStart.value.y, selectionEnd.value.y)
    
    // 转换为毫米单位
    // 需要考虑画布的实际尺寸和显示尺寸的比例
    const canvasConfig = designStore.canvasConfig
    const canvasWidthPx = canvasRect.width / zoom  // 画布实际显示宽度（未缩放）
    const canvasHeightPx = canvasRect.height / zoom // 画布实际显示高度（未缩放）
    
    // 计算像素到毫米的转换比例
    const pxToMmX = canvasConfig.width / canvasWidthPx
    const pxToMmY = canvasConfig.height / canvasHeightPx
    
    const selectionRect = {
      left: left * pxToMmX,
      top: top * pxToMmY,
      right: right * pxToMmX,
      bottom: bottom * pxToMmY
    }
    
    // 详细调试信息
    if (process.env.NODE_ENV === 'development') {
      console.log('=== 框选调试信息 ===')
      console.log('画布信息:', {
        canvasRect: { width: canvasRect.width, height: canvasRect.height },
        zoom,
        canvasConfig: { width: canvasConfig.width, height: canvasConfig.height },
        canvasWidthPx,
        canvasHeightPx,
        pxToMmX,
        pxToMmY
      })
      console.log('选择框坐标:', {
        pixels: { left, top, right, bottom },
        mm: selectionRect
      })
    }
    
    // 检查哪些组件在选择框内
    const componentsInSelection = designStore.components.filter(component => {
      if (!component.visible) return false
      
      const compLeft = component.x
      const compTop = component.y
      const compRight = component.x + component.width
      const compBottom = component.y + component.height
      
      // 组件与选择框相交就被选中（更符合用户期望）
      const isInSelection = (
        compRight > selectionRect.left &&
        compLeft < selectionRect.right &&
        compBottom > selectionRect.top &&
        compTop < selectionRect.bottom
      )
      
      // 详细调试信息
      if (process.env.NODE_ENV === 'development') {
        console.log(`组件 ${component.name || component.type}:`, {
          component: { 
            left: compLeft, 
            top: compTop, 
            right: compRight, 
            bottom: compBottom,
            width: component.width,
            height: component.height
          },
          selection: selectionRect,
          checks: {
            'compRight > selectionRect.left': compRight > selectionRect.left,
            'compLeft < selectionRect.right': compLeft < selectionRect.right,
            'compBottom > selectionRect.top': compBottom > selectionRect.top,
            'compTop < selectionRect.bottom': compTop < selectionRect.bottom
          },
          isInSelection
        })
      }
      
      return isInSelection
    })
    
    selectedComponents.value = componentsInSelection.map(c => c.id)
    
    // 调试选中结果
    if (process.env.NODE_ENV === 'development') {
      console.log('选中的组件ID:', selectedComponents.value)
      console.log('=== 框选调试结束 ===')
    }
  }

  // 结束选择
  const endSelection = () => {
    if (!isSelecting.value) return

    console.log('=== 框选结束 ===')
    isSelecting.value = false
    
    // 调试信息
    if (process.env.NODE_ENV === 'development') {
      console.log('框选结束，选中的组件:', selectedComponents.value)
      console.log('选择框坐标:', {
        start: selectionStart.value,
        end: selectionEnd.value
      })
    }
    
    // 如果选中了组件，更新 store
    if (selectedComponents.value.length > 0) {
      designStore.setMultiSelection(selectedComponents.value)
      
      // 只有在真正选中了组件时才设置标志
      justFinishedSelection.value = true
      setTimeout(() => {
        justFinishedSelection.value = false
        console.log('justFinishedSelection 重置为 false')
      }, 100)
    } else {
      console.log('框选未选中任何组件，不设置justFinishedSelection标志')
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
    justFinishedSelection,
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