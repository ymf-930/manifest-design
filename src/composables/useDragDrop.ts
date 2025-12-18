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
    dragData.value = null
  }

  // 处理放置
  const handleDrop = (event: DragEvent, canvasRect: DOMRect) => {
    event.preventDefault()
    
    console.log('Drop event triggered, dragData:', dragData.value)
    
    if (!dragData.value) {
      console.warn('No drag data available')
      return
    }

    // 计算相对于画布的位置
    const x = (event.clientX - canvasRect.left) * 0.264583 // px to mm
    const y = (event.clientY - canvasRect.top) * 0.264583

    console.log('Drop position:', { x, y })

    // 获取默认尺寸
    const defaultSize = getDefaultSize(dragData.value.type)
    
    // 创建新组件
    const newComponent = {
      id: `${dragData.value.type}_${Date.now()}`,
      type: dragData.value.type,
      name: dragData.value.name,
      x: Math.max(0, x),
      y: Math.max(0, y),
      width: defaultSize.width,
      height: defaultSize.height,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: designStore.components.length + 1,
      ...getDefaultProps(dragData.value.type)
    }

    console.log('Creating new component:', newComponent)

    designStore.addComponent(newComponent)
    designStore.selectComponent(newComponent)
    endDrag()
  }

  // 获取组件默认属性
  const getDefaultProps = (type: string) => {
    const defaults: Record<string, any> = {
      text: {
        content: '标签文本',
        fontSize: 12,
        fontFamily: 'Microsoft YaHei, Arial',
        fontWeight: 'normal',
        color: '#000000',
        textAlign: 'left'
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
        tableData: generateTableData(3, 3)
      },
      line: {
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

  // 获取组件默认尺寸（单位：mm）
  const getDefaultSize = (type: string) => {
    const sizes: Record<string, { width: number; height: number }> = {
      text: { width: 60, height: 8 },        // 文本：适合单行文字
      image: { width: 40, height: 30 },      // 图片：4:3 比例，适合商品图片
      barcode: { width: 40, height: 12 },    // 条形码：标准条码尺寸
      qrcode: { width: 20, height: 20 },     // 二维码：正方形，适合扫码
      table: { width: 90, height: 60 },      // 表格：3×3尺寸
      line: { width: 50, height: 5 },        // 线条：适中粗细，便于选择和编辑
      rectangle: { width: 40, height: 20 },  // 矩形：2:1 比例
      circle: { width: 20, height: 20 }      // 圆形：小圆点
    }
    
    return sizes[type] || { width: 40, height: 20 }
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