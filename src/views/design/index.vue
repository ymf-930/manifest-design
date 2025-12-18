<template>
  <div class="design-container">
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <!-- 左侧：文件和编辑操作 -->
      <a-space>
        <!-- 文件操作组 -->
        <a-tooltip title="新建模板">
          <a-button @click="newTemplate">
            <template #icon><FileAddOutlined /></template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="打开模板">
          <a-button @click="openTemplate">
            <template #icon><FolderOpenOutlined /></template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="保存模板">
          <a-button @click="saveTemplate">
            <template #icon><SaveOutlined /></template>
          </a-button>
        </a-tooltip>
        
        <a-divider type="vertical" />
        
        <!-- 编辑操作组 -->
        <a-tooltip title="撤销 (Ctrl+Z)">
          <a-button @click="undo" :disabled="!canUndo">
            <template #icon><UndoOutlined /></template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="重做 (Ctrl+Y)">
          <a-button @click="redo" :disabled="!canRedo">
            <template #icon><RedoOutlined /></template>
          </a-button>
        </a-tooltip>
        
        <a-divider type="vertical" />
        
        <!-- 剪贴板操作组 -->
        <a-tooltip title="复制 (Ctrl+C)">
          <a-button @click="copy" :disabled="!selectedComponent">
            <template #icon><CopyOutlined /></template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="粘贴 (Ctrl+V)">
          <a-button @click="paste" :disabled="!clipboard">
            <template #icon><SnippetsOutlined /></template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="删除 (Delete)">
          <a-button @click="deleteSelected" :disabled="!selectedComponent" danger>
            <template #icon><DeleteOutlined /></template>
          </a-button>
        </a-tooltip>
        
        <a-divider type="vertical" />
        
        <!-- 对齐工具组 -->
        <a-button-group>
          <a-tooltip title="左对齐">
            <a-button @click="alignLeft" :disabled="!selectedComponent">
              <AlignLeftOutlined />
            </a-button>
          </a-tooltip>
          <a-tooltip title="居中对齐">
            <a-button @click="alignCenter" :disabled="!selectedComponent">
              <AlignCenterOutlined />
            </a-button>
          </a-tooltip>
          <a-tooltip title="右对齐">
            <a-button @click="alignRight" :disabled="!selectedComponent">
              <AlignRightOutlined />
            </a-button>
          </a-tooltip>
        </a-button-group>
      </a-space>
      
      <!-- 右侧：视图和导出操作 -->
      <a-space>
        <!-- 视图控制组 -->
        <a-tooltip title="在新标签页中预览设计">
          <a-button @click="openPreview" type="primary">
            <template #icon><EyeOutlined /></template>
            预览
          </a-button>
        </a-tooltip>
        
        <a-tooltip title="缩放比例 (Ctrl+滚轮缩放)">
          <a-select 
            v-model:value="zoom" 
            style="width: 90px" 
            size="small"
            @change="handleZoomChange"
          >
            <a-select-option :value="0.25">25%</a-select-option>
            <a-select-option :value="0.5">50%</a-select-option>
            <a-select-option :value="0.75">75%</a-select-option>
            <a-select-option :value="1">100%</a-select-option>
            <a-select-option :value="1.25">125%</a-select-option>
            <a-select-option :value="1.5">150%</a-select-option>
            <a-select-option :value="2">200%</a-select-option>
            <a-select-option :value="3">300%</a-select-option>
            <a-select-option :value="4">400%</a-select-option>
            <a-select-option :value="5">500%</a-select-option>
          </a-select>
        </a-tooltip>
        
        <a-divider type="vertical" />
        
        <!-- 导出操作组 -->
        <a-dropdown placement="bottomRight">
          <template #overlay>
            <a-menu @click="handleExport">
              <a-menu-item key="json">
                <FileTextOutlined /> 导出JSON
              </a-menu-item>
              <a-menu-item key="image">
                <PictureOutlined /> 导出图片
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
      </a-space>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧组件面板 -->
      <div class="left-panel">
        <a-tabs v-model:activeKey="leftActiveTab" centered>
          <a-tab-pane key="components" tab="组件">
            <ComponentPanel />
          </a-tab-pane>
          <a-tab-pane key="layers" tab="图层">
            <LayerPanel />
          </a-tab-pane>
          <a-tab-pane key="variables" tab="变量">
            <VariablePanel />
          </a-tab-pane>
        </a-tabs>
      </div>

      <!-- 中间画布区域 -->
      <div class="canvas-area">
        <DesignCanvas />
      </div>

      <!-- 右侧属性面板 -->
      <div class="right-panel">
        <PropertyPanel />
      </div>
    </div>

    <!-- 模板对话框 -->
    <TemplateDialog v-model="showTemplateDialog" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useDesignStore } from '@/stores'
import { useKeyboard } from '@/composables/useKeyboard'
import { 
  UndoOutlined, 
  RedoOutlined, 
  CopyOutlined, 
  SnippetsOutlined, 
  DeleteOutlined,
  AlignLeftOutlined,
  AlignCenterOutlined,
  AlignRightOutlined,
  FileAddOutlined,
  SaveOutlined,
  FolderOpenOutlined,
  ExportOutlined,
  DownOutlined,
  FileTextOutlined,
  PictureOutlined,
  PrinterOutlined,
  EyeOutlined
} from '@ant-design/icons-vue'
import ComponentPanel from './components/ComponentPanel.vue'
import LayerPanel from './components/LayerPanel.vue'
import VariablePanel from './components/VariablePanel.vue'
import DesignCanvas from './components/DesignCanvas.vue'
import PropertyPanel from './components/PropertyPanel.vue'
import TemplateDialog from './components/TemplateDialog.vue'

