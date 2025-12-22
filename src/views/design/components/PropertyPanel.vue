<template>
  <div class="property-panel">
    <div v-if="!selectedComponent" class="canvas-settings">
      <a-collapse v-model:activeKey="canvasActiveKeys" ghost>
        <a-collapse-panel key="canvas" header="画布设置">
          <a-form layout="vertical" size="small">
            <a-form-item label="页面尺寸">
              <a-select v-model:value="pageSize" @change="handlePageSizeChange" show-search>
                <a-select-opt-group label="常用标签尺寸">
                  <a-select-option value="label-40x30">标签 40×30mm (常用商品标签)</a-select-option>
                  <a-select-option value="label-50x30">标签 50×30mm (价格标签)</a-select-option>
                  <a-select-option value="label-60x40">标签 60×40mm (物流标签)</a-select-option>
                  <a-select-option value="label-70x50">标签 70×50mm (大型标签)</a-select-option>
                  <a-select-option value="label-75x50">标签 75×50mm (收货标签)</a-select-option>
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
            </a-form-item>
            
            <a-row :gutter="8">
              <a-col :span="12">
                <a-form-item label="宽度(mm)">
                  <a-input-number
                    v-model:value="canvasConfig.width"
                    :min="10"
                    :max="1000"
                    style="width: 100%;"
                    @change="updateCanvasConfig"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="高度(mm)">
                  <a-input-number
                    v-model:value="canvasConfig.height"
                    :min="10"
                    :max="1000"
                    style="width: 100%;"
                    @change="updateCanvasConfig"
                  />
                </a-form-item>
              </a-col>
            </a-row>
            
            <a-form-item label="显示选项">
              <a-space direction="vertical">
                <a-checkbox 
                  v-model:checked="canvasConfig.showGrid"
                  @change="updateCanvasConfig"
                >
                  显示网格
                </a-checkbox>
                <a-checkbox 
                  v-model:checked="canvasConfig.showRuler"
                  @change="updateCanvasConfig"
                >
                  显示标尺
                </a-checkbox>
                <a-checkbox 
                  v-model:checked="canvasConfig.showGuides"
                  @change="updateCanvasConfig"
                >
                  显示参考线
                </a-checkbox>
              </a-space>
            </a-form-item>

            <!-- 样式系统信息 -->
            <a-form-item label="样式系统">
              <div class="style-system-info">
                <div class="size-level">
                  <span class="label">尺寸等级：</span>
                  <a-tag :color="getSizeLevelColor(canvasSizeLevel)">
                    {{ getSizeLevelName(canvasSizeLevel) }}
                  </a-tag>
                </div>
                <div class="style-preview">
                  <div class="preview-item">
                    <span class="preview-label">文字大小：</span>
                    <span class="preview-value">{{ styleConfig.text.fontSize }}mm</span>
                  </div>
                  <div class="preview-item">
                    <span class="preview-label">边框粗细：</span>
                    <span class="preview-value">{{ styleConfig.input.borderWidth }}mm</span>
                  </div>
                </div>
              </div>
            </a-form-item>

          </a-form>
        </a-collapse-panel>
      </a-collapse>
    </div>
    
    <div v-else class="property-content">
      <a-collapse v-model:activeKey="activeKeys" ghost>
        <!-- 基础属性 -->
        <a-collapse-panel key="basic" header="基础属性">
          <a-form layout="vertical" size="small">
            <!-- 组件信息 -->
            <a-form-item label="组件ID" style="margin-bottom: 8px;">
              <a-input 
                :value="selectedComponent.id" 
                disabled 
              />
            </a-form-item>
            
            <a-form-item label="组件名称" style="margin-bottom: 12px;">
              <a-input
                v-model:value="selectedComponent.name"
                size="small"
                placeholder="输入组件名称"
                @change="updateComponent"
              />
            </a-form-item>
            
            <!-- 位置和尺寸 -->
            <a-row :gutter="8">
              <a-col :span="12">
                <a-form-item label="X坐标">
                  <a-input-number
                    v-model:value="selectedComponent.x"
                    :min="0"
                    :max="canvasConfig.width - selectedComponent.width"
                    :step="0.1"
                    size="small"
                    style="width: 100%;"
                    @change="updateComponent"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="Y坐标">
                  <a-input-number
                    v-model:value="selectedComponent.y"
                    :min="0"
                    :max="canvasConfig.height - selectedComponent.height"
                    :step="0.1"
                    size="small"
                    style="width: 100%;"
                    @change="updateComponent"
                  />
                </a-form-item>
              </a-col>
            </a-row>
            
            <a-row :gutter="8">
              <a-col :span="12">
                <a-form-item label="宽度">
                  <a-input-number
                    v-model:value="selectedComponent.width"
                    :min="1"
                    :step="0.1"
                    size="small"
                    style="width: 100%;"
                    @change="updateComponent"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="高度">
                  <a-input-number
                    v-model:value="selectedComponent.height"
                    :min="1"
                    :step="0.1"
                    size="small"
                    style="width: 100%;"
                    @change="updateComponent"
                  />
                </a-form-item>
              </a-col>
            </a-row>
            
            <a-form-item label="旋转角度">
              <a-slider
                v-model:value="selectedComponent.rotation"
                :min="-180"
                :max="180"
                :step="1"
                @change="updateComponent"
              />
            </a-form-item>
            
            <a-form-item label="透明度">
              <a-slider
                v-model:value="selectedComponent.opacity"
                :min="0"
                :max="1"
                :step="0.01"
                @change="updateComponent"
              />
            </a-form-item>
          </a-form>
        </a-collapse-panel>
        
        <!-- 样式属性 -->
        <a-collapse-panel key="style" header="样式属性">
          <component 
            :is="getPropertyEditor(selectedComponent.type)"
            :component="selectedComponent"
            @update="updateComponent"
          />
        </a-collapse-panel>
      </a-collapse>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDesignStore } from '@/stores'
