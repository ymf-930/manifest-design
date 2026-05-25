<template>
  <div class="component-panel">
    <a-collapse v-model:activeKey="activeKeys" ghost>
      <a-collapse-panel key="basic" header="基础组件">
        <div class="component-grid">
          <div 
            v-for="component in basicComponents" 
            :key="component.type"
            class="component-item"
            draggable="true"
            @dragstart="handleDragStart(component, $event)"
            @dragend="handleDragEnd"
            @click="addComponent(component)"
          >
            <div class="component-icon" :class="{ 'vertical-line-icon': component.type === 'vertical-line' }">
              <component :is="component.icon" />
            </div>
            <div class="component-name">{{ component.name }}</div>
          </div>
        </div>
      </a-collapse-panel>
      
      <a-collapse-panel key="advanced" header="高级组件">
        <div class="component-grid">
          <div 
            v-for="component in advancedComponents" 
            :key="component.type"
            class="component-item"
            draggable="true"
            @dragstart="handleDragStart(component, $event)"
            @dragend="handleDragEnd"
            @click="addComponent(component)"
          >
            <div class="component-icon">
              <component :is="component.icon" />
            </div>
            <div class="component-name">{{ component.name }}</div>
          </div>
        </div>
      </a-collapse-panel>
    </a-collapse>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useDesignStore } from '@/stores'
import { useDragDrop } from '@/composables/useDragDrop'
import { useCanvasStyleSystem } from '@/composables/useCanvasStyleSystem'
import {
  FontSizeOutlined,
  PictureOutlined,
  BarcodeOutlined,
  QrcodeOutlined,
  TableOutlined,
  LineOutlined,
  BorderOutlined,
  RadiusSettingOutlined,
  FormOutlined,
  CalendarOutlined,
  DollarOutlined
} from '@ant-design/icons-vue'

const designStore = useDesignStore()
const { startDrag, endDrag } = useDragDrop()
const { getComponentDefaultProps, getComponentDefaultSize } = useCanvasStyleSystem()
const activeKeys = ref(['basic', 'advanced'])

// 基础组件
const basicComponents = [
  { type: 'text', name: '文本', icon: FontSizeOutlined },
  { type: 'date', name: '日期', icon: CalendarOutlined },
  { type: 'price', name: '价格', icon: DollarOutlined },
  { type: 'input', name: '输入框', icon: FormOutlined },
  { type: 'image', name: '图片', icon: PictureOutlined },
  { type: 'horizontal-line', name: '横线', icon: LineOutlined },
  { type: 'vertical-line', name: '竖线', icon: LineOutlined },
  { type: 'rectangle', name: '矩形', icon: BorderOutlined },
  { type: 'circle', name: '圆形', icon: RadiusSettingOutlined }
]

// 高级组件
const advancedComponents = [
  { type: 'barcode', name: '条形码', icon: BarcodeOutlined },
  { type: 'qrcode', name: '二维码', icon: QrcodeOutlined },
  { type: 'table', name: '表格', icon: TableOutlined }
]

// 处理拖拽开始
const handleDragStart = (componentType: any, event: DragEvent) => {
  startDrag(componentType, event)
}

// 处理拖拽结束
const handleDragEnd = () => {
  endDrag()
}

// 添加组件到画布（点击方式）
const addComponent = (componentType: any) => {
  const defaultSize = getComponentDefaultSize(componentType.type)
  const canvasConfig = designStore.canvasConfig
  
  // 计算智能添加位置
  const position = calculateSmartPosition(defaultSize, canvasConfig)
  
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
    // 根据组件类型设置默认属性（使用动态样式系统）
    ...getComponentDefaultProps(componentType.type)
  }
  
  designStore.addComponent(newComponent)
  designStore.selectComponent(newComponent)
}

// 计算智能添加位置
const calculateSmartPosition = (componentSize: { width: number; height: number }, canvasConfig: any) => {
  const canvasWidth = canvasConfig.width
  const canvasHeight = canvasConfig.height
  const existingComponents = designStore.components
  
  // 如果组件尺寸超过画布，调整到画布内
  const adjustedWidth = Math.min(componentSize.width, canvasWidth - 2)
  const adjustedHeight = Math.min(componentSize.height, canvasHeight - 2)
  
  // 尝试在画布中心附近找到合适位置
  const centerX = Math.max(1, (canvasWidth - adjustedWidth) / 2)
  const centerY = Math.max(1, (canvasHeight - adjustedHeight) / 2)
  
  // 检查中心位置是否被占用
  let x = centerX
  let y = centerY
  let offset = 0
  
  // 如果中心位置被占用，尝试偏移位置
  while (offset < 20) { // 最多尝试20次
    const isOccupied = existingComponents.some(comp => {
      return (
        x < comp.x + comp.width &&
        x + adjustedWidth > comp.x &&
        y < comp.y + comp.height &&
        y + adjustedHeight > comp.y
      )
    })
    
    if (!isOccupied) {
      break
    }
    
    // 尝试不同的偏移位置
    offset += 2
    x = Math.max(1, Math.min(centerX + offset, canvasWidth - adjustedWidth - 1))
    y = Math.max(1, Math.min(centerY + offset, canvasHeight - adjustedHeight - 1))
  }
  
  return { x, y }
}


</script>

<style lang="less" scoped>
.component-panel {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  
  .component-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    padding-bottom: 16px; // 确保最后一行有足够的间距
  }
  
  .component-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 12px 8px;
    border: 1px solid @border-color-light;
    border-radius: @border-radius-base;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      border-color: @primary-color;
      background-color: @primary-color-light;
    }
    
    .component-icon {
      font-size: 24px;
      color: @text-color-secondary;
      margin-bottom: 4px;
      
      // 竖线图标：通过旋转横线图标得到
      &.vertical-line-icon {
        transform: rotate(90deg);
        display: inline-block;
      }
    }
    
    .component-name {
      font-size: 12px;
      color: @text-color;
      text-align: center;
    }
  }
}
</style>