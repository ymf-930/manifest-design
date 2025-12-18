<template>
  <div class="canvas-wrapper-container">
    <div class="canvas-container" @wheel="handleWheel">
      <!-- 标尺系统 -->
      <CanvasRuler v-if="canvasConfig.showRuler" />

    
    <div class="canvas-wrapper" :style="canvasWrapperStyle">
      <div 
        class="canvas"
        :style="canvasStyle"
        @click="handleCanvasClick"
        @contextmenu="handleCanvasRightClick"
        @drop="handleCanvasDrop"
        @dragover.prevent
        @mousedown="handleCanvasMouseDown"
        @mousemove="handleCanvasMouseMove"
        @mouseup="handleCanvasMouseUp"
      >
        <!-- 网格背景 -->
        <div v-if="canvasConfig.showGrid" class="grid-background"></div>
        
        <!-- 组件渲染 -->
        <div
          v-for="component in visibleComponents"
          :key="component.id"
          :data-component-id="component.id"
          class="canvas-component"
          :class="{ 
            selected: selectedComponent?.id === component.id && !previewMode,
            locked: component.locked,
            preview: previewMode
          }"
          :style="getComponentStyle(component)"
          @click.stop="!previewMode && selectComponent(component)"
          @mousedown="!previewMode && startDragComponent($event, component)"
        >
          <!-- 组件内容 -->
          <div 
            class="component-content"
            @contextmenu.stop.prevent="!previewMode && handleComponentRightClick($event, component)"
          >
            <component 
              :is="getComponentRenderer(component.type)"
              :component="component"
            />
          </div>
          
          <!-- 选中状态的控制点 -->
          <div 
            v-if="selectedComponent?.id === component.id && !component.locked && !previewMode"
            class="selection-handles"
          >
            <div class="handle handle-nw" @mousedown.stop="startResize($event, 'nw')"></div>
            <div class="handle handle-ne" @mousedown.stop="startResize($event, 'ne')"></div>
            <div class="handle handle-sw" @mousedown.stop="startResize($event, 'sw')"></div>
            <div class="handle handle-se" @mousedown.stop="startResize($event, 'se')"></div>
            <div class="handle handle-n" @mousedown.stop="startResize($event, 'n')"></div>
            <div class="handle handle-s" @mousedown.stop="startResize($event, 's')"></div>
            <div class="handle handle-w" @mousedown.stop="startResize($event, 'w')"></div>
            <div class="handle handle-e" @mousedown.stop="startResize($event, 'e')"></div>
          </div>
        </div>
        
        <!-- 多选框 -->
        <div 
          v-if="isSelecting"
          class="selection-box"
          :style="selectionBoxStyle"
        ></div>
      </div>
    </div>

    <!-- 右键菜单 -->
    <div
      v-if="contextMenuVisible"
      class="context-menu-overlay"
      @click="hideContextMenu"
    >
      <div
        class="context-menu"
        :style="{
          left: contextMenuX + 'px',
          top: contextMenuY + 'px'
        }"
        @click.stop
      >
        <a-menu @click="handleMenuClick">
          <template v-for="item in getMenuItems()" :key="item.key">
            <a-menu-divider v-if="item.divider" />
            <a-menu-item
              v-else
              :key="item.key"
              :disabled="item.disabled"
              :class="{ 'menu-item-danger': item.danger }"
            >
              {{ item.label }}
            </a-menu-item>
          </template>
        </a-menu>
      </div>
    </div>
    </div>
    
    <!-- 底部状态栏 -->
    <div class="canvas-status-bar">
      <div class="canvas-size-info">
        {{ canvasConfig.width }} × {{ canvasConfig.height }} mm
      </div>
      <div class="zoom-control">
        <a-slider 
          v-model:value="zoomPercent"
          :min="10"
          :max="500"
          :step="5"
          :tooltip-open="false"
          style="width: 120px"
          @change="handleZoomSliderChange"
        />
        <span class="zoom-value">{{ Math.round(zoom * 100) }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDesignStore } from '@/stores'
import { useDragDrop } from '@/composables/useDragDrop'
import { useComponentInteraction } from '@/composables/useComponentInteraction'
import { useContextMenu } from '@/composables/useContextMenu'
import { useMultiSelect } from '@/composables/useMultiSelect'
import CanvasRuler from './CanvasRuler.vue'
import TextRenderer from './renderers/TextRenderer.vue'
import ImageRenderer from './renderers/ImageRenderer.vue'
import BarcodeRenderer from './renderers/BarcodeRenderer.vue'
import QrcodeRenderer from './renderers/QrcodeRenderer.vue'
import TableRenderer from './renderers/TableRenderer.vue'
import LineRenderer from './renderers/LineRenderer.vue'
import RectangleRenderer from './renderers/RectangleRenderer.vue'
import CircleRenderer from './renderers/CircleRenderer.vue'

