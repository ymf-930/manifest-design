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
          :data-component-type="component.type"
          class="canvas-component"
          :class="{ 
            selected: selectedComponent?.id === component.id && !previewMode,
            locked: component.locked,
            preview: previewMode
          }"
          :style="getComponentStyle(component)"
          @click.stop="!previewMode && selectComponent(component)"
          @mousedown="!previewMode && startDragComponent($event, component)"
          @contextmenu.stop.prevent="!previewMode && handleComponentRightClick($event, component)"
        >
          <!-- 组件内容 -->
          <div 
            class="component-content"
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
            :class="{ 
              'line-handles': component.type === 'horizontal-line' || component.type === 'vertical-line',
              'table-handles': component.type === 'table'
            }"
            @contextmenu.stop.prevent="!previewMode && handleComponentRightClick($event, component)"
          >
            <!-- 横线组件：左右两端的控制点 -->
            <template v-if="component.type === 'horizontal-line'">
              <div 
                class="handle handle-line-start" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'w')"
              ></div>
              <div 
                class="handle handle-line-end" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'e')"
              ></div>
            </template>
            
            <!-- 竖线组件：上下两端的控制点 -->
            <template v-if="component.type === 'vertical-line'">
              <div 
                class="handle handle-line-top" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'n')"
              ></div>
              <div 
                class="handle handle-line-bottom" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 's')"
              ></div>
            </template>
            
            <!-- 其他组件显示完整的8个控制点 -->
            <template v-else>
              <div 
                class="handle handle-nw" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'nw')"
              ></div>
              <div 
                class="handle handle-ne" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'ne')"
              ></div>
              <div 
                class="handle handle-sw" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'sw')"
              ></div>
              <div 
                class="handle handle-se" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'se')"
              ></div>
              <div 
                class="handle handle-n" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'n')"
              ></div>
              <div 
                class="handle handle-s" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 's')"
              ></div>
              <div 
                class="handle handle-w" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'w')"
              ></div>
              <div 
                class="handle handle-e" 
                :style="{ width: `${handleSize}px`, height: `${handleSize}px` }"
                @mousedown.stop="startResize($event, 'e')"
              ></div>
            </template>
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
        <a-menu @click="(info: any) => handleMenuClick({ key: String(info.key) })">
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
import InputRenderer from './renderers/InputRenderer.vue'
import ImageRenderer from './renderers/ImageRenderer.vue'
import BarcodeRenderer from './renderers/BarcodeRenderer.vue'
import QrcodeRenderer from './renderers/QrcodeRenderer.vue'
import TableRenderer from './renderers/TableRenderer.vue'
import HorizontalLineRenderer from './renderers/HorizontalLineRenderer.vue'
import VerticalLineRenderer from './renderers/VerticalLineRenderer.vue'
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

// 计算选中框的动态粗细
const selectionBorderWidth = computed(() => {
  const { width, height } = canvasConfig.value
  const area = width * height
  const currentZoom = zoom.value
  
  // 根据画布面积计算基础粗细
  let baseBorderWidth = 1 // 默认1px
  if (area <= 1500) baseBorderWidth = 0.5      // 超小画布用细线
  else if (area <= 3000) baseBorderWidth = 0.8  // 小画布
  else if (area <= 6000) baseBorderWidth = 1    // 中等画布
  else if (area <= 12000) baseBorderWidth = 1.2 // 大画布
  else baseBorderWidth = 1.5                    // 超大画布用粗线
  
  // 根据缩放比例调整 - 缩放越大，选中框相对越细
  const scaledBorderWidth = baseBorderWidth / Math.sqrt(currentZoom)
  
  // 限制最小和最大粗细
  return Math.max(0.5, Math.min(2, scaledBorderWidth))
})

// 计算控制节点的动态尺寸
const handleSize = computed(() => {
  const baseSize = 6 // 基础尺寸 6px
  const currentZoom = zoom.value
  
  // 根据缩放比例调整控制节点大小
  // 缩放越大，控制节点相对越小；缩放越小，控制节点相对越大
  let dynamicSize = baseSize / Math.sqrt(currentZoom)
  
  // 限制最小和最大尺寸
  dynamicSize = Math.max(4, Math.min(12, dynamicSize))
  
  return dynamicSize
})

// 计算控制节点的偏移量
const handleOffset = computed(() => {
  return handleSize.value / 2 // 节点尺寸的一半，让节点边缘与组件边缘对齐
})

// 缩放百分比（用于滑块）
const zoomPercent = ref(100)

// 监听zoom变化，更新滑块
watch(zoom, (newZoom) => {
  zoomPercent.value = Math.round(newZoom * 100)
})

// 处理滑块缩放
const handleZoomSliderChange = (value: number | number[]) => {
  const numValue = Array.isArray(value) ? value[0] : value
  const newZoom = numValue / 100
  designStore.updateCanvasConfig({ zoom: newZoom })
}

