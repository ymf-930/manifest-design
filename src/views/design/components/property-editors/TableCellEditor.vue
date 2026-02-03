<template>
  <a-modal
    :open="visible"
    title="编辑单元格"
    width="600px"
    @ok="handleOk"
    @cancel="handleCancel"
  >
    <div class="cell-editor">
      <a-form layout="vertical">
        <!-- 单元格类型选择 -->
        <div class="form-section">
          <h4 class="section-title">单元格类型</h4>
          <a-radio-group v-model:value="cellType" class="type-selector">
            <a-radio-button value="text">文本内容</a-radio-button>
            <a-radio-button value="variable">动态变量</a-radio-button>
            <a-radio-button value="barcode">条形码</a-radio-button>
            <a-radio-button value="qrcode">二维码</a-radio-button>
          </a-radio-group>
        </div>

        <!-- 内容设置 -->
        <div class="form-section">
          <h4 class="section-title">内容设置</h4>
          
          <!-- 文本内容 -->
          <div v-if="cellType === 'text'" class="content-group">
            <a-form-item label="文本内容">
              <a-textarea 
                v-model:value="textContent" 
                placeholder="可以输入固定文本和变量，如：编码：${productCode}"
                :rows="3"
              />
            </a-form-item>
            <div class="variable-help">
              <div class="variable-help-title">可用变量（点击插入）：</div>
              <div class="variable-tags">
                <a-tag 
                  v-for="variable in availableVariables" 
                  :key="variable.name"
                  @click="insertVariable(variable.name)"
                  class="variable-tag"
                >
                  ${{'{'}}{{ variable.name }}{{'}'}}
                </a-tag>
              </div>
            </div>
          </div>

          <!-- 动态变量 -->
          <div v-if="cellType === 'variable'" class="content-group">
            <a-form-item label="选择变量">
              <a-select v-model:value="selectedVariable" placeholder="选择动态变量" size="large">
                <a-select-option v-for="variable in availableVariables" :key="variable.name" :value="variable.name">
                  {{ variable.description || variable.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </div>

          <!-- 条形码设置 -->
          <div v-if="cellType === 'barcode'" class="content-group">
            <a-form-item label="条形码内容">
              <a-input v-model:value="barcodeContent" placeholder="输入条形码内容或选择变量" size="large" />
            </a-form-item>
            <div class="variable-help">
              <div class="variable-help-title">可用变量（点击选择）：</div>
              <div class="variable-tags">
                <a-tag 
                  v-for="variable in availableVariables" 
                  :key="variable.name"
                  @click="setBarcodeVariable(variable.name)"
                  class="variable-tag"
                >
                  ${{'{'}}{{ variable.name }}{{'}'}}
                </a-tag>
              </div>
            </div>
            <a-row :gutter="16" class="barcode-options">
              <a-col :span="12">
                <a-form-item label="条形码格式">
                  <a-select v-model:value="barcodeFormat">
                    <a-select-option 
                      v-for="format in BARCODE_FORMAT_OPTIONS" 
                      :key="format.value" 
                      :value="format.value"
                      :title="format.description"
                    >
                      {{ format.label }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item label="高度">
                  <a-input-number 
                    v-model:value="barcodeHeight" 
                    :min="10" 
                    :max="100" 
                    :step="1" 
                    addon-after="px"
                    style="width: 100%"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item label=" " class="checkbox-item">
                  <a-checkbox v-model:checked="displayValue">显示文字</a-checkbox>
                </a-form-item>
              </a-col>
            </a-row>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item label="条宽度">
                  <a-input-number 
                    v-model:value="barcodeWidth" 
                    :min="0.5" 
                    :max="5" 
                    :step="0.1" 
                    addon-after="px"
                    style="width: 100%"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </div>

          <!-- 二维码设置 -->
          <div v-if="cellType === 'qrcode'" class="content-group">
            <a-form-item label="二维码内容">
              <a-textarea 
                v-model:value="qrcodeContent" 
                placeholder="输入二维码内容或选择变量"
                :rows="2"
              />
            </a-form-item>
            <div class="variable-help">
              <div class="variable-help-title">可用变量（点击选择）：</div>
              <div class="variable-tags">
                <a-tag 
                  v-for="variable in availableVariables" 
                  :key="variable.name"
                  @click="setQrcodeVariable(variable.name)"
                  class="variable-tag"
                >
                  ${{'{'}}{{ variable.name }}{{'}'}}
                </a-tag>
              </div>
            </div>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item label="纠错级别">
                  <a-select v-model:value="qrcodeErrorLevel">
                    <a-select-option 
                      v-for="level in QRCODE_ERROR_LEVEL_OPTIONS" 
                      :key="level.value" 
                      :value="level.value"
                      :title="level.description"
                    >
                      {{ level.label }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="尺寸">
                  <a-input-number 
                    v-model:value="qrcodeSize" 
                    :min="20" 
                    :max="200" 
                    :step="5" 
                    addon-after="px"
                    style="width: 100%"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </div>
        </div>

        <!-- 样式设置 -->
        <div class="form-section">
          <h4 class="section-title">样式设置</h4>
          <a-row :gutter="16">
            <a-col :span="8">
              <a-form-item label="字体大小">
                <a-input-number 
                  v-model:value="fontSize" 
                  :min="1" 
                  :max="50" 
                  :step="0.5" 
                  addon-after="mm"
                  style="width: 100%"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="字体颜色">
                <a-input v-model:value="textColor" type="color" style="width: 100%" />
              </a-form-item>
            </a-col>
            <a-col :span="8" v-if="cellType === 'text' || cellType === 'variable'">
              <a-form-item label="对齐方式">
                <a-select v-model:value="textAlign" style="width: 100%">
                  <a-select-option 
                    v-for="align in TEXT_ALIGN_OPTIONS" 
                    :key="align.value" 
                    :value="align.value"
                  >
                    {{ align.label }}
                  </a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
          </a-row>
        </div>
      </a-form>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useVariables } from '@/composables/useVariables'
import { BARCODE_FORMAT_OPTIONS, QRCODE_ERROR_LEVEL_OPTIONS, TEXT_ALIGN_OPTIONS } from '@/constants'

interface Props {
  visible: boolean
  cellData: any
  rowIndex: number
  colIndex: number
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'save', data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { variables } = useVariables()

const cellType = ref('text')
const textContent = ref('')
const selectedVariable = ref('')
const barcodeContent = ref('')
const barcodeFormat = ref('CODE128')
const barcodeHeight = ref(15)
const barcodeWidth = ref(1.5)
const displayValue = ref(true)
const qrcodeContent = ref('')
const qrcodeErrorLevel = ref('M')
const qrcodeSize = ref(60)
const fontSize = ref(12)
const textColor = ref('#000000')
const textAlign = ref('center')


const availableVariables = computed(() => variables.value)

// 监听 props 变化，初始化表单数据
watch(() => props.cellData, (newData) => {
  if (newData && typeof newData === 'object') {
    try {
      cellType.value = newData.type || 'text'
      
      switch (cellType.value) {
        case 'text':
          textContent.value = newData.content || ''
          break
        case 'variable':
          const match = (newData.content || '').match(/\$\{([^}]+)\}/)
          selectedVariable.value = match ? match[1] : ''
          break
        case 'barcode':
          barcodeContent.value = newData.content || ''
          barcodeFormat.value = newData.barcodeFormat || 'CODE128'
          barcodeHeight.value = Number(newData.barcodeHeight) || 15
          barcodeWidth.value = Number(newData.barcodeWidth) || 1.5
          displayValue.value = newData.displayValue !== false
          break
        case 'qrcode':
          qrcodeContent.value = newData.content || ''
          qrcodeErrorLevel.value = newData.qrcodeErrorLevel || 'M'
          qrcodeSize.value = Number(newData.qrcodeSize) || 60
          break
      }
      
      fontSize.value = newData.fontSize || 12
      textColor.value = newData.textColor || '#000000'
      textAlign.value = newData.textAlign || 'center'
    } catch (error) {
      console.warn('解析单元格数据失败:', error)
      // 设置默认值
      cellType.value = 'text'
      textContent.value = ''
      fontSize.value = 12
      textColor.value = '#000000'
      textAlign.value = 'center'
    }
  }
}, { immediate: true })

const insertVariable = (variableName: string) => {
  const variable = `\${${variableName}}`
  textContent.value += variable
}

const setBarcodeVariable = (variableName: string) => {
  barcodeContent.value = `\${${variableName}}`
}

const setQrcodeVariable = (variableName: string) => {
  qrcodeContent.value = `\${${variableName}}`
}

const handleOk = () => {
  let content = ''
  
  switch (cellType.value) {
    case 'text':
      content = textContent.value
      break
    case 'variable':
      content = selectedVariable.value ? `\${${selectedVariable.value}}` : ''
      break
    case 'barcode':
      content = barcodeContent.value
      break
    case 'qrcode':
      content = qrcodeContent.value
      break
  }

  const cellData = {
    content,
    type: cellType.value,
    fontSize: Number(fontSize.value) || 12,
    textColor: textColor.value,
    textAlign: textAlign.value,
    // 保留原有的合并信息
    rowspan: props.cellData?.rowspan || 1,
    colspan: props.cellData?.colspan || 1,
    // 条形码特殊属性 - 确保数值类型
    barcodeFormat: barcodeFormat.value,
    barcodeHeight: Number(barcodeHeight.value) || 15,
    barcodeWidth: Number(barcodeWidth.value) || 1.5,
    displayValue: displayValue.value,
    // 二维码特殊属性 - 确保数值类型
    qrcodeErrorLevel: qrcodeErrorLevel.value,
    qrcodeSize: Number(qrcodeSize.value) || 60,
    rowIndex: props.rowIndex,
    colIndex: props.colIndex
  }

  emit('save', cellData)
  emit('update:visible', false)
}

const handleCancel = () => {
  emit('update:visible', false)
}
</script>

<style lang="less" scoped>
.cell-editor {
  max-height: 70vh;
  overflow-y: auto;
  padding: 4px;

  .form-section {
    margin-bottom: 24px;
    padding: 16px;
    background: #fafafa;
    border-radius: 8px;
    border: 1px solid #f0f0f0;

    &:last-child {
      margin-bottom: 0;
    }

    .section-title {
      margin: 0 0 16px 0;
      font-size: 14px;
      font-weight: 600;
      color: #262626;
      border-bottom: 2px solid #1890ff;
      padding-bottom: 8px;
    }
  }

  .type-selector {
    display: flex;
    width: 100%;

    :deep(.ant-radio-button-wrapper) {
      flex: 1;
      text-align: center;
    }
  }

  .content-group {
    .ant-form-item {
      margin-bottom: 16px;
    }
  }

  .variable-help {
    margin-top: 12px;
    padding: 12px;
    background: #fff;
    border-radius: 6px;
    border: 1px solid #e8e8e8;

    .variable-help-title {
      font-size: 12px;
      color: #595959;
      margin-bottom: 8px;
      font-weight: 500;
    }

    .variable-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .variable-tag {
      cursor: pointer;
      transition: all 0.2s;
      font-family: 'Courier New', monospace;
      
      &:hover {
        background: #1890ff;
        color: #fff;
        border-color: #1890ff;
        transform: translateY(-1px);
      }
    }
  }

  .barcode-options {
    margin-top: 16px;

    .checkbox-item {
      display: flex;
      align-items: flex-end;
      height: 100%;
      
      :deep(.ant-form-item-control-input) {
        min-height: auto;
      }
    }
  }

  .setting-group {
    margin-bottom: 20px;

    &:last-child {
      margin-bottom: 0;
    }

    .group-label {
      font-size: 13px;
      font-weight: 500;
      color: #595959;
      margin-bottom: 12px;
      padding-left: 8px;
      border-left: 3px solid #1890ff;
    }

    .help-text {
      font-size: 11px;
      color: #8c8c8c;
      margin-top: 4px;
      line-height: 1.2;
    }
  }

  // 优化表单项间距
  .ant-form-item {
    margin-bottom: 12px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  // 优化输入框样式
  :deep(.ant-input),
  :deep(.ant-input-number),
  :deep(.ant-select-selector),
  :deep(.ant-input-textarea) {
    border-radius: 6px;
  }

  // 优化颜色选择器
  :deep(input[type="color"]) {
    height: 32px;
    border-radius: 6px;
    cursor: pointer;
  }
}

// 滚动条样式
.cell-editor::-webkit-scrollbar {
  width: 6px;
}

.cell-editor::-webkit-scrollbar-track {
  background: #f0f0f0;
  border-radius: 3px;
}

.cell-editor::-webkit-scrollbar-thumb {
  background: #bfbfbf;
  border-radius: 3px;

  &:hover {
    background: #999;
  }
}
</style>