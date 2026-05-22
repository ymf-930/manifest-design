<template>
  <div class="preview-page">
    <!-- 预览工具栏 -->
    <div class="preview-toolbar">
      <div class="toolbar-left">
        <h3>预览模式</h3>
      </div>
      
      <div class="toolbar-center">
        <a-space size="large">
          <!-- 画布信息 -->
          <a-space>
            <span class="toolbar-label">画布尺寸：</span>
            <span class="canvas-info">{{ canvasConfig.width }} × {{ canvasConfig.height }} mm</span>
            <span class="toolbar-label">尺寸等级：</span>
            <a-tag :color="getSizeLevelColor(canvasSizeLevel)" size="small">
              {{ getSizeLevelName(canvasSizeLevel) }}
            </a-tag>
          </a-space>
          
          <!-- 缩放控制 -->
          <a-space>
            <a-tooltip title="缩放比例 (Ctrl+滚轮缩放)">
              <span class="toolbar-label">缩放比例：</span>
            </a-tooltip>
            <a-button @click="zoomOut" :disabled="zoom <= 0.25">
              <template #icon><ZoomOutOutlined /></template>
            </a-button>
            
            <a-select :value="zoomSelectValue" style="width: 100px" @change="handleZoomChange">
              <a-select-option :value="0.25">25%</a-select-option>
              <a-select-option :value="0.5">50%</a-select-option>
              <a-select-option :value="0.75">75%</a-select-option>
              <a-select-option :value="1">100%</a-select-option>
              <a-select-option :value="1.5">150%</a-select-option>
              <a-select-option :value="2">200%</a-select-option>
              <a-select-option :value="3">300%</a-select-option>
              <a-select-option :value="4">400%</a-select-option>
              <a-select-option :value="5">500%</a-select-option>
              <a-select-option :value="8">800%</a-select-option>
            </a-select>
            
            <a-button @click="zoomIn" :disabled="zoom >= 8">
              <template #icon><ZoomInOutlined /></template>
            </a-button>
            
            <a-tooltip title="实际尺寸 (Ctrl + 1)">
              <a-button @click="actualSize">
                <template #icon><OneToOneOutlined /></template>
                实际尺寸
              </a-button>
            </a-tooltip>
            
            <a-tooltip title="适应屏幕 (Ctrl + 0)">
              <a-button @click="fitToScreen">
                <template #icon><ExpandOutlined /></template>
                适应屏幕
              </a-button>
            </a-tooltip>
          </a-space>
        </a-space>
      </div>
      
      <div class="toolbar-right">
        <a-space>
          <!-- 打印按钮 -->
          <a-button class="print-trigger-btn" @click="openPrintDialog" type="primary">
            <template #icon><PrinterOutlined /></template>
            打印
          </a-button>
          
          <!-- 导出选项 -->
          <a-dropdown>
            <template #overlay>
              <a-menu @click="handleExport">
                <a-menu-item key="image">
                  <PictureOutlined /> 导出图片
                </a-menu-item>
                <a-menu-item key="json">
                  <FileTextOutlined /> 导出JSON
                </a-menu-item>
              </a-menu>
            </template>
            <a-button>
              <ExportOutlined /> 导出
              <DownOutlined />
            </a-button>
          </a-dropdown>
          
          <!-- 关闭按钮 -->
          <a-button @click="closePreview">
            <template #icon><CloseOutlined /></template>
            关闭
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- 预览内容区域 -->
    <div class="preview-content" ref="previewContainer" @wheel="handleWheel">
      <div class="preview-canvas-wrapper" :style="canvasWrapperStyle">
        <div class="preview-canvas" :style="canvasStyle">
          <!-- 组件渲染 -->
          <div
            v-for="component in visibleComponents"
            :key="component.id"
            class="preview-component"
            :style="getComponentStyle(component)"
          >
            <component 
              :is="getComponentRenderer(component.type)"
              :component="component"
            />
          </div>
        </div>
      </div>
    </div>

    <PrintSettingsDialog
      v-model="showPrintDialog"
      v-model:printEngine="printEngine"
      v-model:printMode="printMode"
      @confirm="confirmPrintDialog"
      @cancel="cancelPrintDialog"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import type { MenuInfo } from 'ant-design-vue/es/menu/src/interface'