// 画布样式
const canvasWrapperStyle = computed(() => {
  const offset = canvasConfig.value.showRuler ? '20px' : '0px'
  const zoom = canvasConfig.value.zoom || 1
  return {
    transform: `scale(${zoom})`,
    transformOrigin: 'top left',
    marginTop: offset,
    marginLeft: offset,
    '--canvas-zoom': zoom.toString(),
    '--selection-border-width': `${selectionBorderWidth.value}px`
  }
})

const canvasStyle = computed(() => ({
  width: `${canvasConfig.value.width}mm`,
  height: `${canvasConfig.value.height}mm`,
  backgroundColor: '#ffffff',
  position: 'relative' as const,
  boxShadow: '0 0 10px rgba(0,0,0,0.1)'
}))

// 组件渲染器映射
const rendererMap: Record<string, any> = {
  text: TextRenderer,
  input: InputRenderer,
  image: ImageRenderer,
  barcode: BarcodeRenderer,
  qrcode: QrcodeRenderer,
  table: TableRenderer,
  'horizontal-line': HorizontalLineRenderer,
  'vertical-line': VerticalLineRenderer,
  rectangle: RectangleRenderer,
  circle: CircleRenderer
}

// 获取组件渲染器
const getComponentRenderer = (type: string) => {
  return rendererMap[type] || TextRenderer
}

