<template>
  <div class="canvas-wrapper-container">
    <div class="canvas-container" @wheel="handleWheel">
      <!-- 标尺系统 -->
      <CanvasRuler v-if="canvasConfig.showRuler" />

    
    <div class="canvas-wrapper" :style="canvasWrapperStyle">
      <div 
        class="canvas"
        :style="canvasStyle"
        @click="handleCanvasClickWithSelection"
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
          :class="getComponentClass(component)"
          :style="getComponentStyle(component)"
          @click.stop="!previewMode && handleComponentClick($event, component)"
          @mousedown="!previewMode && handleComponentMouseDown($event, component)"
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
            v-if="(selectedComponent?.id === component.id || selectedComponents.includes(component.id)) && !component.locked && !previewMode"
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
            <template v-else-if="component.type === 'vertical-line'">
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
        

        
        <!-- 吸附参考线 -->
        <div 
          v-if="canvasConfig.showGuides"
          v-for="(guide, index) in guideLineStyles"
          :key="`guide-${index}`"
          class="snap-guide"
          :class="`snap-guide-${guide.type}`"
          :style="guide.type === 'vertical' ? {
            position: 'absolute',
            left: guide.position,
            top: '0',
            width: '1px',
            height: '100%'
          } : {
            position: 'absolute',
            top: guide.position,
            left: '0',
            width: '100%',
            height: '1px'
          }"
        ></div>
        
        <!-- 多选组件的统一拖拽区域 -->
        <div 
          v-if="selectedComponents.length > 1 && !previewMode"
          class="multi-selection-area"
          :style="multiSelectionAreaStyle"
          @mousedown="startMultiDrag"
        >
          <div class="multi-selection-border" :style="multiSelectionBorderStyle"></div>
        </div>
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
      <div class="status-left">
        <a-button 
          type="text" 
          size="small" 
          class="shortcuts-btn"
          @click="handleShowShortcuts"
          title="查看快捷键 (F1)"
        >
          <QuestionCircleOutlined />
          快捷键
        </a-button>
        <div class="canvas-size-info">
          {{ canvasConfig.width }} × {{ canvasConfig.height }} mm
        </div>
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

    <!-- 快捷键帮助模态框 -->
    <a-modal
      v-model:open="showShortcutsModal"
      title="快捷键参考"
      :footer="null"
      width="600px"
      @cancel="handleCloseShortcuts"
    >
      <div class="shortcuts-content">
        <div class="shortcuts-section">
          <h4>基本操作</h4>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + Z</span>
            <span class="shortcut-desc">撤销</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + Y</span>
            <span class="shortcut-desc">重做</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + C</span>
            <span class="shortcut-desc">复制</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + V</span>
            <span class="shortcut-desc">粘贴</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Delete</span>
            <span class="shortcut-desc">删除选中组件</span>
          </div>
        </div>

        <div class="shortcuts-section">
          <h4>选择操作</h4>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + A</span>
            <span class="shortcut-desc">全选</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + 点击</span>
            <span class="shortcut-desc">多选组件</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">拖拽框选</span>
            <span class="shortcut-desc">框选多个组件</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Esc</span>
            <span class="shortcut-desc">取消选择</span>
          </div>
        </div>

        <div class="shortcuts-section">
          <h4>视图操作</h4>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + 滚轮</span>
            <span class="shortcut-desc">缩放画布</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + 0</span>
            <span class="shortcut-desc">适合窗口</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + 1</span>
            <span class="shortcut-desc">实际尺寸</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">F1</span>
            <span class="shortcut-desc">显示快捷键帮助</span>
          </div>
        </div>

        <div class="shortcuts-section">
          <h4>组件操作</h4>
          <div class="shortcut-item">
            <span class="shortcut-key">方向键</span>
            <span class="shortcut-desc">微调组件位置</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Shift + 方向键</span>
            <span class="shortcut-desc">快速移动组件</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + D</span>
            <span class="shortcut-desc">复制组件</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Ctrl + G</span>
            <span class="shortcut-desc">组合组件</span>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useDesignStore } from '@/stores'