const designStore = useDesignStore()
const { copyComponent, pasteComponent } = useKeyboard()
const leftActiveTab = ref('components')
const clipboard = ref(null)
const showTemplateDialog = ref(false)
const previewMode = ref(false)

// 缩放比例（与 store 同步）
const zoom = computed({
  get: () => designStore.canvasConfig.zoom || 1,
  set: (value) => designStore.updateCanvasConfig({ zoom: value })
})

// 检查剪贴板状态
const checkClipboard = () => {
  const clipboardData = localStorage.getItem('clipboard_component')
  clipboard.value = clipboardData ? JSON.parse(clipboardData) : null
}

// 定期检查剪贴板状态（处理键盘快捷键复制的情况）
const startClipboardWatcher = () => {
  setInterval(() => {
    checkClipboard()
  }, 500) // 每500ms检查一次
}

// 计算属性
const selectedComponent = computed(() => designStore.selectedComponent)
const canvasConfig = computed(() => designStore.canvasConfig)
const canUndo = computed(() => designStore.historyIndex > 0)
const canRedo = computed(() => designStore.historyIndex < designStore.history.length - 1)

// 方法
const undo = () => {
  designStore.undo()
}

const redo = () => {
  designStore.redo()
}

const copy = () => {
  if (selectedComponent.value) {
    copyComponent()
    clipboard.value = selectedComponent.value
  }
}

const paste = () => {
  pasteComponent()
  // 粘贴后重新检查剪贴板状态
  checkClipboard()
}

const deleteSelected = () => {
  if (selectedComponent.value) {
    designStore.removeComponent(selectedComponent.value.id)
  }
}

const alignLeft = () => {
  if (selectedComponent.value) {
    designStore.updateComponent(selectedComponent.value.id, { x: 0 })
  }
}

const alignCenter = () => {
  if (selectedComponent.value) {
    const centerX = (canvasConfig.value.width - selectedComponent.value.width) / 2
    designStore.updateComponent(selectedComponent.value.id, { x: centerX })
  }
}

const alignRight = () => {
  if (selectedComponent.value) {
    const rightX = canvasConfig.value.width - selectedComponent.value.width
    designStore.updateComponent(selectedComponent.value.id, { x: rightX })
  }
}

// 新建模板
const newTemplate = () => {
  designStore.clearCanvas()
}

// 保存模板
const saveTemplate = () => {
  showTemplateDialog.value = true
}

// 打开模板
const openTemplate = () => {
  showTemplateDialog.value = true
}

// 处理导出
const handleExport = ({ key }: { key: string }) => {
  switch (key) {
    case 'json':
      exportAsJSON()
      break
    case 'image':
      exportAsImage()
      break
    case 'print':
      printTemplate()
      break
  }
}

// 导出为JSON
const exportAsJSON = () => {
  const data = {
    components: designStore.components,
    canvasConfig: designStore.canvasConfig
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `template_${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

// 导出为图片
const exportAsImage = async () => {
  try {
    const html2canvas = (await import('html2canvas')).default
    const canvasElement = document.querySelector('.canvas') as HTMLElement
    
    if (!canvasElement) {
      console.error('找不到画布元素')
      return
    }

    // 生成图片
    const canvas = await html2canvas(canvasElement, {
      backgroundColor: '#ffffff',
      scale: 2, // 提高清晰度
      useCORS: true,
      allowTaint: true
    })

    // 下载图片
    const link = document.createElement('a')
    link.download = `template_${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    
    console.log('图片导出成功')
  } catch (error) {
    console.error('图片导出失败:', error)
  }
}

// 打印
const printTemplate = () => {
  window.print()
}

// 打开预览页面
const openPreview = () => {
  // 准备预览数据
  const previewData = {
    components: designStore.components,
    canvasConfig: designStore.canvasConfig
  }
  
  // 将数据编码为 URL 参数
  const dataParam = encodeURIComponent(JSON.stringify(previewData))
  
  // 构建预览页面 URL
  const previewUrl = `/preview-page?data=${dataParam}`
  
  // 在新标签页中打开预览
  window.open(previewUrl, '_blank')
}

// 保持原有的预览模式切换（用于内部预览）
const togglePreviewMode = () => {
  previewMode.value = !previewMode.value
  designStore.setPreviewMode(previewMode.value)
}

// 处理缩放变化
const handleZoomChange = (value: number) => {
  designStore.updateCanvasConfig({ zoom: value })
}

// 组件挂载时检查剪贴板并启动监听
onMounted(() => {
  checkClipboard()
  startClipboardWatcher()
})
</script>

<style lang="less" scoped>
.design-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: @background-color-light;
}

.toolbar {
  height: 48px;
  padding: 0 16px;
  background: white;
  border-bottom: 1px solid @border-color;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-panel {
  width: 280px;
  background: white;
  border-right: 1px solid @border-color;
  
  :deep(.ant-tabs-nav) {
    margin: 0;
    
    .ant-tabs-nav-wrap {
      justify-content: center;
    }
    
    .ant-tabs-tab {
      margin: 0 8px;
      padding: 12px 16px;
      
      .ant-tabs-tab-btn {
        font-weight: 500;
      }
    }
  }
  
  :deep(.ant-tabs-content-holder) {
    padding: 16px;
  }
}

.canvas-area {
  flex: 1;
  background: @background-color-base;
  position: relative;
  overflow: auto;
}

.right-panel {
  width: 320px;
  background: white;
  border-left: 1px solid @border-color;
}
</style>