// 获取组件样式
const getComponentStyle = (component: any) => ({
  position: 'absolute' as const,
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
  // 检查是否点击在组件上
  const target = event.target as Element
  if (target.closest('.canvas-component')) {
    return // 如果点击在组件上，不启动框选
  }
  
  if (startSelection(event)) {
    // 阻止默认行为
    event.preventDefault()
  }
}

// 处理画布鼠标移动
const handleCanvasMouseMove = (event: MouseEvent) => {
  if (isSelecting.value) {
    updateSelection(event)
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
  width: 100%;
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
  position: relative;
  transition: transform 0.2s ease;
  display: inline-block;
  margin: 40px;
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
      /* 大网格 - 深色粗线 */
      linear-gradient(to right, #e8e8e8 0.25px, transparent 0.25px),
      linear-gradient(to bottom, #e8e8e8 0.25px, transparent 0.25px),
      /* 小网格 - 浅色细线 */
      linear-gradient(to right, #f5f5f5 0.1px, transparent 0.1px),
      linear-gradient(to bottom, #f5f5f5 0.1px, transparent 0.1px);
    background-size: 
      /* 大网格尺寸 - 每5个小网格一个大网格 */
      calc(15mm / var(--canvas-zoom, 1)) calc(15mm / var(--canvas-zoom, 1)),
      calc(15mm / var(--canvas-zoom, 1)) calc(15mm / var(--canvas-zoom, 1)),
      /* 小网格尺寸 */
      calc(3mm / var(--canvas-zoom, 1)) calc(3mm / var(--canvas-zoom, 1)),
      calc(3mm / var(--canvas-zoom, 1)) calc(3mm / var(--canvas-zoom, 1));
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
    // 使用动态粗细的选中框
    box-shadow: 0 0 0 var(--selection-border-width, 1px) @primary-color;
    
    // 线条组件不显示选中框
    &[data-component-type="horizontal-line"],
    &[data-component-type="vertical-line"] {
      box-shadow: none;
    }
    
    // 表格组件使用标准选中框
    &[data-component-type="table"] {
      // 表格现在严格按容器尺寸渲染，使用动态粗细选中框
      box-shadow: 0 0 0 var(--selection-border-width, 1px) @primary-color;
    }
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
    z-index: 2; // 确保内容在选择框背景之上
  }
  

  
  .selection-handles {
    position: absolute;
    top: -0.5px;
    left: -0.5px;
    right: -0.5px;
    bottom: -0.5px;
    pointer-events: none;
    z-index: 3;
    
    // 线条组件的特殊样式 - 保持与线段对齐
    &.line-handles {
      // 保持默认定位
      top: -0.5px;
      left: -0.5px;
      right: -0.5px;
      bottom: -0.5px;
    }
    
    // 表格组件的特殊样式 - 现在表格尺寸固定，使用标准边界
    &.table-handles {
      // 表格现在严格按容器尺寸渲染，使用标准边界即可
      top: -0.5px;
      left: -0.5px;
      right: -0.5px;
      bottom: -0.5px;
    }
    
    .handle {
      position: absolute;
      background: @primary-color;
      border: 1px solid white;
      border-radius: 50%;
      pointer-events: all;
      cursor: pointer;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      
      // 四个角的控制节点 - 中心与边框顶点重合
      &.handle-nw { 
        top: 0; 
        left: 0; 
        cursor: nw-resize;
        transform: translate(-50%, -50%);
      }
      &.handle-ne { 
        top: 0; 
        right: 0; 
        cursor: ne-resize;
        transform: translate(50%, -50%);
      }
      &.handle-sw { 
        bottom: 0; 
        left: 0; 
        cursor: sw-resize;
        transform: translate(-50%, 50%);
      }
      &.handle-se { 
        bottom: 0; 
        right: 0; 
        cursor: se-resize;
        transform: translate(50%, 50%);
      }
      
      // 边中点的控制节点 - 中心与边框中点重合
      &.handle-n { 
        top: 0; 
        left: 50%; 
        cursor: n-resize;
        transform: translate(-50%, -50%);
      }
      &.handle-s { 
        bottom: 0; 
        left: 50%; 
        cursor: s-resize;
        transform: translate(-50%, 50%);
      }
      &.handle-w { 
        top: 50%; 
        left: 0; 
        cursor: w-resize;
        transform: translate(-50%, -50%);
      }
      &.handle-e { 
        top: 50%; 
        right: 0; 
        cursor: e-resize;
        transform: translate(50%, -50%);
      }
      
      // 悬停效果
      &:hover {
        background: darken(@primary-color, 10%);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
      }
      
      // 表格组件的控制点需要特殊处理，确保完全框选表格边框
      .table-handles & {
        // 对于表格组件，控制点需要稍微向外偏移以包含边框
        &.handle-nw { 
          transform: translate(-50%, -50%);
        }
        &.handle-ne { 
          transform: translate(50%, -50%);
        }
        &.handle-sw { 
          transform: translate(-50%, 50%);
        }
        &.handle-se { 
          transform: translate(50%, 50%);
        }
        &.handle-n { 
          transform: translate(-50%, -50%);
        }
        &.handle-s { 
          transform: translate(-50%, 50%);
        }
        &.handle-w { 
          transform: translate(-50%, -50%);
        }
        &.handle-e { 
          transform: translate(50%, -50%);
        }
        
        // 表格控制点的悬停效果
        &:hover {
          &.handle-nw { transform: translate(-50%, -50%) scale(1.2); }
          &.handle-ne { transform: translate(50%, -50%) scale(1.2); }
          &.handle-sw { transform: translate(-50%, 50%) scale(1.2); }
          &.handle-se { transform: translate(50%, 50%) scale(1.2); }
          &.handle-n { transform: translate(-50%, -50%) scale(1.2); }
          &.handle-s { transform: translate(-50%, 50%) scale(1.2); }
          &.handle-w { transform: translate(-50%, -50%) scale(1.2); }
          &.handle-e { transform: translate(50%, -50%) scale(1.2); }
        }
      }
      
      // 为每个方向的节点设置正确的悬停变换
      &.handle-nw:hover { transform: translate(-50%, -50%) scale(1.2); }
      &.handle-ne:hover { transform: translate(50%, -50%) scale(1.2); }
      &.handle-sw:hover { transform: translate(-50%, 50%) scale(1.2); }
      &.handle-se:hover { transform: translate(50%, 50%) scale(1.2); }
      &.handle-n:hover { transform: translate(-50%, -50%) scale(1.2); }
      &.handle-s:hover { transform: translate(-50%, 50%) scale(1.2); }
      &.handle-w:hover { transform: translate(-50%, -50%) scale(1.2); }
      &.handle-e:hover { transform: translate(50%, -50%) scale(1.2); }
      
      // 线条专用控制节点 - 使用绝对定位对齐到线段中心
      &.handle-line-start {
        top: 50%;
        left: 0;
        cursor: w-resize;
        transform: translate(-50%, -50%);
        // 确保控制点与线段中心精确对齐
        margin: 0;
        padding: 0;
        
        &:hover { 
          transform: translate(-50%, -50%) scale(1.2); 
        }
      }
      
      &.handle-line-end {
        top: 50%;
        right: 0;
        cursor: e-resize;
        transform: translate(50%, -50%);
        // 确保控制点与线段中心精确对齐
        margin: 0;
        padding: 0;
        
        &:hover { 
          transform: translate(50%, -50%) scale(1.2); 
        }
      }
      
      // 竖线专用控制节点 - 上下两端
      &.handle-line-top {
        top: 0;
        left: 50%;
        cursor: n-resize;
        transform: translate(-50%, -50%);
        margin: 0;
        padding: 0;
        
        &:hover { 
          transform: translate(-50%, -50%) scale(1.2); 
        }
      }
      
      &.handle-line-bottom {
        bottom: 0;
        left: 50%;
        cursor: s-resize;
        transform: translate(-50%, 50%);
        margin: 0;
        padding: 0;
        
        &:hover { 
          transform: translate(-50%, 50%) scale(1.2); 
        }
      }
    }
  }
}

.selection-box {
  position: absolute;
  border: var(--selection-border-width, 1px) dashed @primary-color;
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