<template>
  <div class="preview-page">
    <!-- 预览工具栏 -->
    <div class="preview-toolbar">
      <div class="toolbar-left">
        <h3>预览模式</h3>
        <span class="canvas-info">{{ canvasConfig.width }} × {{ canvasConfig.height }} mm</span>
      </div>
      
      <div class="toolbar-center">
        <!-- 缩放控制 -->
        <a-space>
          <a-button @click="zoomOut" :disabled="zoom <= 0.1">
            <template #icon><ZoomOutOutlined /></template>
          </a-button>
          
          <a-select v-model:value="zoom" style="width: 80px" size="small">
            <a-select-option :value="0.25">25%</a-select-option>
            <a-select-option :value="0.5">50%</a-select-option>
            <a-select-option :value="0.75">75%</a-select-option>
            <a-select-option :value="1">100%</a-select-option>
            <a-select-option :value="1.5">150%</a-select-option>
            <a-select-option :value="2">200%</a-select-option>
          </a-select>
          
          <a-button @click="zoomIn" :disabled="zoom >= 2">
            <template #icon><ZoomInOutlined /></template>
          </a-button>
          
          <a-button @click="fitToScreen">
            <template #icon><ExpandOutlined /></template>
            适应屏幕
          </a-button>
        </a-space>
      </div>
      
      <div class="toolbar-right">
        <a-space>
          <!-- 导出选项 -->
          <a-dropdown>
            <template #overlay>
              <a-menu @click="handleExport">
                <a-menu-item key="image">
                  <PictureOutlined /> 导出图片
                </a-menu-item>
                <a-menu-item key="pdf">
                  <FilePdfOutlined /> 导出PDF
                </a-menu-item>
                <a-menu-item key="print">
                  <PrinterOutlined /> 打印
                </a-menu-item>
              </a-menu>
            </template>
            <a-button type="primary">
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
    <div class="preview-content" ref="previewContainer">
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import type { MenuInfo } from 'ant-design-vue/es/menu/src/interface'
import { 
  ZoomInOutlined, 
  ZoomOutOutlined, 
  ExpandOutlined,
  ExportOutlined,
  DownOutlined,
  PictureOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  CloseOutlined
} from '@ant-design/icons-vue'

// 渲染器组件
import TextRenderer from '@/views/design/components/renderers/TextRenderer.vue'
import ImageRenderer from '@/views/design/components/renderers/ImageRenderer.vue'
import BarcodeRenderer from '@/views/design/components/renderers/BarcodeRenderer.vue'
import QrcodeRenderer from '@/views/design/components/renderers/QrcodeRenderer.vue'
import TableRenderer from '@/views/design/components/renderers/TableRenderer.vue'
import LineRenderer from '@/views/design/components/renderers/LineRenderer.vue'
import RectangleRenderer from '@/views/design/components/renderers/RectangleRenderer.vue'
import CircleRenderer from '@/views/design/components/renderers/CircleRenderer.vue'

const route = useRoute()
const previewContainer = ref<HTMLElement>()
const zoom = ref(1)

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

const visibleComponents = computed(() => 
  components.value.filter((c: any) => c.visible !== false)
)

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
  zoom.value = Math.min(zoom.value * 1.2, 2)
}

const zoomOut = () => {
  zoom.value = Math.max(zoom.value / 1.2, 0.1)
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
  
  zoom.value = Math.min(scaleX, scaleY, 2)
}

// 导出功能
const handleExport = async (info: MenuInfo) => {
  const key = info.key as string
  switch (key) {
    case 'image':
      await exportAsImage()
      break
    case 'pdf':
      await exportAsPDF()
      break
    case 'print':
      printPreview()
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

const exportAsPDF = async () => {
  try {
    // 这里可以集成 jsPDF 或其他 PDF 库
    console.log('PDF 导出功能待实现')
  } catch (error) {
    console.error('导出PDF失败:', error)
  }
}

const printPreview = () => {
  window.print()
}

const closePreview = () => {
  window.close()
}

// 键盘快捷键
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closePreview()
  } else if (event.key === '+' || event.key === '=') {
    event.preventDefault()
    zoomIn()
  } else if (event.key === '-') {
    event.preventDefault()
    zoomOut()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  
  // 初始适应屏幕
  nextTick(() => {
    fitToScreen()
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
    gap: 16px;
    
    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #262626;
    }
    
    .canvas-info {
      font-size: 12px;
      color: #8c8c8c;
      background: #f0f0f0;
      padding: 4px 8px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
    }
  }
  
  .toolbar-center {
    flex: 1;
    display: flex;
    justify-content: center;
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
  border-radius: 8px;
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