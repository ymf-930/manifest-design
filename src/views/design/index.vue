<template>
  <div class="design-container">
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <!-- 左侧：文件和编辑操作 -->
      <a-space>
        <!-- 文件操作组 -->
        <a-tooltip title="新建模板">
          <a-button @click="newTemplate">
            <template #icon>
              <FileAddOutlined />
            </template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="打开模板">
          <a-button @click="openTemplate">
            <template #icon>
              <FolderOpenOutlined />
            </template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="导入JSON配置">
          <a-button @click="importJSON">
            <template #icon>
              <ImportOutlined />
            </template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="保存模板">
          <a-button @click="saveTemplate">
            <template #icon>
              <SaveOutlined />
            </template>
          </a-button>
        </a-tooltip>

        <a-divider type="vertical" />

        <!-- 编辑操作组 -->
        <a-tooltip title="撤销 (Ctrl+Z)">
          <a-button @click="undo" :disabled="!canUndo">
            <template #icon>
              <UndoOutlined />
            </template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="重做 (Ctrl+Y)">
          <a-button @click="redo" :disabled="!canRedo">
            <template #icon>
              <RedoOutlined />
            </template>
          </a-button>
        </a-tooltip>

        <a-divider type="vertical" />

        <!-- 剪贴板操作组 -->
        <a-tooltip title="复制 (Ctrl+C)">
          <a-button @click="copy" :disabled="!selectedComponent">
            <template #icon>
              <CopyOutlined />
            </template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="粘贴 (Ctrl+V)">
          <a-button @click="paste" :disabled="!clipboard">
            <template #icon>
              <SnippetsOutlined />
            </template>
          </a-button>
        </a-tooltip>
        <a-tooltip title="删除 (Delete)">
          <a-button @click="deleteSelected" :disabled="!selectedComponent" danger>
            <template #icon>
              <DeleteOutlined />
            </template>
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

        <a-divider type="vertical" />

        <span class="toolbar-label">画布尺寸：</span>
        <a-select :value="canvasSizeLabel" style="width: 180px" show-search
          @change="(value: any) => handleCanvasSizeChange(value)">
          <a-select-opt-group label="常用标签尺寸">
            <a-select-option value="label-40x30">标签 40×30mm (常用商品标签)</a-select-option>
            <a-select-option value="label-50x30">标签 50×30mm (价格标签)</a-select-option>
            <a-select-option value="label-60x40">标签 60×40mm (物流标签)</a-select-option>
            <a-select-option value="label-70x50">标签 70×50mm (大型标签)</a-select-option>
            <a-select-option value="label-100x50">标签 100×50mm (快递标签)</a-select-option>
            <a-select-option value="label-100x100">标签 100×100mm (正方形标签)</a-select-option>
          </a-select-opt-group>
          <a-select-opt-group label="热敏纸尺寸">
            <a-select-option value="thermal-40x30">热敏纸 40×30mm</a-select-option>
            <a-select-option value="thermal-50x30">热敏纸 50×30mm</a-select-option>
            <a-select-option value="thermal-60x40">热敏纸 60×40mm</a-select-option>
            <a-select-option value="thermal-80x50">热敏纸 80×50mm</a-select-option>
            <a-select-option value="thermal-100x70">热敏纸 100×70mm</a-select-option>
          </a-select-opt-group>
          <a-select-opt-group label="票据尺寸">
            <a-select-option value="receipt-58">小票 58mm (宽度)</a-select-option>
            <a-select-option value="receipt-80">小票 80mm (宽度)</a-select-option>
            <a-select-option value="ticket-100x50">门票 100×50mm</a-select-option>
            <a-select-option value="ticket-120x60">门票 120×60mm</a-select-option>
          </a-select-opt-group>
          <a-select-opt-group label="条码标签">
            <a-select-option value="barcode-40x20">条码标签 40×20mm</a-select-option>
            <a-select-option value="barcode-50x25">条码标签 50×25mm</a-select-option>
            <a-select-option value="barcode-60x30">条码标签 60×30mm</a-select-option>
            <a-select-option value="barcode-80x40">条码标签 80×40mm</a-select-option>
          </a-select-opt-group>
          <a-select-opt-group label="标准纸张">
            <a-select-option value="A4">A4 (210×297mm)</a-select-option>
            <a-select-option value="A5">A5 (148×210mm)</a-select-option>
            <a-select-option value="A6">A6 (105×148mm)</a-select-option>
          </a-select-opt-group>
          <a-select-opt-group label="其他">
            <a-select-option value="custom">自定义尺寸</a-select-option>
          </a-select-opt-group>
        </a-select>
      </a-space>

      <!-- 中间：缩放比例 -->
      <div class="toolbar-center">
        <a-tooltip title="缩放比例 (Ctrl+滚轮缩放)">
          <span>
            <span class="toolbar-label">缩放比例：</span>
            <a-select :value="zoomSelectValue" style="width: 100px" @change="(value: any) => handleZoomChange(value)">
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
          </span>
        </a-tooltip>
      </div>

      <!-- 右侧：视图和导出操作 -->
      <a-space>
        <!-- 视图控制组 -->
        <a-button @click="openPreview" type="primary">
          <template #icon>
            <EyeOutlined />
          </template>
          预览
        </a-button>

        <!-- 打印按钮 -->
        <a-tooltip title="打印模板">
          <a-button @click="printTemplate">
            <template #icon>
              <PrinterOutlined />
            </template>
            打印
          </a-button>
        </a-tooltip>

        <!-- 配置 Schema 按钮 -->
        <a-tooltip title="查看配置 Schema">
          <a-button @click="showConfigSchema">
            <template #icon>
              <CodeOutlined />
            </template>
            Schema
          </a-button>
        </a-tooltip>

        <!-- 导出操作组 -->
        <a-dropdown placement="bottomRight">
          <template #overlay>
            <a-menu @click="(info: any) => handleExport({ key: String(info.key) })">
              <a-menu-item key="json">
                <FileTextOutlined /> 导出JSON
              </a-menu-item>
              <a-menu-item key="image">
                <PictureOutlined /> 导出图片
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

        <!-- 画布右下角悬浮按钮 -->
        <div class="canvas-floating-controls">
          <a-tooltip title="清空画布" placement="left">
            <a-button danger class="floating-btn" @click="clearCanvas">
              <template #icon>
                <ClearOutlined />
              </template>
            </a-button>
          </a-tooltip>
          <a-tooltip title="适合窗口 (Ctrl + 0)" placement="left">
            <a-button @click="fitToWindow" type="default" class="floating-btn">
              <template #icon>
                <ExpandOutlined />
              </template>
            </a-button>
          </a-tooltip>
          <a-tooltip title="实际尺寸 (Ctrl + 1)" placement="left">
            <a-button @click="actualSize" type="default" class="floating-btn">
              <template #icon>
                <OneToOneOutlined />
              </template>
            </a-button>
          </a-tooltip>
        </div>
      </div>

      <!-- 右侧属性面板 -->
      <div class="right-panel">
        <PropertyPanel />
      </div>
    </div>

    <!-- 模板对话框 -->
    <TemplateDialog v-model="showTemplateDialog" />
    
    <!-- 配置 Schema 对话框 -->
    <a-modal
      v-model:open="showSchemaDialog"
      title="配置 Schema"
      :width="schemaFullscreen ? '100vw' : '800px'"
      :style="schemaFullscreen ? { top: 0, paddingBottom: 0, maxWidth: '100vw' } : {}"
      :bodyStyle="schemaFullscreen ? { height: 'calc(100vh - 110px)', padding: 0 } : { padding: 0 }"
      :footer="null"
      :closable="true"
      :maskClosable="!schemaFullscreen"
      wrapClassName="schema-modal"
    >
      <!-- 全屏按钮放在 extra 插槽 -->
      <template #extra>
        <a-tooltip :title="schemaFullscreen ? '退出全屏' : '全屏显示'">
          <a-button type="text" size="small" @click="toggleSchemaFullscreen" class="fullscreen-btn">
            <template #icon>
              <FullscreenExitOutlined v-if="schemaFullscreen" />
              <FullscreenOutlined v-else />
            </template>
          </a-button>
        </a-tooltip>
      </template>

      <div class="schema-content" :class="{ 'schema-fullscreen': schemaFullscreen }">
        <a-tabs v-model:activeKey="schemaActiveTab" :tabBarStyle="{ marginBottom: '16px' }">
          <a-tab-pane key="current" tab="当前配置">
            <div class="schema-tab-content">
              <div class="schema-code-wrapper">
                <pre class="schema-code">{{ currentConfigText }}</pre>
                <a-tooltip title="复制 JSON">
                  <a-button 
                    size="small" 
                    class="floating-copy-btn"
                    @click="copySchema(currentConfigText)"
                  >
                    <template #icon>
                      <CopyOutlined />
                    </template>
                  </a-button>
                </a-tooltip>
              </div>
            </div>
          </a-tab-pane>
          <a-tab-pane key="canvas" tab="画布配置">
            <div class="schema-tab-content">
              <div class="schema-code-wrapper">
                <pre class="schema-code">{{ canvasSchemaText }}</pre>
                <a-tooltip title="复制 JSON">
                  <a-button 
                    size="small" 
                    class="floating-copy-btn"
                    @click="copySchema(canvasSchemaText)"
                  >
                    <template #icon>
                      <CopyOutlined />
                    </template>
                  </a-button>
                </a-tooltip>
              </div>
            </div>
          </a-tab-pane>
          <a-tab-pane key="components" tab="组件配置">
            <div class="schema-tab-content">
              <div class="schema-code-wrapper">
                <pre class="schema-code">{{ componentsSchemaText }}</pre>
                <a-tooltip title="复制 JSON">
                  <a-button 
                    size="small" 
                    class="floating-copy-btn"
                    @click="copySchema(componentsSchemaText)"
                  >
                    <template #icon>
                      <CopyOutlined />
                    </template>
                  </a-button>
                </a-tooltip>
              </div>
            </div>
          </a-tab-pane>
          <a-tab-pane key="template" tab="模板配置">
            <div class="schema-tab-content">
              <div class="schema-code-wrapper">
                <pre class="schema-code">{{ templateSchemaText }}</pre>
                <a-tooltip title="复制 JSON">
                  <a-button 
                    size="small" 
                    class="floating-copy-btn"
                    @click="copySchema(templateSchemaText)"
                  >
                    <template #icon>
                      <CopyOutlined />
                    </template>
                  </a-button>
                </a-tooltip>
              </div>
            </div>
          </a-tab-pane>
        </a-tabs>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Modal, message } from 'ant-design-vue'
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
  EyeOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  ExpandOutlined,
  OneToOneOutlined,
  ClearOutlined,
  CodeOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  CloseOutlined,
  ImportOutlined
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
const showSchemaDialog = ref(false)
const schemaActiveTab = ref('current')
const schemaFullscreen = ref(false)
const previewMode = ref(false)

