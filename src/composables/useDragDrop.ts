import { ref } from 'vue'
import { useDesignStore } from '@/stores'

export function useDragDrop() {
  const designStore = useDesignStore()
  const isDragging = ref(false)
  const dragData = ref<any>(null)

  // 开始拖拽
  const startDrag = (componentType: any, event: DragEvent) => {
    console.log('Starting drag:', componentType.type)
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
    let componentType: any = null
    
    if (event.dataTransfer) {
      try {
        const dataText = event.dataTransfer.getData('text/plain')
        if (dataText) {
          componentType = JSON.parse(dataText)
          console.log('Drop event triggered, data from dataTransfer:', componentType)
        }
      } catch (e) {
        console.warn('Failed to parse dataTransfer data:', e)
      }
    }
    
    // 如果 dataTransfer 没有数据，尝试使用 dragData ref
    if (!componentType && dragData.value) {
      componentType = dragData.value
      console.log('Drop event triggered, data from dragData ref:', componentType)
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

    console.log('Raw drop position:', { rawX, rawY })

    // 获取默认尺寸
    const defaultSize = getDefaultSize(componentType.type)
    
    // 智能调整位置，确保组件在画布内
    const position = adjustPositionToCanvas(
      { x: rawX, y: rawY }, 
      defaultSize, 
      canvasConfig
    )
    
    // 创建新组件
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
      ...getDefaultProps(componentType.type)
    }

    console.log('Creating new component:', newComponent)

    designStore.addComponent(newComponent)
    designStore.selectComponent(newComponent)
    endDrag()
  }

  // 调整位置确保组件在画布内
  const adjustPositionToCanvas = (
    position: { x: number; y: number },
    componentSize: { width: number; height: number },
    canvasConfig: any
  ) => {
    const canvasWidth = canvasConfig.width
    const canvasHeight = canvasConfig.height
    
    // 确保组件完全在画布内，留1mm边距
    const margin = 1
    let x = Math.max(margin, position.x)
    let y = Math.max(margin, position.y)
    
    // 如果组件尺寸超过画布，调整尺寸
    const maxWidth = canvasWidth - 2 * margin
    const maxHeight = canvasHeight - 2 * margin
    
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

  // 获取组件默认属性
  const getDefaultProps = (type: string) => {
    const defaults: Record<string, any> = {
      text: {
        content: '标签文本',
        fontSize: 3,
        fontFamily: 'Microsoft YaHei, Arial',
        fontWeight: 'normal',
        color: '#000000',
        textAlign: 'left'
      },
      input: {
        content: '',
        placeholder: '请输入内容',
        showLabel: true,
        label: '标签',
        labelPosition: 'left',
        fontSize: 1.8,
        fontFamily: 'Microsoft YaHei, Arial',
        color: '#000000',
        backgroundColor: 'transparent',
        borderWidth: 0.2,
        borderColor: '#000000',
        borderRadius: 0,
        padding: 0.1,
        textAlign: 'left',
        labelFontSize: 1.8,
        labelFontFamily: 'Microsoft YaHei, Arial',
        labelColor: '#000000',
        labelMargin: 0.3,
        labelWidth: 8,
        showUnderline: true
      },
      image: {
        src: '',
        fit: 'contain'
      },
      barcode: {
        content: '${barcode}',
        format: 'CODE128',
        displayValue: true
      },
      qrcode: {
        content: '${productName}',
        errorCorrectionLevel: 'M'
      },
      table: {
        rows: 3,
        cols: 3,
        borderWidth: 0.5,
        borderColor: '#000000',
        fontSize: 0, // 0 表示自动计算
        fontFamily: 'Microsoft YaHei, Arial',
        textColor: '#000000',
        tableData: generateTableData(3, 3)
      },
      'horizontal-line': {
        strokeWidth: 0.5,
        strokeColor: '#000000',
        strokeStyle: 'solid'
      },
      'vertical-line': {
        strokeWidth: 0.5,
        strokeColor: '#000000',
        strokeStyle: 'solid'
      },
      rectangle: {
        fill: 'transparent',
        stroke: '#000000',
        strokeWidth: 0.5
      },
      circle: {
        fill: 'transparent',
        stroke: '#000000',
        strokeWidth: 0.5
      }
    }
    
    return defaults[type] || {}
  }

  // 获取组件默认尺寸（单位：mm）- 针对小标签优化
  const getDefaultSize = (type: string) => {
    const canvasConfig = designStore.canvasConfig
    const canvasWidth = canvasConfig.width
    const canvasHeight = canvasConfig.height
    
    // 表格尺寸动态计算：根据画布大小智能调整
    const getTableSize = () => {
      // 预留边距（mm）- 小画布用更小的边距
      const margin = canvasWidth < 60 ? 2 : 4
      
      // 计算可用空间
      const availableWidth = canvasWidth - margin * 2
      const availableHeight = canvasHeight - margin * 2
      
      // 根据画布大小调整占比
      // 小画布（<60mm）：占比更小，避免表格过大
      // 中等画布（60-100mm）：适中占比
      // 大画布（>100mm）：较大占比
      let widthRatio = 0.5   // 默认宽度占50%
      let heightRatio = 0.4  // 默认高度占40%
      
      if (canvasWidth < 60) {
        // 小画布：更保守的尺寸
        widthRatio = 0.45
        heightRatio = 0.35
      } else if (canvasWidth > 100) {
        // 大画布：可以更大一些
        widthRatio = 0.6
        heightRatio = 0.45
      }
      
      // 计算表格尺寸
      let tableWidth = availableWidth * widthRatio
      let tableHeight = availableHeight * heightRatio
      
      // 设置最小和最大尺寸限制
      const minWidth = 15   // 降低最小宽度
      const minHeight = 10  // 降低最小高度
      const maxWidth = 120  // 降低最大宽度
      const maxHeight = 80  // 降低最大高度
      
      tableWidth = Math.max(minWidth, Math.min(maxWidth, tableWidth))
      tableHeight = Math.max(minHeight, Math.min(maxHeight, tableHeight))
      
      return { width: tableWidth, height: tableHeight }
    }
    
    // 基础尺寸（适合小标签，进一步缩小）
    const baseSizes: Record<string, { width: number; height: number }> = {
      text: { width: Math.min(20, canvasWidth * 0.4), height: 3.5 },      // 文本：适合小字体的高度
      input: { width: Math.min(25, canvasWidth * 0.5), height: 3 },       // 输入框：3mm高度
      image: { width: Math.min(12, canvasWidth * 0.25), height: Math.min(9, canvasHeight * 0.25) },      // 图片：更小尺寸
      barcode: { width: Math.min(18, canvasWidth * 0.35), height: 6 },    // 条形码：更紧凑
      qrcode: { width: Math.min(8, canvasWidth * 0.2), height: Math.min(8, canvasHeight * 0.2) },     // 二维码：更小
      table: getTableSize(),      // 表格：根据画布尺寸动态计算
      'horizontal-line': { width: Math.min(15, canvasWidth * 0.3), height: 0.3 },  // 横线：更细更短
      'vertical-line': { width: 0.3, height: Math.min(15, canvasHeight * 0.3) },  // 竖线：更细更短
      rectangle: { width: Math.min(15, canvasWidth * 0.3), height: Math.min(8, canvasHeight * 0.25) },  // 矩形：更小
      circle: { width: Math.min(6, canvasWidth * 0.15), height: Math.min(6, canvasHeight * 0.15) }      // 圆形：更小
    }
    
    return baseSizes[type] || { width: Math.min(20, canvasWidth * 0.4), height: Math.min(10, canvasHeight * 0.3) }
  }

  // 生成表格数据
  const generateTableData = (rows: number, cols: number) => {
    const data = []
    for (let i = 0; i < rows; i++) {
      const row: Record<string, string> = {}
      for (let j = 0; j < cols; j++) {
        row[`col${j}`] = `单元格${i}-${j}`
      }
      data.push(row)
    }
    return data
  }

  return {
    isDragging,
    dragData,
    startDrag,
    endDrag,
    handleDrop
  }
}