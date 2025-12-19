<template>
  <a-modal
    :open="visible"
    title="编辑单元格"
    width="500px"
    @ok="handleOk"
    @cancel="handleCancel"
  >
    <div class="cell-editor">
      <a-form layout="vertical">
        <a-form-item label="单元格类型">
          <a-radio-group v-model:value="cellType">
            <a-radio value="text">文本内容</a-radio>
            <a-radio value="variable">动态变量</a-radio>
            <a-radio value="barcode">条形码</a-radio>
            <a-radio value="qrcode">二维码</a-radio>
          </a-radio-group>
        </a-form-item>

        <a-form-item v-if="cellType === 'text'" label="文本内容">
          <a-textarea 
            v-model:value="textContent" 
            placeholder="可以输入固定文本和变量，如：编码：${productCode}"
            :rows="3"
          />
          <div class="variable-help">
            <span>可用变量：</span>
            <a-tag 
              v-for="variable in availableVariables" 
              :key="variable.name"
              @click="insertVariable(variable.name)"
              style="cursor: pointer; margin: 2px;"
            >
              ${{'{'}}{{ variable.name }}{{'}'}}
            </a-tag>
          </div>
        </a-form-item>

        <a-form-item v-if="cellType === 'variable'" label="选择变量">
          <a-select v-model:value="selectedVariable" placeholder="选择动态变量">
            <a-select-option v-for="variable in availableVariables" :key="variable.name" :value="variable.name">
              {{ variable.description || variable.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item v-if="cellType === 'barcode'" label="条形码设置">
          <a-form-item label="条形码内容">
            <a-input v-model:value="barcodeContent" placeholder="输入条形码内容或选择变量" />
            <div class="variable-help">
              <span>可用变量：</span>
              <a-tag 
                v-for="variable in availableVariables" 
                :key="variable.name"
                @click="setBarcodeVariable(variable.name)"
                style="cursor: pointer; margin: 2px;"
              >
                ${{'{'}}{{ variable.name }}{{'}'}}
              </a-tag>
            </div>
          </a-form-item>
          <a-form-item label="条形码格式">
            <a-select v-model:value="barcodeFormat">
              <a-select-option value="CODE128">CODE128</a-select-option>
              <a-select-option value="CODE39">CODE39</a-select-option>
              <a-select-option value="EAN13">EAN13</a-select-option>
              <a-select-option value="EAN8">EAN8</a-select-option>
              <a-select-option value="UPC">UPC</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-checkbox v-model:checked="displayValue">显示条形码文字</a-checkbox>
          </a-form-item>
        </a-form-item>

        <a-form-item v-if="cellType === 'qrcode'" label="二维码设置">
          <a-form-item label="二维码内容">
            <a-textarea 
              v-model:value="qrcodeContent" 
              placeholder="输入二维码内容或选择变量"
              :rows="2"
            />
            <div class="variable-help">
              <span>可用变量：</span>
              <a-tag 
                v-for="variable in availableVariables" 
                :key="variable.name"
                @click="setQrcodeVariable(variable.name)"
                style="cursor: pointer; margin: 2px;"
              >
                ${{'{'}}{{ variable.name }}{{'}'}}
              </a-tag>
            </div>
          </a-form-item>
          <a-form-item label="纠错级别">
            <a-select v-model:value="qrcodeErrorLevel">
              <a-select-option value="L">L (低)</a-select-option>
              <a-select-option value="M">M (中)</a-select-option>
              <a-select-option value="Q">Q (高)</a-select-option>
              <a-select-option value="H">H (最高)</a-select-option>
            </a-select>
          </a-form-item>
        </a-form-item>

        <a-form-item label="单元格样式">
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="字体大小">
                <a-input-number v-model:value="fontSize" :min="1" :max="50" :step="0.5" addon-after="mm" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="字体颜色">
                <a-input v-model:value="textColor" type="color" />
              </a-form-item>
            </a-col>
          </a-row>
        </a-form-item>

        <a-form-item v-if="cellType === 'text' || cellType === 'variable'" label="对齐方式">
          <a-radio-group v-model:value="textAlign">
            <a-radio value="left">左对齐</a-radio>
            <a-radio value="center">居中</a-radio>
            <a-radio value="right">右对齐</a-radio>
          </a-radio-group>
        </a-form-item>

        <a-form-item label="单元格合并">
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="合并行数">
                <a-input-number v-model:value="rowspan" :min="1" :max="10" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="合并列数">
                <a-input-number v-model:value="colspan" :min="1" :max="10" />
              </a-form-item>
            </a-col>
          </a-row>
        </a-form-item>
      </a-form>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useVariables } from '@/composables/useVariables'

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
const displayValue = ref(true)
const qrcodeContent = ref('')
const qrcodeErrorLevel = ref('M')
const fontSize = ref(12)
const textColor = ref('#000000')
const textAlign = ref('center')
const rowspan = ref(1)
const colspan = ref(1)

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
          displayValue.value = newData.displayValue !== false
          break
        case 'qrcode':
          qrcodeContent.value = newData.content || ''
          qrcodeErrorLevel.value = newData.qrcodeErrorLevel || 'M'
          break
      }
      
      fontSize.value = newData.fontSize || 12
      textColor.value = newData.textColor || '#000000'
      textAlign.value = newData.textAlign || 'center'
      rowspan.value = newData.rowspan || 1
      colspan.value = newData.colspan || 1
    } catch (error) {
      console.warn('解析单元格数据失败:', error)
      // 设置默认值
      cellType.value = 'text'
      textContent.value = ''
      fontSize.value = 12
      textColor.value = '#000000'
      textAlign.value = 'center'
      rowspan.value = 1
      colspan.value = 1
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
    fontSize: fontSize.value,
    textColor: textColor.value,
    textAlign: textAlign.value,
    rowspan: rowspan.value,
    colspan: colspan.value,
    // 条形码特殊属性
    barcodeFormat: barcodeFormat.value,
    displayValue: displayValue.value,
    // 二维码特殊属性
    qrcodeErrorLevel: qrcodeErrorLevel.value,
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
  .variable-help {
    margin-top: 8px;
    padding: 8px;
    background: #f5f5f5;
    border-radius: 4px;
    font-size: 12px;
  }
}
</style>