import { message } from 'ant-design-vue'
import { useCanvasStyleSystem } from '@/composables/useCanvasStyleSystem'
import { ensureClodopReady, formatClodopDiagnostics } from '@/utils/clodop'
import {
  executePrint,
  getPreferredPrintEngine,
  getPreferredPrintMode,
  setPreferredPrintEngine,
  setPreferredPrintMode,
  toPrintTemplate
} from 'manifest-label-print'
import type { PrintEngine, PrintMode } from 'manifest-label-print'
import { 
  ZoomInOutlined, 
  ZoomOutOutlined, 
  ExpandOutlined,
  OneToOneOutlined,
  ExportOutlined,
  DownOutlined,
  PictureOutlined,
  FileTextOutlined,
  PrinterOutlined,
  CloseOutlined
} from '@ant-design/icons-vue'

// 渲染器组件
import TextRenderer from '@/views/design/components/renderers/TextRenderer.vue'
import DateRenderer from '@/views/design/components/renderers/DateRenderer.vue'
import PriceRenderer from '@/views/design/components/renderers/PriceRenderer.vue'
import InputRenderer from '@/views/design/components/renderers/InputRenderer.vue'
import ImageRenderer from '@/views/design/components/renderers/ImageRenderer.vue'
import BarcodeRenderer from '@/views/design/components/renderers/BarcodeRenderer.vue'
import QrcodeRenderer from '@/views/design/components/renderers/QrcodeRenderer.vue'
import TableRenderer from '@/views/design/components/renderers/TableRenderer.vue'
import LineRenderer from '@/views/design/components/renderers/LineRenderer.vue'
import RectangleRenderer from '@/views/design/components/renderers/RectangleRenderer.vue'
import CircleRenderer from '@/views/design/components/renderers/CircleRenderer.vue'
import PrintSettingsDialog from '@/views/design/components/PrintSettingsDialog.vue'

const route = useRoute()
const previewContainer = ref<HTMLElement>()
const zoom = ref(1) // 初始缩放为100%（真实尺寸）
const showPrintDialog = ref(false)
const printEngine = ref<PrintEngine>(getPreferredPrintEngine())
const printMode = ref<PrintMode>(getPreferredPrintMode())

// 使用画布样式系统（用于计算尺寸等级）
// 注意：这里不能直接使用 useCanvasStyleSystem，因为它依赖 designStore
// 我们需要手动计算尺寸等级

// 从 URL 参数获取预览数据
const previewData = computed(() => {
  try {
    const data = route.query.data as string
    return data ? JSON.parse(decodeURIComponent(data)) : null
  } catch (error) {
    console.error('解析预览数据失败:', error)
    return null
  }
})

const components = computed(() => previewData.value?.components || [])
const canvasConfig = computed(() => previewData.value?.canvasConfig || { width: 60, height: 40 })

// 计算画布尺寸等级
const canvasSizeLevel = computed(() => {
  const { width, height } = canvasConfig.value
  const area = width * height

  // 根据画布面积划分尺寸等级
  if (area <= 1500) return 'xs'      // 超小 (如 40×30mm = 1200)
  if (area <= 3000) return 'sm'      // 小 (如 60×40mm = 2400)
  if (area <= 6000) return 'md'      // 中 (如 80×60mm = 4800)
  if (area <= 12000) return 'lg'     // 大 (如 120×80mm = 9600)
  return 'xl'                        // 超大 (如 A4等)
})

// 获取尺寸等级名称
const getSizeLevelName = (level: string) => {
  const names = {
    xs: '超小',
    sm: '小',
    md: '中',
    lg: '大',
    xl: '超大'
  }
  return names[level as keyof typeof names] || '未知'
}