import { useDragDrop } from '@/composables/useDragDrop'
import { useComponentInteraction } from '@/composables/useComponentInteraction'
import { useCanvasStyleSystem } from '@/composables/useCanvasStyleSystem'
import { useContextMenu } from '@/composables/useContextMenu'
import { useMultiSelect } from '@/composables/useMultiSelect'
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
import CanvasRuler from './CanvasRuler.vue'
import TextRenderer from './renderers/TextRenderer.vue'
import DateRenderer from './renderers/DateRenderer.vue'
import PriceRenderer from './renderers/PriceRenderer.vue'
import InputRenderer from './renderers/InputRenderer.vue'
import ImageRenderer from './renderers/ImageRenderer.vue'
import BarcodeRenderer from './renderers/BarcodeRenderer.vue'
import QrcodeRenderer from './renderers/QrcodeRenderer.vue'
import TableRenderer from './renderers/TableRenderer.vue'
import HorizontalLineRenderer from './renderers/HorizontalLineRenderer.vue'
import VerticalLineRenderer from './renderers/VerticalLineRenderer.vue'
import RectangleRenderer from './renderers/RectangleRenderer.vue'
import CircleRenderer from './renderers/CircleRenderer.vue'

const debugLog = (...args: unknown[]) => {
  if (import.meta.env.DEV) {
    console.log(...args)
  }
}

const designStore = useDesignStore()
const { handleDrop } = useDragDrop()
const { 
  startDragComponent, 
  startResize, 
  selectComponent, 
  handleCanvasClick,
  snapConfig,
  showGuides,
  hideGuides,
  // 从同一个 useSnapGuides 实例获取参考线数据
  guideLineStyles,
  activeGuides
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
  justFinishedSelection,
  selectionBoxStyle,
  startSelection,
  updateSelection,
  endSelection,
  clearSelection
} = useMultiSelect()

// 计算属性
const canvasConfig = computed(() => designStore.canvasConfig)
const components = computed(() => designStore.components)
const selectedComponent = computed(() => designStore.selectedComponent)
const selectedComponents = computed(() => {
  debugLog('DesignCanvas selectedComponents:', designStore.selectedComponents)
  return designStore.selectedComponents
})
const previewMode = computed(() => designStore.previewMode)
const visibleComponents = computed(() => 
  components.value.filter(c => c.visible)
)
const zoom = computed(() => canvasConfig.value.zoom || 1)

// 开发环境检查
const isDevelopment = import.meta.env.DEV

// 快捷键查看功能
const showShortcutsModal = ref(false)

// 显示快捷键帮助
const handleShowShortcuts = () => {
  showShortcutsModal.value = true
}

// 关闭快捷键帮助
const handleCloseShortcuts = () => {
  showShortcutsModal.value = false
}

// 画布样式系统
const { canvasSizeLevel } = useCanvasStyleSystem()

// 根据画布尺寸动态计算参考线粗细
const guideLineWidth = computed(() => {
  const sizeMap = {
    xs: '0.1px',   // 超小画布用最细的线
    sm: '0.15px',  // 小画布
    md: '0.2px',   // 中等画布
    lg: '0.25px',  // 大画布
    xl: '0.3px'    // 超大画布
  }
  return sizeMap[canvasSizeLevel.value] || '0.2px'
})

// 计算多选组件的边界框
const multiSelectionBounds = computed(() => {
  if (selectedComponents.value.length <= 1) return null
  
  const selectedComps = components.value.filter(c => 
    selectedComponents.value.includes(c.id)
  )
  
  if (selectedComps.length === 0) return null
  
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  
  selectedComps.forEach(comp => {
    minX = Math.min(minX, comp.x)
    minY = Math.min(minY, comp.y)
    maxX = Math.max(maxX, comp.x + comp.width)
    maxY = Math.max(maxY, comp.y + comp.height)
  })
  
  return {
    left: minX,
    top: minY,
    right: maxX,
    bottom: maxY,
    width: maxX - minX,
    height: maxY - minY
  }
})

// 多选区域样式
const multiSelectionAreaStyle = computed(() => {
  const bounds = multiSelectionBounds.value
  if (!bounds) return { display: 'none' }
  
  // 贴合组件边缘，不添加padding
  return {
    position: 'absolute' as const,
    left: `${bounds.left}mm`,
    top: `${bounds.top}mm`,
    width: `${bounds.width}mm`,
    height: `${bounds.height}mm`,
    pointerEvents: 'all' as const,
    zIndex: 999
  }
})

// 多选区域边框样式（动态粗细）
const multiSelectionBorderStyle = computed(() => {
  const { width, height } = canvasConfig.value
  const area = width * height
  const currentZoom = zoom.value
  
  // 根据画布面积计算基础粗细
  let baseBorderWidth = 1.5 // 默认1.5px，比单选稍粗
  if (area <= 1500) baseBorderWidth = 1      // 超小画布
  else if (area <= 3000) baseBorderWidth = 1.2  // 小画布
  else if (area <= 6000) baseBorderWidth = 1.5  // 中等画布
  else if (area <= 12000) baseBorderWidth = 1.8 // 大画布
  else baseBorderWidth = 2                       // 超大画布
  
  // 根据缩放比例调整
  const scaledBorderWidth = baseBorderWidth / Math.sqrt(currentZoom)
  
  // 限制最小和最大粗细
  const finalBorderWidth = Math.max(1, Math.min(3, scaledBorderWidth))
  
  return {
    borderWidth: `${finalBorderWidth}px`
  }
})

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