const designStore = useDesignStore()
const { handleDrop } = useDragDrop()
const { 
  startDragComponent, 
  startResize, 
  selectComponent, 
  handleCanvasClick
} = useComponentInteraction()
const {
  visible: contextMenuVisible,
  x: contextMenuX,
  y: contextMenuY,
  showContextMenu,
  hideContextMenu,
  getMenuItems,
  handleMenuClick
} = useContextMenu()

const {
  isSelecting,
  selectionBoxStyle,
  startSelection,
  updateSelection,
  endSelection
} = useMultiSelect()

// 计算属性
const canvasConfig = computed(() => designStore.canvasConfig)
const components = computed(() => designStore.components)
const selectedComponent = computed(() => designStore.selectedComponent)
const previewMode = computed(() => designStore.previewMode)
const visibleComponents = computed(() => 
  components.value.filter(c => c.visible)
)
const zoom = computed(() => canvasConfig.value.zoom || 1)

// 缩放百分比（用于滑块）
const zoomPercent = ref(100)

// 监听zoom变化，更新滑块
watch(zoom, (newZoom) => {
  zoomPercent.value = Math.round(newZoom * 100)
})

// 处理滑块缩放
const handleZoomSliderChange = (value: number) => {
  const newZoom = value / 100
  designStore.updateCanvasConfig({ zoom: newZoom })
}

// 画布样式
const canvasWrapperStyle = computed(() => {
  const offset = canvasConfig.value.showRuler ? '20px' : '0px'
  return {
    transform: `scale(${canvasConfig.value.zoom})`,
    transformOrigin: 'top left',
    top: offset,
    left: offset
  }
})

const canvasStyle = computed(() => ({
  width: `${canvasConfig.value.width}mm`,
  height: `${canvasConfig.value.height}mm`,
  backgroundColor: '#ffffff',
  position: 'relative',
  border: '1px solid #ddd',
  boxShadow: '0 0 10px rgba(0,0,0,0.1)'
}))

// 组件渲染器映射
const rendererMap: Record<string, any> = {
  text: TextRenderer,
  image: ImageRenderer,
  barcode: BarcodeRenderer,
  qrcode: QrcodeRenderer,
  table: TableRenderer,
  line: LineRenderer,
  rectangle: RectangleRenderer,
  circle: CircleRenderer
}

// 获取组件渲染器
const getComponentRenderer = (type: string) => {
  return rendererMap[type] || TextRenderer
}

// 获取组件样式
const getComponentStyle = (component: any) => ({
  position: 'absolute',
  left: `${component.x}mm`,
  top: `${component.y}mm`,
  width: `${component.width}mm`,
  height: `${component.height}mm`,
  transform: `rotate(${component.rotation}deg)`,
  opacity: component.opacity,
  zIndex: component.zIndex || 1,
  cursor: component.locked ? 'not-allowed' : 'move'
})

// 处理画布拖拽放置
const handleCanvasDrop = (event: DragEvent) => {
  const canvasElement = event.currentTarget as HTMLElement
  const canvasRect = canvasElement.getBoundingClientRect()
  handleDrop(event, canvasRect)
}

// 处理画布右键菜单
const handleCanvasContextMenu = (event: MouseEvent) => {
  console.log('画布右键菜单事件触发')
  event.preventDefault()
  event.stopPropagation()
  showContextMenu(event)
}



// 简化的右键菜单处理
const handleCanvasRightClick = (event: MouseEvent) => {
  console.log('画布右键事件:', event.target)
  
  // 查找最近的组件元素
  const componentElement = (event.target as Element).closest('.canvas-component')
  
  if (componentElement) {
    // 获取组件 ID
    const componentId = componentElement.getAttribute('data-component-id')
    const component = components.value.find(c => c.id === componentId)
    
    if (component) {
      console.log('找到组件:', component.name)
      event.preventDefault()
      event.stopPropagation()
      
      selectComponent(component)
      showContextMenu(event, component)
      return
    }
  }
  
  // 如果没有找到组件，显示画布菜单
  handleCanvasContextMenu(event)
}

// 处理组件右键点击
const handleComponentRightClick = (event: MouseEvent, component: any) => {
  console.log('组件右键点击:', component.name)
  event.preventDefault()
  event.stopPropagation()
  
  selectComponent(component)
  showContextMenu(event, component)
}

// 处理画布鼠标按下（用于多选）
const handleCanvasMouseDown = (event: MouseEvent) => {
  const canvasElement = event.currentTarget as HTMLElement
  const canvasRect = canvasElement.getBoundingClientRect()
  
  // 检查是否点击在组件上
  const target = event.target as Element
  if (target.closest('.canvas-component')) {
    return // 如果点击在组件上，不启动框选
  }
  
  if (startSelection(event, canvasRect)) {
    // 阻止默认行为
    event.preventDefault()
  }
}