// 获取尺寸等级颜色
const getSizeLevelColor = (level: string) => {
  const colors = {
    xs: 'red',
    sm: 'orange', 
    md: 'blue',
    lg: 'green',
    xl: 'purple'
  }
  return colors[level as keyof typeof colors] || 'default'
}

// 缩放比例处理
const zoomPresets = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 8]
const zoomSelectValue = computed(() => {
  const current = zoom.value
  let nearest = zoomPresets[0]
  let minDiff = Math.abs(current - nearest)
  for (const v of zoomPresets) {
    const diff = Math.abs(current - v)
    if (diff < minDiff) {
      minDiff = diff
      nearest = v
    }
  }
  return nearest
})

// 处理缩放变化
const handleZoomChange = (value: any) => {
  const zoomValue = typeof value === 'string' ? parseFloat(value) : value
  if (typeof zoomValue === 'number' && !isNaN(zoomValue)) {
    zoom.value = zoomValue
  }
}

const visibleComponents = computed(() => 
  components.value.filter((c: any) => c.visible !== false)
)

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
  line: LineRenderer,
  'horizontal-line': LineRenderer,
  'vertical-line': LineRenderer,
  rectangle: RectangleRenderer,
  circle: CircleRenderer
}

const getComponentRenderer = (type: string) => {
  return rendererMap[type] || TextRenderer
}

// 样式计算
const canvasWrapperStyle = computed(() => ({
  transform: `scale(${zoom.value})`,
  transformOrigin: 'center center',
  transition: 'transform 0.3s ease'
}))

const canvasStyle = computed(() => ({
  width: `${canvasConfig.value.width}mm`,
  height: `${canvasConfig.value.height}mm`,
  backgroundColor: '#ffffff',
  position: 'relative' as const,
  border: '1px solid #ddd',
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  margin: '40px auto'
}))

const getComponentStyle = (component: any) => ({
  position: 'absolute' as const,
  left: `${component.x}mm`,
  top: `${component.y}mm`,
  width: `${component.width}mm`,
  height: `${component.height}mm`,
  transform: `rotate(${component.rotation || 0}deg)`,
  opacity: component.opacity || 1,
  zIndex: component.zIndex || 1
})

// 缩放控制
const zoomIn = () => {
  zoom.value = Math.min(zoom.value * 1.2, 8)
}

const zoomOut = () => {
  zoom.value = Math.max(zoom.value / 1.2, 0.25)
}

// 实际尺寸（100%）
const actualSize = () => {
  zoom.value = 1
}

const fitToScreen = () => {
  if (!previewContainer.value) return
  
  const container = previewContainer.value
  const containerWidth = container.clientWidth - 80 // 留边距
  const containerHeight = container.clientHeight - 80
  
  const canvasWidth = canvasConfig.value.width * 3.779527559 // mm to px
  const canvasHeight = canvasConfig.value.height * 3.779527559
  
  const scaleX = containerWidth / canvasWidth
  const scaleY = containerHeight / canvasHeight
  
  zoom.value = Math.min(scaleX, scaleY, 8)
}

// 导出功能
const handleExport = async (info: MenuInfo) => {
  const key = info.key as string
  switch (key) {
    case 'image':
      await exportAsImage()
      break
    case 'json':
      exportAsJSON()
      break
  }
}

const exportAsImage = async () => {
  try {
    const html2canvas = (await import('html2canvas')).default
    const canvasElement = document.querySelector('.preview-canvas') as HTMLElement
    
    if (!canvasElement) return
    
    const canvas = await html2canvas(canvasElement, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      allowTaint: true
    })
    
    const link = document.createElement('a')
    link.download = `preview_${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch (error) {
    console.error('导出图片失败:', error)
  }
}

const exportAsJSON = () => {
  try {
    const data = {
      // 添加元数据，便于识别
      _type: 'design-config',
      _version: '1.0',
      _exportTime: new Date().toISOString(),
      // 核心配置数据
      components: components.value,
      canvasConfig: canvasConfig.value,
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `preview-config_${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('导出JSON失败:', error)
  }
}