import { useCanvasStyleSystem } from '@/composables/useCanvasStyleSystem'
import { debounce } from '@/utils'
import TextPropertyEditor from './property-editors/TextPropertyEditor.vue'
import DatePropertyEditor from './property-editors/DatePropertyEditor.vue'
import PricePropertyEditor from './property-editors/PricePropertyEditor.vue'
import InputPropertyEditor from './property-editors/InputPropertyEditor.vue'
import ImagePropertyEditor from './property-editors/ImagePropertyEditor.vue'
import BarcodePropertyEditor from './property-editors/BarcodePropertyEditor.vue'
import QrcodePropertyEditor from './property-editors/QrcodePropertyEditor.vue'
import TablePropertyEditor from './property-editors/TablePropertyEditor.vue'
import HorizontalLinePropertyEditor from './property-editors/HorizontalLinePropertyEditor.vue'
import VerticalLinePropertyEditor from './property-editors/VerticalLinePropertyEditor.vue'
import RectanglePropertyEditor from './property-editors/RectanglePropertyEditor.vue'
import CirclePropertyEditor from './property-editors/CirclePropertyEditor.vue'

const designStore = useDesignStore()
const { canvasSizeLevel, styleConfig } = useCanvasStyleSystem()
const activeKeys = ref(['basic', 'style'])
const canvasActiveKeys = ref(['canvas'])
const pageSize = ref('label-75x50') // 默认使用收货标签尺寸

// 计算属性
const selectedComponent = computed(() => designStore.selectedComponent)
const canvasConfig = computed(() => designStore.canvasConfig)

// 样式系统相关方法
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

// 属性编辑器映射
const editorMap: Record<string, any> = {
  text: TextPropertyEditor,
  date: DatePropertyEditor,
  price: PricePropertyEditor,
  input: InputPropertyEditor,
  image: ImagePropertyEditor,
  barcode: BarcodePropertyEditor,
  qrcode: QrcodePropertyEditor,
  table: TablePropertyEditor,
  'horizontal-line': HorizontalLinePropertyEditor,
  'vertical-line': VerticalLinePropertyEditor,
  rectangle: RectanglePropertyEditor,
  circle: CirclePropertyEditor
}

// 获取属性编辑器
const getPropertyEditor = (type: string) => {
  return editorMap[type] || TextPropertyEditor
}

// 立即更新组件（用于实时预览）
const updateComponentImmediate = () => {
  if (selectedComponent.value) {
    designStore.updateComponentTemp(selectedComponent.value.id, {
      ...selectedComponent.value
    })
  }
}

// 防抖更新组件（用于记录历史）
const updateComponentDebounced = debounce(() => {
  if (selectedComponent.value) {
    designStore.updateComponent(selectedComponent.value.id, {
      ...selectedComponent.value
    })
  }
}, 500) // 500ms 防抖

// 更新组件（组合立即更新和防抖更新）
const updateComponent = () => {
  updateComponentImmediate() // 立即更新视图
  updateComponentDebounced() // 防抖记录历史
}

// 更新画布配置
const updateCanvasConfig = () => {
  designStore.updateCanvasConfig({
    ...canvasConfig.value
  })
}

// 处理页面尺寸变化
const handlePageSizeChange = (value: any) => {
  const size = value as string
  if (!size || typeof size !== 'string') return
  const sizes: Record<string, { width: number; height: number }> = {
    // 常用标签尺寸
    'label-40x30': { width: 40, height: 30 },
    'label-50x30': { width: 50, height: 30 },
    'label-60x40': { width: 60, height: 40 },
    'label-70x50': { width: 70, height: 50 },
    'label-75x50': { width: 75, height: 50 },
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
    A4: { width: 210, height: 297 },
    A5: { width: 148, height: 210 },
    A6: { width: 105, height: 148 }
  }
  
  if (sizes[size]) {
    designStore.updateCanvasConfig(sizes[size])
  }
}
</script>

<style lang="less" scoped>
.property-panel {
  height: 100%;
  padding: 16px;
  overflow-y: auto;
  
  .no-selection {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .property-content {
    :deep(.ant-form-item) {
      margin-bottom: 10px;
      
      // 紧凑布局的表单项
      &:has(.ant-input-number),
      &:has(.ant-select),
      &:has(.ant-slider) {
        margin-bottom: 8px;
      }
    }
    
    :deep(.ant-form-item-label) {
      padding-bottom: 2px;
      
      > label {
        font-size: 12px;
        color: @text-color-secondary;
        font-weight: 500;
      }
    }
    
    // 优化颜色选择器的布局
    :deep(input[type="color"]) {
      cursor: pointer;
      
      &:hover {
        border-color: @primary-color;
      }
    }
    
    // 优化滑块的间距
    :deep(.ant-slider) {
      margin: 8px 0;
    }
    
    // 优化行间距
    :deep(.ant-row) {
      margin-bottom: 8px;
    }
  }
}

// 样式系统信息样式
.style-system-info {
  .size-level {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
    
    .label {
      font-size: 12px;
      color: @text-color-secondary;
      margin-right: 8px;
    }
  }
  
  .style-preview {
    background: @background-color-light;
    border-radius: 4px;
    padding: 8px;
    
    .preview-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .preview-label {
        font-size: 11px;
        color: @text-color-secondary;
      }
      
      .preview-value {
        font-size: 11px;
        font-weight: 500;
        color: @primary-color;
      }
    }
  }
}
</style>