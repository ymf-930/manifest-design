import { ref, computed } from 'vue'
import { useDesignStore } from '@/stores'

export interface SnapPoint {
  value: number
  type: 'grid' | 'component' | 'canvas'
  source?: string // 组件ID或描述
}

export interface GuideLines {
  vertical: number[]
  horizontal: number[]
}

export function useSnapGuides() {
  const designStore = useDesignStore()
  
  // 参考线状态
  const activeGuides = ref<GuideLines>({
    vertical: [],
    horizontal: []
  })
  
  // 吸附配置
  const snapConfig = ref({
    enabled: true,
    gridSnap: true,
    componentSnap: true,
    snapDistance: 2, // 吸附距离（毫米）
    gridSize: 1 // 网格大小（毫米）
  })
  
  // 计算网格吸附点
  const getGridSnapPoints = (axis: 'x' | 'y'): SnapPoint[] => {
    if (!snapConfig.value.gridSnap) return []
    
    const canvasSize = axis === 'x' ? designStore.canvasConfig.width : designStore.canvasConfig.height
    const gridSize = snapConfig.value.gridSize
    const points: SnapPoint[] = []
    
    for (let i = 0; i <= canvasSize; i += gridSize) {
      points.push({
        value: i,
        type: 'grid',
        source: `grid-${i}`
      })
    }
    
    return points
  }
  
  // 计算组件吸附点
  const getComponentSnapPoints = (excludeId?: string): { x: SnapPoint[], y: SnapPoint[] } => {
    if (!snapConfig.value.componentSnap) return { x: [], y: [] }
    
    const xPoints: SnapPoint[] = []
    const yPoints: SnapPoint[] = []
    
    designStore.components.forEach(component => {
      if (component.id === excludeId || !component.visible) return
      
      // X轴吸附点：左边缘、中心、右边缘
      xPoints.push(
        { value: component.x, type: 'component', source: `${component.id}-left` },
        { value: component.x + component.width / 2, type: 'component', source: `${component.id}-center-x` },
        { value: component.x + component.width, type: 'component', source: `${component.id}-right` }
      )
      
      // Y轴吸附点：上边缘、中心、下边缘
      yPoints.push(
        { value: component.y, type: 'component', source: `${component.id}-top` },
        { value: component.y + component.height / 2, type: 'component', source: `${component.id}-center-y` },
        { value: component.y + component.height, type: 'component', source: `${component.id}-bottom` }
      )
    })
    
    return { x: xPoints, y: yPoints }
  }
  
  // 计算画布边缘吸附点
  const getCanvasSnapPoints = (): { x: SnapPoint[], y: SnapPoint[] } => {
    return {
      x: [
        { value: 0, type: 'canvas', source: 'canvas-left' },
        { value: designStore.canvasConfig.width / 2, type: 'canvas', source: 'canvas-center-x' },
        { value: designStore.canvasConfig.width, type: 'canvas', source: 'canvas-right' }
      ],
      y: [
        { value: 0, type: 'canvas', source: 'canvas-top' },
        { value: designStore.canvasConfig.height / 2, type: 'canvas', source: 'canvas-center-y' },
        { value: designStore.canvasConfig.height, type: 'canvas', source: 'canvas-bottom' }
      ]
    }
  }
  
  // 查找最近的吸附点
  const findNearestSnapPoint = (value: number, snapPoints: SnapPoint[]): SnapPoint | null => {
    let nearest: SnapPoint | null = null
    let minDistance = snapConfig.value.snapDistance
    
    snapPoints.forEach(point => {
      const distance = Math.abs(value - point.value)
      if (distance < minDistance) {
        minDistance = distance
        nearest = point
      }
    })
    
    return nearest
  }
  
  // 计算组件的吸附位置
  const snapComponent = (
    componentId: string,
    x: number,
    y: number,
    width: number,
    height: number
  ): { x: number, y: number, guides: GuideLines } => {
    if (!snapConfig.value.enabled) {
      return { x, y, guides: { vertical: [], horizontal: [] } }
    }
    
    // 获取所有吸附点
    const gridPointsX = getGridSnapPoints('x')
    const gridPointsY = getGridSnapPoints('y')
    const componentPoints = getComponentSnapPoints(componentId)
    const canvasPoints = getCanvasSnapPoints()
    
    // 合并所有吸附点
    const allXPoints = [...gridPointsX, ...componentPoints.x, ...canvasPoints.x]
    const allYPoints = [...gridPointsY, ...componentPoints.y, ...canvasPoints.y]
    
    // 组件的关键点（左边缘、中心、右边缘）
    const componentXPoints = [x, x + width / 2, x + width]
    const componentYPoints = [y, y + height / 2, y + height]
    
    let snappedX = x
    let snappedY = y
    const guides: GuideLines = { vertical: [], horizontal: [] }
    
    // X轴吸附
    for (const compX of componentXPoints) {
      const snapPoint = findNearestSnapPoint(compX, allXPoints)
      if (snapPoint) {
        const offset = compX - x // 组件关键点相对于左上角的偏移
        snappedX = snapPoint.value - offset
        guides.vertical.push(snapPoint.value)
        break // 只吸附到第一个找到的点
      }
    }
    
    // Y轴吸附
    for (const compY of componentYPoints) {
      const snapPoint = findNearestSnapPoint(compY, allYPoints)
      if (snapPoint) {
        const offset = compY - y // 组件关键点相对于左上角的偏移
        snappedY = snapPoint.value - offset
        guides.horizontal.push(snapPoint.value)
        break // 只吸附到第一个找到的点
      }
    }
    
    return { x: snappedX, y: snappedY, guides }
  }
  
  // 显示参考线
  const showGuides = (guides: GuideLines) => {
    activeGuides.value = {
      vertical: [...guides.vertical],
      horizontal: [...guides.horizontal]
    }
  }
  
  // 隐藏参考线
  const hideGuides = () => {
    activeGuides.value = { vertical: [], horizontal: [] }
  }
  
  // 切换吸附功能
  const toggleSnap = () => {
    snapConfig.value.enabled = !snapConfig.value.enabled
  }
  
  // 切换网格吸附
  const toggleGridSnap = () => {
    snapConfig.value.gridSnap = !snapConfig.value.gridSnap
  }
  
  // 切换组件吸附
  const toggleComponentSnap = () => {
    snapConfig.value.componentSnap = !snapConfig.value.componentSnap
  }
  
  // 设置吸附距离
  const setSnapDistance = (distance: number) => {
    snapConfig.value.snapDistance = Math.max(0.5, Math.min(10, distance))
  }
  
  // 设置网格大小
  const setGridSize = (size: number) => {
    snapConfig.value.gridSize = Math.max(0.5, Math.min(10, size))
  }
  
  // 计算参考线样式
  const guideLineStyles = computed(() => {
    const styles: Array<{ type: 'vertical' | 'horizontal', position: string }> = []
    
    activeGuides.value.vertical.forEach(x => {
      styles.push({
        type: 'vertical',
        position: `${x}mm`
      })
    })
    
    activeGuides.value.horizontal.forEach(y => {
      styles.push({
        type: 'horizontal',
        position: `${y}mm`
      })
    })
    
    return styles
  })
  
  return {
    // 状态
    activeGuides,
    snapConfig,
    guideLineStyles,
    
    // 方法
    snapComponent,
    showGuides,
    hideGuides,
    toggleSnap,
    toggleGridSnap,
    toggleComponentSnap,
    setSnapDistance,
    setGridSize,
    
    // 工具方法
    getGridSnapPoints,
    getComponentSnapPoints,
    getCanvasSnapPoints,
    findNearestSnapPoint
  }
}