import { ref } from 'vue'
import { useDesignStore } from '@/stores'
import { useCanvasStyleSystem } from '@/composables/useCanvasStyleSystem'
import type { CanvasConfig, ComponentType } from '@/types'

const debugLog = (...args: unknown[]) => {
  if (import.meta.env.DEV) {
    console.log(...args)
  }
}

interface DragComponentType {
  type: ComponentType
  name: string
}

const isDragComponentType = (value: unknown): value is DragComponentType => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.type === 'string' && typeof candidate.name === 'string'
}

export function useDragDrop() {
  const designStore = useDesignStore()
  const { getComponentDefaultProps, getComponentDefaultSize } = useCanvasStyleSystem()
  const isDragging = ref(false)
  const dragData = ref<DragComponentType | null>(null)

  // 开始拖拽
  const startDrag = (componentType: DragComponentType, event: DragEvent) => {
    debugLog('Starting drag:', componentType.type)
    isDragging.value = true
    dragData.value = componentType
    
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy'
      event.dataTransfer.setData('text/plain', JSON.stringify(componentType))
    }
  }

  // 拖拽结束
  const endDrag = () => {
    isDragging.value = false
    // 延迟清空 dragData，确保 drop 事件能够获取到数据
    // dragend 事件可能在 drop 之前触发，所以延迟清空
    setTimeout(() => {
      dragData.value = null
    }, 100)
  }

  // 处理放置
  const handleDrop = (event: DragEvent, canvasRect: DOMRect) => {
    event.preventDefault()
    
    // 优先从 dataTransfer 获取数据，如果失败则使用 dragData ref
    let componentType: DragComponentType | null = null
    
    if (event.dataTransfer) {
      try {
        const dataText = event.dataTransfer.getData('text/plain')
        if (dataText) {
          const parsedData: unknown = JSON.parse(dataText)
          if (isDragComponentType(parsedData)) {
            componentType = parsedData
            debugLog('Drop event triggered, data from dataTransfer:', componentType)
          }
        }
      } catch (e) {
        console.warn('Failed to parse dataTransfer data:', e)
      }
    }
    
    // 如果 dataTransfer 没有数据，尝试使用 dragData ref
    if (!componentType && dragData.value) {
      componentType = dragData.value
      debugLog('Drop event triggered, data from dragData ref:', componentType)
    }
    
    if (!componentType) {
      console.warn('No drag data available from both dataTransfer and dragData')
      return
    }

    // 获取画布配置
    const canvasConfig = designStore.canvasConfig
    
    // 计算相对于画布的位置
    // canvasRect 已经考虑了 transform scale，所以需要除以 zoom 来得到实际位置
    const zoom = canvasConfig.zoom || 1
    // 计算相对于 canvas 元素的位置（已经考虑了 transform）
    const relativeX = (event.clientX - canvasRect.left) / zoom
    const relativeY = (event.clientY - canvasRect.top) / zoom
    // 转换为 mm（1mm = 3.779527559px，所以 1px = 0.264583mm）
    const rawX = relativeX * 0.264583
    const rawY = relativeY * 0.264583

    debugLog('Raw drop position:', { rawX, rawY })

    // 获取默认尺寸（使用动态样式系统）
    const defaultSize = getComponentDefaultSize(componentType.type)
    
    // 智能调整位置，确保组件在画布内
    const position = adjustPositionToCanvas(
      { x: rawX, y: rawY }, 
      defaultSize, 
      canvasConfig
    )
    
    // 创建新组件（使用动态样式系统）
    const newComponent = {
      id: `${componentType.type}_${Date.now()}`,
      type: componentType.type,
      name: componentType.name,
      x: position.x,
      y: position.y,
      width: defaultSize.width,
      height: defaultSize.height,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: designStore.components.length + 1,
      ...getComponentDefaultProps(componentType.type)
    }

    debugLog('Creating new component:', newComponent)

    designStore.addComponent(newComponent)
    designStore.selectComponent(newComponent)
    endDrag()
  }

  // 调整位置确保组件在画布内
  const adjustPositionToCanvas = (
    position: { x: number; y: number },
    componentSize: { width: number; height: number },
    canvasConfig: CanvasConfig
  ) => {
    const canvasWidth = canvasConfig.width
    const canvasHeight = canvasConfig.height
    
    // 确保组件完全在画布内，留1mm边距
    const margin = 1
    let x = Math.max(margin, position.x)
    let y = Math.max(margin, position.y)
    
    // 确保右边和底边不超出画布
    x = Math.min(x, canvasWidth - componentSize.width - margin)
    y = Math.min(y, canvasHeight - componentSize.height - margin)
    
    // 如果调整后位置仍然无效（组件太大），放在左上角
    if (x < margin || y < margin) {
      x = margin
      y = margin
    }
    
    return { x, y }
  }



  return {
    isDragging,
    dragData,
    startDrag,
    endDrag,
    handleDrop
  }
}