// 处理画布鼠标移动
const handleCanvasMouseMove = (event: MouseEvent) => {
  if (isSelecting.value) {
    const canvasElement = event.currentTarget as HTMLElement
    const canvasRect = canvasElement.getBoundingClientRect()
    updateSelection(event, canvasRect)
  }
}

// 处理画布鼠标抬起
const handleCanvasMouseUp = () => {
  if (isSelecting.value) {
    endSelection()
  }
}

// 处理滚轮缩放
const handleWheel = (event: WheelEvent) => {
  // 检查是否按住 Ctrl 键（Mac 上是 Command 键）
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault()
    
    const delta = event.deltaY
    const currentZoom = canvasConfig.value.zoom || 1
    
    // 计算新的缩放比例
    let newZoom = currentZoom
    if (delta < 0) {
      // 向上滚动，放大
      newZoom = Math.min(currentZoom * 1.1, 5) // 最大5倍
    } else {
      // 向下滚动，缩小
      newZoom = Math.max(currentZoom * 0.9, 0.1) // 最小0.1倍
    }
    
    // 四舍五入到两位小数
    newZoom = Math.round(newZoom * 100) / 100
    
    // 更新缩放比例
    designStore.updateCanvasConfig({ zoom: newZoom })
  }
}
</script>

<style lang="less" scoped>
.canvas-wrapper-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.canvas-container {
  flex: 1;
  position: relative;
  overflow: auto;
  background: #fafafa;
}

.canvas-wrapper {
  position: absolute;
  transition: transform 0.2s ease;
}

.canvas {
  background: #ffffff;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
  position: relative;
  
  .grid-background {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image: 
      linear-gradient(to right, #f0f0f0 1px, transparent 1px),
      linear-gradient(to bottom, #f0f0f0 1px, transparent 1px);
    background-size: 2mm 2mm;
    pointer-events: none;
  }
}

// 底部状态栏
.canvas-status-bar {
  height: 36px;
  background: #ffffff;
  border-top: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  flex-shrink: 0;
  
  .canvas-size-info {
    font-size: 12px;
    font-family: 'Courier New', monospace;
    color: #666;
  }
  
  .zoom-control {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .zoom-value {
      font-size: 12px;
      font-family: 'Courier New', monospace;
      color: #666;
      min-width: 40px;
      text-align: right;
    }
    
    :deep(.ant-slider) {
      margin: 0;
      
      .ant-slider-rail {
        background-color: #e8e8e8;
      }
      
      .ant-slider-track {
        background-color: @primary-color;
      }
      
      .ant-slider-handle {
        border-color: @primary-color;
        
        &:hover, &:focus {
          border-color: @primary-color;
          box-shadow: 0 0 0 5px rgba(24, 144, 255, 0.2);
        }
      }
    }
  }
}

.canvas-component {
  position: relative;
  
  &.selected {
    outline: 2px solid @primary-color;
    outline-offset: -1px;
  }
  
  &.locked {
    opacity: 0.7;
  }
  
  &.preview {
    cursor: default !important;
    
    &:hover {
      outline: none;
    }
  }
  
  .component-content {
    width: 100%;
    height: 100%;
    position: relative;
    z-index: 1;
  }
  

  
  .selection-handles {
    position: absolute;
    top: -3px;
    left: -3px;
    right: -3px;
    bottom: -3px;
    pointer-events: none;
    z-index: 3;
    
    .handle {
      position: absolute;
      width: 6px;
      height: 6px;
      background: @primary-color;
      border: 1px solid white;
      border-radius: 50%;
      pointer-events: all;
      cursor: pointer;
      
      &.handle-nw { top: 0; left: 0; cursor: nw-resize; }
      &.handle-ne { top: 0; right: 0; cursor: ne-resize; }
      &.handle-sw { bottom: 0; left: 0; cursor: sw-resize; }
      &.handle-se { bottom: 0; right: 0; cursor: se-resize; }
      &.handle-n { top: 0; left: 50%; transform: translateX(-50%); cursor: n-resize; }
      &.handle-s { bottom: 0; left: 50%; transform: translateX(-50%); cursor: s-resize; }
      &.handle-w { top: 50%; left: 0; transform: translateY(-50%); cursor: w-resize; }
      &.handle-e { top: 50%; right: 0; transform: translateY(-50%); cursor: e-resize; }
    }
  }
}

.selection-box {
  position: absolute;
  border: 1px dashed @primary-color;
  background-color: rgba(24, 144, 255, 0.1);
  pointer-events: none;
  z-index: 1000;
}

.context-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: transparent;
}

.context-menu {
  position: absolute;
  z-index: 10000;
  background: white;
  border-radius: 6px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  border: 1px solid @border-color;
  min-width: 160px;
  
  :deep(.ant-menu) {
    border: none;
    box-shadow: none;
    background: transparent;
  }
  
  :deep(.menu-item-danger) {
    color: #ff4d4f;
    
    &:hover {
      background-color: #fff2f0;
      color: #ff4d4f;
    }
  }
}
</style>