// 多选拖拽状态
const isMultiDragging = ref(false)
const multiDragStart = ref({ x: 0, y: 0 })
const multiDragComponentsStart = ref<Array<{ id: string, x: number, y: number }>>([])

// 开始多选拖拽
const startMultiDrag = (event: MouseEvent) => {
  if (selectedComponents.value.length <= 1) return
  
  event.stopPropagation()
  event.preventDefault()
  
  isMultiDragging.value = true
  multiDragStart.value = { x: event.clientX, y: event.clientY }
  
  // 记录所有选中组件的初始位置
  multiDragComponentsStart.value = components.value
    .filter(c => selectedComponents.value.includes(c.id))
    .map(c => ({ id: c.id, x: c.x, y: c.y }))
  
  debugLog('开始多选拖拽，组件数量:', multiDragComponentsStart.value.length)
  
  document.addEventListener('mousemove', handleMultiDragMove)
  document.addEventListener('mouseup', handleMultiDragEnd)
}

// 多选拖拽移动
const handleMultiDragMove = (event: MouseEvent) => {
  if (!isMultiDragging.value) return
  
  const deltaX = (event.clientX - multiDragStart.value.x) / canvasConfig.value.zoom
  const deltaY = (event.clientY - multiDragStart.value.y) / canvasConfig.value.zoom
  
  // 转换为毫米单位
  const mmDeltaX = deltaX * 0.264583
  const mmDeltaY = deltaY * 0.264583
  
  // 更新所有选中组件的位置
  multiDragComponentsStart.value.forEach(startPos => {
    const component = components.value.find(c => c.id === startPos.id)
    if (component) {
      let newX = startPos.x + mmDeltaX
      let newY = startPos.y + mmDeltaY
      
      // 边界约束
      newX = Math.max(0, Math.min(newX, canvasConfig.value.width - component.width))
      newY = Math.max(0, Math.min(newY, canvasConfig.value.height - component.height))
      
      // 临时更新位置
      designStore.updateComponentTemp(component.id, { x: newX, y: newY })
    }
  })
}

// 多选拖拽结束
const handleMultiDragEnd = () => {
  if (!isMultiDragging.value) return
  
  debugLog('多选拖拽结束')
  
  // 记录历史 - 批量更新
  multiDragComponentsStart.value.forEach(startPos => {
    const component = components.value.find(c => c.id === startPos.id)
    if (component) {
      const hasChanged = 
        Math.abs(component.x - startPos.x) > 0.1 ||
        Math.abs(component.y - startPos.y) > 0.1
      
      if (hasChanged) {
        designStore.finishComponentUpdate(
          component.id,
          { x: startPos.x, y: startPos.y },
          { x: component.x, y: component.y }
        )
      }
    }
  })
  
  isMultiDragging.value = false
  multiDragComponentsStart.value = []
  
  document.removeEventListener('mousemove', handleMultiDragMove)
  document.removeEventListener('mouseup', handleMultiDragEnd)
}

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
    '--selection-border-width': `${selectionBorderWidth.value}px`,
    '--guide-line-width': guideLineWidth.value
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
  date: DateRenderer,
  price: PriceRenderer,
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

// 获取组件 CSS 类
const getComponentClass = (component: any) => {
  const isSingleSelected = selectedComponent.value?.id === component.id
  const isMultiSelected = selectedComponents.value.includes(component.id)
  const isSelected = (isSingleSelected || isMultiSelected) && !previewMode.value
  
  // 调试信息
  debugLog(`组件 ${component.id} 选中状态:`, {
    isSingleSelected,
    isMultiSelected,
    isSelected,
    selectedComponent: selectedComponent.value?.id,
    selectedComponents: selectedComponents.value,
    previewMode: previewMode.value
  })
  
  return {
    selected: isSelected,
    locked: component.locked,
    preview: previewMode.value
  }
}

// 处理画布拖拽放置
const handleCanvasDrop = (event: DragEvent) => {
  const canvasElement = event.currentTarget as HTMLElement
  const canvasRect = canvasElement.getBoundingClientRect()
  handleDrop(event, canvasRect)
}

