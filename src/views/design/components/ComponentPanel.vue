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
            <div class="component-icon">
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
import {
  FontSizeOutlined,
  PictureOutlined,
  BarcodeOutlined,
  QrcodeOutlined,
  TableOutlined,
  LineOutlined,
  BorderOutlined,
  RadiusSettingOutlined
} from '@ant-design/icons-vue'

const designStore = useDesignStore()
const { startDrag, endDrag } = useDragDrop()
const activeKeys = ref(['basic', 'advanced'])

// 基础组件
const basicComponents = [
  { type: 'text', name: '文本', icon: FontSizeOutlined },
  { type: 'image', name: '图片', icon: PictureOutlined },
  { type: 'line', name: '线条', icon: LineOutlined },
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
  const defaultSize = getDefaultSize(componentType.type)
  const newComponent = {
    id: `${componentType.type}_${Date.now()}`,
    type: componentType.type,
    name: componentType.name,
    x: 50,
    y: 50,
    width: defaultSize.width,
    height: defaultSize.height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    zIndex: designStore.components.length + 1,
    // 根据组件类型设置默认属性
    ...getDefaultProps(componentType.type)
  }
  
  designStore.addComponent(newComponent)
  designStore.selectComponent(newComponent)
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
</script>

<style lang="less" scoped>
.component-panel {
  height: 100%;
  
  .component-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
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
    }
    
    .component-name {
      font-size: 12px;
      color: @text-color;
      text-align: center;
    }
  }
}
</style>