// 缩放比例（与 store 同步）
const zoom = computed(() => designStore.canvasConfig.zoom || 1)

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
    clipboard.value = selectedComponent.value as any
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

// 清空画布
const clearCanvas = () => {
  Modal.confirm({
    title: '确定要清空画布吗？',
    content: '此操作将删除画布上的所有组件，且无法撤销。',
    okText: '确定',
    cancelText: '取消',
    okType: 'danger',
    onOk() {
      designStore.clearCanvas()
    }
  })
}

// 画布尺寸预设配置（与 PropertyPanel 保持一致）
const canvasSizePresets: Record<string, { width: number; height: number }> = {
  // 常用标签尺寸
  'label-40x30': { width: 40, height: 30 },
  'label-50x30': { width: 50, height: 30 },
  'label-60x40': { width: 60, height: 40 },
  'label-70x50': { width: 70, height: 50 },
  'label-100x50': { width: 100, height: 50 },
  'label-100x100': { width: 100, height: 100 },

  // 热敏纸尺寸
  'thermal-40x30': { width: 40, height: 30 },
  'thermal-50x30': { width: 50, height: 30 },
  'thermal-60x40': { width: 60, height: 40 },
  'thermal-80x50': { width: 80, height: 50 },
  'thermal-100x70': { width: 100, height: 70 },

  // 票据尺寸
  'receipt-58': { width: 58, height: 100 },
  'receipt-80': { width: 80, height: 100 },
  'ticket-100x50': { width: 100, height: 50 },
  'ticket-120x60': { width: 120, height: 60 },

  // 条码标签
  'barcode-40x20': { width: 40, height: 20 },
  'barcode-50x25': { width: 50, height: 25 },
  'barcode-60x30': { width: 60, height: 30 },
  'barcode-80x40': { width: 80, height: 40 },

  // 标准纸张
  'A4': { width: 210, height: 297 },
  'A5': { width: 148, height: 210 },
  'A6': { width: 105, height: 148 }
}