// 处理画布右键菜单
const handleCanvasContextMenu = (event: MouseEvent) => {
  debugLog('画布右键菜单事件触发')
  event.preventDefault()
  event.stopPropagation()
  showContextMenu(event)
}



// 简化的右键菜单处理
const handleCanvasRightClick = (event: MouseEvent) => {
  debugLog('画布右键事件:', event.target)
  
  // 查找最近的组件元素
  const componentElement = (event.target as Element).closest('.canvas-component')
  
  if (componentElement) {
    // 获取组件 ID
    const componentId = componentElement.getAttribute('data-component-id')
    const component = components.value.find(c => c.id === componentId)
    
    if (component) {
      debugLog('找到组件:', component.name)
      event.preventDefault()
      event.stopPropagation()
      
      selectComponent(component, event)
      showContextMenu(event, component)
      return
    }
  }
  
  // 如果没有找到组件，显示画布菜单
  handleCanvasContextMenu(event)
}

// 处理组件右键点击
const handleComponentRightClick = (event: MouseEvent, component: any) => {
  debugLog('组件右键点击:', component.name)
  event.preventDefault()
  event.stopPropagation()
  
  selectComponent(component, event)
  showContextMenu(event, component)
}

// 处理画布点击（重新设计的逻辑）
const handleCanvasClickWithSelection = (event: MouseEvent) => {
  debugLog('=== 画布点击事件 ===')
  debugLog('justFinishedSelection:', justFinishedSelection.value)
  debugLog('isSelecting:', isSelecting.value)
  debugLog('selectedComponents:', selectedComponents.value.length)
  
  // 如果刚刚完成框选，忽略这次点击
  if (justFinishedSelection.value) {
    debugLog('刚完成框选，忽略点击事件')
    return
  }
  
  // 检查点击目标
  const target = event.target as Element
  const clickedComponent = target.closest('.canvas-component')
  const clickedMultiArea = target.closest('.multi-selection-area')
  
  debugLog('点击目标分析:', {
    clickedComponent: !!clickedComponent,
    clickedMultiArea: !!clickedMultiArea,
    targetClass: target.className
  })
  
  // 情况1: 点击了组件
  if (clickedComponent) {
    const componentId = clickedComponent.getAttribute('data-component-id')
    if (!componentId) return
    
    const component = components.value.find(c => c.id === componentId)
    
    if (component) {
      // 如果当前有多选状态
      if (selectedComponents.value.length > 1) {
        // 如果点击的组件在多选范围内，保持多选
        if (selectedComponents.value.includes(componentId)) {
          debugLog('点击多选范围内的组件，保持多选')
          return
        } else {
          // 点击多选范围外的组件，使用 selectComponent 方法（支持 Ctrl+点击）
          debugLog('点击多选范围外的组件')
          selectComponent(component, event)
          return
        }
      } else {
        // 没有多选状态，使用 selectComponent 方法（支持 Ctrl+点击）
        debugLog('选中单个组件')
        selectComponent(component, event)
        return
      }
    }
  }
  
  // 情况2: 点击了多选区域
  if (clickedMultiArea) {
    debugLog('点击多选区域，保持多选')
    return
  }
  
  // 情况3: 点击了空白区域
  debugLog('点击空白区域，清除所有选择')
  if (selectedComponents.value.length > 0) {
    designStore.clearMultiSelection()
  } else if (selectedComponent.value) {
    designStore.selectComponent(null)
  }
}

// 处理画布鼠标按下（用于多选）
const handleCanvasMouseDown = (event: MouseEvent) => {
  debugLog('=== 画布鼠标按下 ===')
  
  // 检查是否点击在组件上或多选区域
  const target = event.target as Element
  const clickedComponent = target.closest('.canvas-component')
  const clickedMultiArea = target.closest('.multi-selection-area')
  
  if (clickedComponent || clickedMultiArea) {
    debugLog('点击在组件或多选区域上，不启动框选')
    return
  }
  
  debugLog('点击在空白区域，尝试启动框选')
  if (startSelection(event)) {
    // 阻止默认行为和事件冒泡
    event.preventDefault()
    event.stopPropagation()
  }
}

// 处理画布鼠标移动
const handleCanvasMouseMove = (event: MouseEvent) => {
  if (isSelecting.value) {
    updateSelection(event)
  }
}

// 处理画布鼠标抬起
const handleCanvasMouseUp = (event: MouseEvent) => {
  debugLog('=== 画布鼠标抬起 ===', 'isSelecting:', isSelecting.value)
  
  if (isSelecting.value) {
    endSelection()
    // 阻止后续的click事件
    event.preventDefault()
    event.stopPropagation()
  }
}

