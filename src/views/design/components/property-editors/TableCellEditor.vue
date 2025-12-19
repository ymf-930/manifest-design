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
            <a-radio value="label">固定标签</a-radio>
            <a-radio value="variable">动态变量</a-radio>
            <a-radio value="mixed">混合内容</a-radio>
          </a-radio-group>
        </a-form-item>

        <a-form-item v-if="cellType === 'label'" label="标签文本">
          <a-input v-model:value="labelText" placeholder="输入固定标签文本" />
        </a-form-item>

        <a-form-item v-if="cellType === 'variable'" label="选择变量">
          <a-select v-model:value="selectedVariable" placeholder="选择动态变量">
            <a-select-option v-for="variable in availableVariables" :key="variable.name" :value="variable.name">
              {{ variable.description || variable.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item v-if="cellType === 'mixed'" label="混合内容">
          <a-textarea 
            v-model:value="mixedContent" 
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

        <a-form-item label="对齐方式">
          <a-radio-group v-model:value="textAlign">
            <a-radio value="left">左对齐</a-radio>
            <a-radio value="center">居中</a-radio>
            <a-radio value="right">右对齐</a-radio>
          </a-radio-group>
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

const cellType = ref('label')
const labelText = ref('')
const selectedVariable = ref('')
const mixedContent = ref('')
const fontSize = ref(12)
const textColor = ref('#000000')
const textAlign = ref('center')

const availableVariables = computed(() => variables.value)

// 监听 props 变化，初始化表单数据
watch(() => props.cellData, (newData) => {
  if (newData && typeof newData === 'object') {
    try {
      // 根据单元格内容判断类型
      const content = String(newData.content || '')
      if (content.includes('${') && content.includes('}')) {
        if (content.replace(/\$\{[^}]+\}/g, '').trim()) {
          cellType.value = 'mixed'
          mixedContent.value = content
        } else {
          cellType.value = 'variable'
          const match = content.match(/\$\{([^}]+)\}/)
          selectedVariable.value = match ? match[1] : ''
        }
      } else {
        cellType.value = 'label'
        labelText.value = content
      }
      
      fontSize.value = newData.fontSize || 12
      textColor.value = newData.textColor || '#000000'
      textAlign.value = newData.textAlign || 'center'
    } catch (error) {
      console.warn('解析单元格数据失败:', error)
      // 设置默认值
      cellType.value = 'label'
      labelText.value = ''
      fontSize.value = 12
      textColor.value = '#000000'
      textAlign.value = 'center'
    }
  }
}, { immediate: true })

const insertVariable = (variableName: string) => {
  const variable = `\${${variableName}}`
  mixedContent.value += variable
}

const handleOk = () => {
  let content = ''
  
  switch (cellType.value) {
    case 'label':
      content = labelText.value
      break
    case 'variable':
      content = selectedVariable.value ? `\${${selectedVariable.value}}` : ''
      break
    case 'mixed':
      content = mixedContent.value
      break
  }

  const cellData = {
    content,
    type: cellType.value,
    fontSize: fontSize.value,
    textColor: textColor.value,
    textAlign: textAlign.value,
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