// 计算当前画布尺寸标签
const canvasSizeLabel = computed(() => {
  const width = canvasConfig.value.width
  const height = canvasConfig.value.height

  // 查找匹配的预设尺寸
  for (const [key, preset] of Object.entries(canvasSizePresets)) {
    if (preset.width === width && preset.height === height) {
      return key
    }
  }

  // 如果没有匹配的预设，返回自定义
  return 'custom'
})

// 处理画布尺寸变化
const handleCanvasSizeChange = (value: any) => {
  const sizeValue = String(value || '')
  if (sizeValue === 'custom') {
    // 自定义尺寸：保持当前尺寸，用户可以在属性面板中修改
    return
  }

  const preset = canvasSizePresets[sizeValue]
  if (preset) {
    designStore.updateCanvasConfig({
      width: preset.width,
      height: preset.height
    })
    // 尺寸变化后自动调整缩放
    setTimeout(() => {
      fitToWindow()
    }, 100)
  }
}

// 缩放下拉框的回显值：根据当前 zoom 选择最近的预设值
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

// 保存模板
const saveTemplate = () => {
  showTemplateDialog.value = true
}

// 打开模板
const openTemplate = () => {
  showTemplateDialog.value = true
}

// 导入JSON配置
const importJSON = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const jsonData = JSON.parse(e.target?.result as string)
          loadJSONConfig(jsonData)
        } catch (error) {
          console.error('JSON解析失败:', error)
          message.error('JSON文件格式错误，请检查文件内容')
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

// 加载JSON配置到设计器
const loadJSONConfig = (jsonData: any) => {
  try {
    // 检查是否是导出的配置格式 { components, canvasConfig }
    if (jsonData.components && jsonData.canvasConfig) {
      // 直接使用导出的格式
      designStore.components.splice(0) // 清空现有组件
      designStore.components.push(...(jsonData.components || []))
      designStore.updateCanvasConfig(jsonData.canvasConfig)
      
      // 清除选择和历史
      designStore.selectComponent(null)
      designStore.clearMultiSelection()
      
      message.success('JSON配置导入成功')
      return
    }
    
    // 检查是否是模板格式 { name, data, ... }
    if (jsonData.data && Array.isArray(jsonData.data)) {
      // 转换模板格式为配置格式
      const templateData = {
        components: jsonData.data,
        canvasConfig: jsonData.canvasConfig || {
          width: 60,
          height: 40,
          unit: 'mm',
          zoom: 1,
          showGrid: true,
          showRuler: true
        }
      }
      loadJSONConfig(templateData)
      return
    }
    
    // 检查是否直接是组件数组
    if (Array.isArray(jsonData)) {
      const configData = {
        components: jsonData,
        canvasConfig: {
          width: 60,
          height: 40,
          unit: 'mm',
          zoom: 1,
          showGrid: true,
          showRuler: true
        }
      }
      loadJSONConfig(configData)
      return
    }
    
    // 如果都不匹配，提示格式错误
    message.error('不支持的JSON格式，请确保文件包含有效的配置数据')
    
  } catch (error) {
    console.error('加载JSON配置失败:', error)
    message.error('加载配置失败，请检查JSON格式')
  }
}

// 处理导出
const handleExport = (info: { key: string }) => {
  const key = String(info.key)
  switch (key) {
    case 'json':
      exportAsJSON()
      break
    case 'image':
      exportAsImage()
      break
  }
}

// 导出为JSON
const exportAsJSON = () => {
  const data = {
    // 添加元数据，便于识别
    _type: 'design-config',
    _version: '1.0',
    _exportTime: new Date().toISOString(),
    // 核心配置数据
    components: designStore.components,
    canvasConfig: designStore.canvasConfig,
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `design-config_${Date.now()}.json`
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
      allowTaint: true,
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
    canvasConfig: designStore.canvasConfig,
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

// 处理缩放变化（来自下拉框）
const handleZoomChange = (value: number | string) => {
  const zoomValue = typeof value === 'string' ? parseFloat(value) : value
  designStore.updateCanvasConfig({ zoom: zoomValue })
}

// 缩放控制方法
const zoomIn = () => {
  const currentZoom = zoom.value
  const newZoom = currentZoom >= 1 ? currentZoom + 0.5 : currentZoom * 1.5
  designStore.updateCanvasConfig({ zoom: Math.min(8, newZoom) })
}

const zoomOut = () => {
  const currentZoom = zoom.value
  const newZoom = currentZoom > 1 ? currentZoom - 0.5 : currentZoom / 1.5
  designStore.updateCanvasConfig({ zoom: Math.max(0.25, newZoom) })
}

// 适合窗口
const fitToWindow = () => {
  const canvasArea = document.querySelector('.canvas-area') as HTMLElement
  if (!canvasArea) return

  const containerWidth = canvasArea.clientWidth
  const containerHeight = canvasArea.clientHeight

  const optimalZoom = designStore.calculateOptimalZoom(containerWidth, containerHeight)
  designStore.updateCanvasConfig({ zoom: optimalZoom })
}

// 实际尺寸 (1:1)
const actualSize = () => {
  designStore.updateCanvasConfig({ zoom: 1 })
}

// 窗口尺寸变化处理（使用防抖）
let resizeTimer: NodeJS.Timeout | null = null
const handleWindowResize = () => {
  if (resizeTimer) {
    clearTimeout(resizeTimer)
  }
  resizeTimer = setTimeout(() => {
    fitToWindow()
  }, 200) // 200ms 防抖延迟
}

// 组件挂载时检查剪贴板并启动监听
onMounted(() => {
  checkClipboard()
  startClipboardWatcher()

  // 延迟执行适合窗口，确保 DOM 已渲染
  setTimeout(() => {
    fitToWindow()
  }, 100)

  // 监听窗口尺寸变化
  window.addEventListener('resize', handleWindowResize)
})

// 组件卸载时移除监听
onUnmounted(() => {
  if (resizeTimer) {
    clearTimeout(resizeTimer)
  }
  window.removeEventListener('resize', handleWindowResize)
})

// 显示配置 Schema
const showConfigSchema = () => {
  showSchemaDialog.value = true
  schemaFullscreen.value = false // 重置全屏状态
}

// 切换 Schema 对话框全屏状态
const toggleSchemaFullscreen = () => {
  schemaFullscreen.value = !schemaFullscreen.value
}

// 复制 Schema 内容
const copySchema = async (content: string) => {
  try {
    await navigator.clipboard.writeText(content)
    message.success('Schema 已复制到剪贴板')
  } catch (error) {
    console.error('复制失败:', error)
    // 降级方案：使用传统方法复制
    try {
      const textArea = document.createElement('textarea')
      textArea.value = content
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      message.success('Schema 已复制到剪贴板')
    } catch (fallbackError) {
      message.error('复制失败，请手动复制')
    }
  }
}

// 复制当前激活标签页的 Schema
const copyCurrentSchema = () => {
  let content = ''
  switch (schemaActiveTab.value) {
    case 'canvas':
      content = canvasSchemaText.value
      break
    case 'components':
      content = componentsSchemaText.value
      break
    case 'template':
      content = templateSchemaText.value
      break
    case 'current':
      content = currentConfigText.value
      break
  }
  copySchema(content)
}

// 画布配置 Schema
const canvasSchemaText = computed(() => {
  const schema = {
    type: 'object',
    description: '画布配置',
    properties: {
      width: {
        type: 'number',
        description: '画布宽度（单位：mm）',
        minimum: 10,
        maximum: 1000
      },
      height: {
        type: 'number',
        description: '画布高度（单位：mm）',
        minimum: 10,
        maximum: 1000
      },
      unit: {
        type: 'string',
        description: '单位',
        enum: ['mm', 'px']
      },
      zoom: {
        type: 'number',
        description: '缩放比例',
        minimum: 0.25,
        maximum: 8
      },
      showGrid: {
        type: 'boolean',
        description: '显示网格'
      },
      showRuler: {
        type: 'boolean',
        description: '显示标尺'
      }
    },
    required: ['width', 'height', 'unit', 'zoom']
  }
  return JSON.stringify(schema, null, 2)
})

// 组件配置 Schema
const componentsSchemaText = computed(() => {
  const schema = {
    type: 'array',
    description: '组件列表',
    items: {
      type: 'object',
      description: '组件配置',
      properties: {
        id: { type: 'string', description: '组件唯一标识' },
        type: { 
          type: 'string', 
          description: '组件类型',
          enum: ['text', 'image', 'barcode', 'qrcode', 'table', 'horizontal-line', 'vertical-line', 'rectangle', 'circle', 'input']
        },
        name: { type: 'string', description: '组件名称' },
        x: { type: 'number', description: 'X坐标（单位：mm）' },
        y: { type: 'number', description: 'Y坐标（单位：mm）' },
        width: { type: 'number', description: '宽度（单位：mm）' },
        height: { type: 'number', description: '高度（单位：mm）' },
        rotation: { type: 'number', description: '旋转角度' },
        opacity: { type: 'number', description: '透明度', minimum: 0, maximum: 1 },
        zIndex: { type: 'number', description: '层级' },
        locked: { type: 'boolean', description: '是否锁定' },
        visible: { type: 'boolean', description: '是否可见' }
      },
      required: ['id', 'type', 'x', 'y', 'width', 'height']
    }
  }
  return JSON.stringify(schema, null, 2)
})

// 模板配置 Schema
const templateSchemaText = computed(() => {
  const schema = {
    type: 'object',
    description: '模板配置',
    properties: {
      id: { type: 'string', description: '模板唯一标识' },
      name: { type: 'string', description: '模板名称' },
      description: { type: 'string', description: '模板描述' },
      thumbnail: { type: 'string', description: '缩略图' },
      components: {
        type: 'array',
        description: '组件列表',
        items: { type: 'object' }
      },
      canvasConfig: {
        type: 'object',
        description: '画布配置'
      },
      createdAt: { type: 'number', description: '创建时间戳' },
      updatedAt: { type: 'number', description: '更新时间戳' }
    },
    required: ['id', 'name', 'components', 'canvasConfig']
  }
  return JSON.stringify(schema, null, 2)
})

// 当前配置
const currentConfigText = computed(() => {
  const config = {
    canvasConfig: designStore.canvasConfig,
    components: designStore.components,
    componentCount: designStore.components.length
  }
  return JSON.stringify(config, null, 2)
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
  position: relative;

  .toolbar-label {
    font-size: 12px;
    color: @text-color-secondary;
    margin-right: 8px;
    white-space: nowrap;
  }
}

.toolbar-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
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
  display: flex;
  align-items: center;
  justify-content: center;
}

.canvas-floating-controls {
  position: absolute;
  bottom: 60px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 100;

  .floating-btn {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    transition: all 0.3s;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      transform: translateY(-2px);
    }
  }
}

.right-panel {
  width: 320px;
  background: white;
  border-left: 1px solid @border-color;
}

// Schema 对话框样式
:deep(.schema-modal) {
  .ant-modal {
    max-width: none;
  }
  
  .ant-modal-content {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  
  .ant-modal-header {
    flex-shrink: 0;
  }
  
  .ant-modal-body {
    flex: 1;
    overflow: hidden;
    padding: 0;
  }
}

.fullscreen-btn {
  &:hover {
    background: @background-color-light;
  }
}

.schema-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
  
  &.schema-fullscreen {
    height: calc(100vh - 110px);
  }
  
  :deep(.ant-tabs) {
    height: 100%;
    display: flex;
    flex-direction: column;
    
    .ant-tabs-nav {
      flex-shrink: 0;
      margin-bottom: 16px;
    }
    
    .ant-tabs-content-holder {
      flex: 1;
      overflow: hidden;
    }
    
    .ant-tabs-content {
      height: 100%;
    }
    
    .ant-tabs-tabpane {
      height: 100%;
      overflow: hidden;
    }
  }
  
  .schema-tab-content {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  
  .schema-code-wrapper {
    flex: 1;
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 0;
    
    .floating-copy-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      z-index: 10;
      opacity: 0.8;
      transition: opacity 0.2s;
      
      &:hover {
        opacity: 1;
      }
    }
  }
  
  .schema-code {
    flex: 1;
    background: #f6f8fa;
    border: 1px solid #e1e4e8;
    border-radius: 6px;
    padding: 16px;
    padding-top: 40px; // 为悬浮按钮留出空间
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    font-size: 12px;
    line-height: 1.5;
    color: #24292e;
    overflow: auto;
    white-space: pre;
    margin: 0;
    min-height: 0;
    
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    
    &::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 4px;
    }
    
    &::-webkit-scrollbar-thumb {
      background: #888;
      border-radius: 4px;
      
      &:hover {
        background: #555;
      }
    }
  }
}
</style>
