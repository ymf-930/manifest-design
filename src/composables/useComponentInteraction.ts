import { ref, computed } from 'vue'
import { useDesignStore } from '@/stores'

export function useComponentInteraction() {
  const designStore = useDesignStore()
  
  // 拖拽状态
  const isDragging = ref(false)
  const isResizing = ref(false)
  const dragStart = ref({ x: 0, y: 0 })
  const componentStart = ref({ x: 0, y: 0, width: 0, height: 0 })
  const resizeDirection = ref('')
  
  // 记录拖拽开始时的完整组件状态（用于历史记录）
  const dragStartComponentState = ref<any>(null)

  // 计算属性
  const selectedComponent = computed(() => designStore.selectedComponent)
  const canvasConfig = computed(() => designStore.canvasConfig)

  // 开始拖拽组件
  const startDragComponent = (event: MouseEvent, component: any) => {
    if (component.locked) return
    
    event.stopPropagation()
    isDragging.value = true
    dragStart.value = { x: event.clientX, y: event.clientY }
    componentStart.value = { 
      x: component.x, 
      y: component.y,
      width: component.width,
      height: component.height
    }
    
    // 记录拖拽开始时的完整组件状态
    dragStartComponentState.value = {
      x: component.x,
      y: component.y,
      width: component.width,
      height: component.height
    }
    
    designStore.selectComponent(component)
    
    document.addEventListener('mousemove', handleDragMove)
    document.addEventListener('mouseup', handleDragEnd)
  }

  // 拖拽移动
  const handleDragMove = (event: MouseEvent) => {
    if (!isDragging.value && !isResizing.value) return
    if (!selectedComponent.value) return

    const deltaX = (event.clientX - dragStart.value.x) / canvasConfig.value.zoom
    const deltaY = (event.clientY - dragStart.value.y) / canvasConfig.value.zoom
    
    if (isDragging.value) {
      // 移动组件
      const newX = componentStart.value.x + deltaX * 0.264583 // px to mm
      const newY = componentStart.value.y + deltaY * 0.264583
      
      const constrainedX = Math.max(0, Math.min(newX, canvasConfig.value.width - selectedComponent.value.width))
      const constrainedY = Math.max(0, Math.min(newY, canvasConfig.value.height - selectedComponent.value.height))
      
      // 拖拽过程中使用临时更新，不记录历史
      designStore.updateComponentTemp(selectedComponent.value.id, {
        x: constrainedX,
        y: constrainedY
      })
    } else if (isResizing.value) {
      // 调整大小
      handleResize(deltaX, deltaY)
    }
  }

  // 拖拽结束
  const handleDragEnd = () => {
    // 如果有拖拽或调整大小操作，记录历史
    if ((isDragging.value || isResizing.value) && selectedComponent.value && dragStartComponentState.value) {
      const currentState = {
        x: selectedComponent.value.x,
        y: selectedComponent.value.y,
        width: selectedComponent.value.width,
        height: selectedComponent.value.height
      }
      
      // 检查是否真的有变化
      const hasChanged = 
        Math.abs(currentState.x - dragStartComponentState.value.x) > 0.1 ||
        Math.abs(currentState.y - dragStartComponentState.value.y) > 0.1 ||
        Math.abs(currentState.width - dragStartComponentState.value.width) > 0.1 ||
        Math.abs(currentState.height - dragStartComponentState.value.height) > 0.1
      
      if (hasChanged) {
        // 记录一次完整的历史记录
        designStore.finishComponentUpdate(
          selectedComponent.value.id,
          dragStartComponentState.value,
          currentState
        )
      }
    }
    
    isDragging.value = false
    isResizing.value = false
    resizeDirection.value = ''
    dragStartComponentState.value = null
    
    document.removeEventListener('mousemove', handleDragMove)
    document.removeEventListener('mouseup', handleDragEnd)
  }

  // 开始调整大小
  const startResize = (event: MouseEvent, direction: string) => {
    if (!selectedComponent.value || selectedComponent.value.locked) return
    
    event.stopPropagation()
    isResizing.value = true
    resizeDirection.value = direction
    dragStart.value = { x: event.clientX, y: event.clientY }
    componentStart.value = {
      x: selectedComponent.value.x,
      y: selectedComponent.value.y,
      width: selectedComponent.value.width,
      height: selectedComponent.value.height
    }
    
    // 记录调整大小开始时的完整组件状态
    dragStartComponentState.value = {
      x: selectedComponent.value.x,
      y: selectedComponent.value.y,
      width: selectedComponent.value.width,
      height: selectedComponent.value.height
    }
    
    document.addEventListener('mousemove', handleDragMove)
    document.addEventListener('mouseup', handleDragEnd)
  }

  // 处理调整大小
  const handleResize = (deltaX: number, deltaY: number) => {
    if (!selectedComponent.value) return
    
    const mmDeltaX = deltaX * 0.264583
    const mmDeltaY = deltaY * 0.264583
    
    let newX = componentStart.value.x
    let newY = componentStart.value.y
    let newWidth = componentStart.value.width
    let newHeight = componentStart.value.height
    
    // 检查是否是二维码组件，需要等比例缩放
    const isQRCode = selectedComponent.value.type === 'qrcode'
    
    if (isQRCode) {
      // 二维码等比例缩放
      let scaleFactor = 1
      
      switch (resizeDirection.value) {
        case 'nw':
          scaleFactor = Math.max(
            (componentStart.value.width - mmDeltaX) / componentStart.value.width,
            (componentStart.value.height - mmDeltaY) / componentStart.value.height
          )
          newWidth = componentStart.value.width * scaleFactor
          newHeight = componentStart.value.height * scaleFactor
          newX = componentStart.value.x + (componentStart.value.width - newWidth)
          newY = componentStart.value.y + (componentStart.value.height - newHeight)
          break
        case 'ne':
          scaleFactor = Math.max(
            (componentStart.value.width + mmDeltaX) / componentStart.value.width,
            (componentStart.value.height - mmDeltaY) / componentStart.value.height
          )
          newWidth = componentStart.value.width * scaleFactor
          newHeight = componentStart.value.height * scaleFactor
          newY = componentStart.value.y + (componentStart.value.height - newHeight)
          break
        case 'sw':
          scaleFactor = Math.max(
            (componentStart.value.width - mmDeltaX) / componentStart.value.width,
            (componentStart.value.height + mmDeltaY) / componentStart.value.height
          )
          newWidth = componentStart.value.width * scaleFactor
          newHeight = componentStart.value.height * scaleFactor
          newX = componentStart.value.x + (componentStart.value.width - newWidth)
          break
        case 'se':
          scaleFactor = Math.max(
            (componentStart.value.width + mmDeltaX) / componentStart.value.width,
            (componentStart.value.height + mmDeltaY) / componentStart.value.height
          )
          newWidth = componentStart.value.width * scaleFactor
          newHeight = componentStart.value.height * scaleFactor
          break
        case 'n':
        case 's':
        case 'w':
        case 'e':
          // 对于边缘控制点，使用较大的变化量
          const deltaSize = Math.max(Math.abs(mmDeltaX), Math.abs(mmDeltaY))
          if (resizeDirection.value === 'n' || resizeDirection.value === 's') {
            scaleFactor = (componentStart.value.height + (resizeDirection.value === 's' ? mmDeltaY : -mmDeltaY)) / componentStart.value.height
          } else {
            scaleFactor = (componentStart.value.width + (resizeDirection.value === 'e' ? mmDeltaX : -mmDeltaX)) / componentStart.value.width
          }
          newWidth = componentStart.value.width * scaleFactor
          newHeight = componentStart.value.height * scaleFactor
          if (resizeDirection.value === 'n') {
            newY = componentStart.value.y + (componentStart.value.height - newHeight)
          } else if (resizeDirection.value === 'w') {
            newX = componentStart.value.x + (componentStart.value.width - newWidth)
          }
          break
      }
    } else {
      // 其他组件自由缩放
      switch (resizeDirection.value) {
        case 'nw':
          newX = componentStart.value.x + mmDeltaX
          newY = componentStart.value.y + mmDeltaY
          newWidth = componentStart.value.width - mmDeltaX
          newHeight = componentStart.value.height - mmDeltaY
          break
        case 'ne':
          newY = componentStart.value.y + mmDeltaY
          newWidth = componentStart.value.width + mmDeltaX
          newHeight = componentStart.value.height - mmDeltaY
          break
        case 'sw':
          newX = componentStart.value.x + mmDeltaX
          newWidth = componentStart.value.width - mmDeltaX
          newHeight = componentStart.value.height + mmDeltaY
          break
        case 'se':
          newWidth = componentStart.value.width + mmDeltaX
          newHeight = componentStart.value.height + mmDeltaY
          break
        case 'n':
          newY = componentStart.value.y + mmDeltaY
          newHeight = componentStart.value.height - mmDeltaY
          break
        case 's':
          newHeight = componentStart.value.height + mmDeltaY
          break
        case 'w':
          newX = componentStart.value.x + mmDeltaX
          newWidth = componentStart.value.width - mmDeltaX
          break
        case 'e':
          newWidth = componentStart.value.width + mmDeltaX
          break
      }
    }
    
    // 限制最小尺寸（根据组件类型设置不同的最小尺寸）
    const minSizes: Record<string, { width: number; height: number }> = {
      barcode: { width: 10, height: 3 },  // 条形码可以很矮
      qrcode: { width: 5, height: 5 },    // 二维码需要保持正方形
      line: { width: 1, height: 0.5 },    // 线条可以很细
      text: { width: 5, height: 2 },      // 文本最小尺寸
      default: { width: 5, height: 5 }    // 其他组件默认最小尺寸
    }
    
    const componentType = selectedComponent.value?.type || 'default'
    const minSize = minSizes[componentType] || minSizes.default
    
    newWidth = Math.max(minSize.width, newWidth)
    newHeight = Math.max(minSize.height, newHeight)
    
    // 限制边界
    newX = Math.max(0, Math.min(newX, canvasConfig.value.width - newWidth))
    newY = Math.max(0, Math.min(newY, canvasConfig.value.height - newHeight))
    
    // 调整大小过程中使用临时更新，不记录历史
    designStore.updateComponentTemp(selectedComponent.value.id, {
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight
    })
  }

  // 选择组件
  const selectComponent = (component: any, event?: MouseEvent) => {
    if (component.locked) return
    
    // 检查是否按住了 Ctrl 键（或 Mac 上的 Cmd 键）
    const isCtrlPressed = event && (event.ctrlKey || event.metaKey)
    
    if (process.env.NODE_ENV === 'development') {
      console.log('selectComponent:', {
        componentId: component.id,
        componentName: component.name || component.type,
        isCtrlPressed,
        currentSelectedComponents: designStore.selectedComponents,
        currentSelectedComponent: designStore.selectedComponent?.id
      })
    }
    
    if (isCtrlPressed) {
      // Ctrl+点击：累加选择模式
      let newSelection = [...designStore.selectedComponents]
      const componentId = component.id
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Ctrl+点击开始:', {
          componentId,
          currentSelectedComponents: designStore.selectedComponents,
          currentSelectedComponent: designStore.selectedComponent?.id,
          newSelectionStart: newSelection
        })
      }
      
      // 如果当前有单选组件且多选列表为空，先将单选组件加入多选列表
      if (designStore.selectedComponent && 
          designStore.selectedComponents.length === 0) {
        newSelection.push(designStore.selectedComponent.id)
        
        if (process.env.NODE_ENV === 'development') {
          console.log('将单选组件加入多选:', {
            singleSelectedId: designStore.selectedComponent.id,
            newSelection
          })
        }
      }
      
      if (newSelection.includes(componentId)) {
        // 如果组件已在多选中，移除它
        newSelection = newSelection.filter(id => id !== componentId)
        
        if (process.env.NODE_ENV === 'development') {
          console.log('Ctrl+点击：从多选中移除组件', { componentId, newSelection })
        }
        
        if (newSelection.length === 0) {
          // 如果没有选中的组件了，清除所有选择
          designStore.clearMultiSelection()
          designStore.selectComponent(null)
        } else if (newSelection.length === 1) {
          // 如果只剩一个组件，切换回单选模式
          const remainingComponent = designStore.components.find(c => c.id === newSelection[0])
          if (remainingComponent) {
            designStore.selectComponent(remainingComponent)
          }
        } else {
          // 更新多选
          designStore.setMultiSelection(newSelection)
        }
      } else {
        // 如果组件不在多选中，添加它
        newSelection.push(componentId)
        designStore.setMultiSelection(newSelection)
        
        if (process.env.NODE_ENV === 'development') {
          console.log('Ctrl+点击：添加组件到多选', { componentId, newSelection })
        }
      }
    } else {
      // 普通点击：单选模式
      designStore.selectComponent(component)
      
      if (process.env.NODE_ENV === 'development') {
        console.log('普通点击：单选组件', { componentId: component.id })
      }
    }
  }

  // 点击画布
  const handleCanvasClick = (event: MouseEvent) => {
    // 如果点击的是画布本身，取消选择
    if (event.target === event.currentTarget) {
      // 检查是否有多选状态，如果有则清除多选，否则清除单选
      if (designStore.selectedComponents.length > 0) {
        designStore.clearMultiSelection()
      } else {
        designStore.selectComponent(null)
      }
    }
  }

  return {
    isDragging,
    isResizing,
    selectedComponent,
    startDragComponent,
    startResize,
    selectComponent,
    handleCanvasClick
  }
}