const syncPrintPreferences = () => {
  printEngine.value = getPreferredPrintEngine()
  printMode.value = getPreferredPrintMode()
}

const openPrintDialog = () => {
  syncPrintPreferences()
  showPrintDialog.value = true
}

const cancelPrintDialog = () => {
  showPrintDialog.value = false
  syncPrintPreferences()
}

const confirmPrintDialog = async () => {
  setPreferredPrintEngine(printEngine.value)
  setPreferredPrintMode(printMode.value)
  showPrintDialog.value = false
  await printPreview()
}

const printPreview = async () => {
  const canvasElement = document.querySelector('.preview-canvas') as HTMLElement | null

  if (printEngine.value === 'clodop') {
    const diagnostics = await ensureClodopReady()
    if (!diagnostics.ready) {
      message.error(formatClodopDiagnostics(diagnostics))
      return
    }
  }

  const template = toPrintTemplate({
    components: components.value,
    canvasConfig: canvasConfig.value
  })

  const result = await executePrint(template, {
    engine: printEngine.value,
    mode: printMode.value,
    target: canvasElement,
    preview: printEngine.value === 'clodop'
  })

  if (!result.success) {
    console.error('预览打印失败:', result.message || result.error)
    message.error(result.message || '打印失败')
  }
}

const closePreview = () => {
  window.close()
}

// 处理滚轮缩放
const handleWheel = (event: WheelEvent) => {
  // 检查是否按住 Ctrl 键（Mac 上是 Command 键）
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault()
    
    const delta = event.deltaY
    const currentZoom = zoom.value
    
    // 计算新的缩放比例
    let newZoom = currentZoom
    if (delta < 0) {
      // 向上滚动，放大
      newZoom = Math.min(currentZoom * 1.1, 8) // 最大8倍
    } else {
      // 向下滚动，缩小
      newZoom = Math.max(currentZoom * 0.9, 0.25) // 最小0.25倍
    }
    
    // 四舍五入到两位小数
    newZoom = Math.round(newZoom * 100) / 100
    
    // 更新缩放比例
    zoom.value = newZoom
  }
}

// 键盘快捷键
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && !showPrintDialog.value) {
    closePreview()
  } else if (event.key === '+' || event.key === '=') {
    event.preventDefault()
    zoomIn()
  } else if (event.key === '-') {
    event.preventDefault()
    zoomOut()
  } else if (event.key === '1' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault()
    actualSize()
  } else if (event.key === '0' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault()
    fitToScreen()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  
  // 初始缩放设置为100%（真实尺寸）
  // 不自动适应屏幕，让用户看到真实尺寸
  nextTick(() => {
    zoom.value = 1 // 确保初始为100%
  })
})
</script>

<style lang="less" scoped>
.preview-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.preview-toolbar {
  height: 56px;
  background: #ffffff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  
  .toolbar-left {
    display: flex;
    align-items: center;
    
    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #262626;
    }
  }
  
  .toolbar-center {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    
    .canvas-info {
      font-size: 12px;
      color: #8c8c8c;
      background: #f0f0f0;
      padding: 4px 8px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
    }
  }
  
  .toolbar-right {
    display: flex;
    align-items: center;
  }
}

.preview-content {
  flex: 1;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.preview-canvas-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
}

.preview-canvas {
  background: #ffffff;
  border-radius: 5px;
  overflow: hidden;
}

.preview-component {
  pointer-events: none; // 预览模式下不可交互
}

// 打印样式
@media print {
  .preview-toolbar {
    display: none;
  }
  
  .preview-content {
    padding: 0;
    background: white;
  }
  
  .preview-canvas {
    box-shadow: none;
    border: none;
    margin: 0;
  }
}
</style>