// 处理组件点击
const handleComponentClick = (event: MouseEvent, component: any) => {
  debugLog('=== 组件点击事件 ===')
  debugLog('组件ID:', component.id)
  debugLog('组件类型:', component.type)
  debugLog('Ctrl键状态:', event.ctrlKey)
  debugLog('Meta键状态:', event.metaKey)
  debugLog('当前选中组件:', selectedComponent.value?.id)
  debugLog('当前多选组件:', selectedComponents.value)
  
  // 调用 composable 中的 selectComponent 方法
  selectComponent(component, event)
  
  debugLog('点击后选中组件:', selectedComponent.value?.id)
  debugLog('点击后多选组件:', selectedComponents.value)
  debugLog('=== 组件点击事件结束 ===')
}

// 处理组件鼠标按下
const handleComponentMouseDown = (event: MouseEvent, component: any) => {
  // 如果按住了Ctrl键，不启动拖拽，让点击事件处理选择逻辑
  if (event.ctrlKey || event.metaKey) {
    debugLog('Ctrl+鼠标按下，跳过拖拽逻辑')
    return
  }
  
  // 如果当前组件在多选中，启动多选拖拽
  if (selectedComponents.value.includes(component.id) && selectedComponents.value.length > 1) {
    startMultiDrag(event)
  } else {
    // 否则启动单个组件拖拽
    startDragComponent(event, component)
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

// 处理键盘事件
const handleKeyDown = (event: KeyboardEvent) => {
  // F1 键显示快捷键帮助
  if (event.key === 'F1') {
    event.preventDefault()
    handleShowShortcuts()
  }
}

// 组件挂载时添加键盘事件监听
onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})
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
  
  .status-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    
    .shortcuts-btn {
      font-size: 12px;
      color: #666;
      padding: 4px 8px;
      height: 24px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      
      &:hover {
        background-color: #f5f5f5;
        color: @primary-color;
      }
      
      :deep(.anticon) {
        margin-right: 4px;
      }
    }
    
    .canvas-size-info {
      font-size: 12px;
      font-family: 'Courier New', monospace;
      color: #666;
      display: flex;
      align-items: center;
    }
  }
  
  .zoom-control {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
    
    .zoom-value {
      font-size: 12px;
      font-family: 'Courier New', monospace;
      color: #666;
      min-width: 40px;
      text-align: right;
      display: flex;
      align-items: center;
      justify-content: flex-end;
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

// 快捷键帮助模态框样式
.shortcuts-content {
  .shortcuts-section {
    margin-bottom: 24px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 600;
      color: #262626;
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 8px;
    }
    
    .shortcut-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 0;
      border-bottom: 1px solid #fafafa;
      
      &:last-child {
        border-bottom: none;
      }
      
      .shortcut-key {
        font-family: 'Courier New', monospace;
        font-size: 12px;
        background: #f5f5f5;
        padding: 2px 8px;
        border-radius: 4px;
        border: 1px solid #d9d9d9;
        color: #595959;
        min-width: 120px;
        text-align: center;
      }
      
      .shortcut-desc {
        font-size: 13px;
        color: #595959;
        flex: 1;
        text-align: right;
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

// 吸附参考线样式
.snap-guide {
  position: absolute;
  pointer-events: none;
  z-index: 1001; // 比选择框稍高
  
  &.snap-guide-vertical {
    border-left: var(--guide-line-width, 1px) dashed @primary-color;
    animation: snapGuideFadeIn 0.15s ease-out;
  }
  
  &.snap-guide-horizontal {
    border-top: var(--guide-line-width, 1px) dashed @primary-color;
    animation: snapGuideFadeIn 0.15s ease-out;
  }
}

// 参考线淡入动画
@keyframes snapGuideFadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.multi-selection-area {
  cursor: move;
  
  .multi-selection-border {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-style: dashed;
    border-color: @primary-color;
    background-color: rgba(24, 144, 255, 0.05);
    border-radius: 2px;
  }
  
  &:hover {
    .multi-selection-border {
      background-color: rgba(24, 144, 255, 0.1);
    }
  }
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
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid @border-color;
  min-width: 90px;
  font-size: 12px;
  
  :deep(.ant-menu) {
    border: none;
    box-shadow: none;
    background: transparent;
    padding: 4px 0;
  }
  
  :deep(.ant-menu-item) {
    height: 28px;
    line-height: 28px;
    padding: 0 10px;
    margin: 0;
    font-size: 12px;
    
    .anticon {
      font-size: 12px;
      margin-right: 5px;
    }
  }
  
  :deep(.ant-menu-item-divider) {
    margin: 2px 0;
    height: 1px;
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
