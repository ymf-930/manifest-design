<template>
  <div class="rectangle-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="填充颜色">
        <a-row :gutter="8">
          <a-col :span="12">
            <input
              type="color"
              :value="component.fill || 'transparent'"
              @change="handleFillColorChange"
              style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
            />
          </a-col>
          <a-col :span="12">
            <a-button size="small" @click="clearFill">透明</a-button>
          </a-col>
        </a-row>
      </a-form-item>
      
      <a-form-item label="边框颜色">
        <input
          type="color"
          :value="component.stroke || '#000000'"
          @change="handleStrokeColorChange"
          style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
        />
      </a-form-item>
      
      <a-form-item label="边框宽度">
        <a-input-number
          v-model:value="component.strokeWidth"
          :min="0"
          :max="10"
          :step="0.1"
          @change="handleUpdate"
          placeholder="边框宽度(mm)"
        />
      </a-form-item>
      
      <a-form-item label="圆角">
        <a-input-number
          v-model:value="component.borderRadius"
          :min="0"
          :max="50"
          :step="1"
          @change="handleUpdate"
          placeholder="圆角半径(mm)"
        />
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
interface Props {
  component: any
}

interface Emits {
  (e: 'update'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const handleUpdate = () => {
  emit('update')
}

const handleFillColorChange = (event: Event) => {
  const color = (event.target as HTMLInputElement).value
  props.component.fill = color
  handleUpdate()
}

const handleStrokeColorChange = (event: Event) => {
  const color = (event.target as HTMLInputElement).value
  props.component.stroke = color
  props.component.strokeColor = color
  handleUpdate()
}

const clearFill = () => {
  props.component.fill = 'transparent'
  handleUpdate()
}
</script>

<style lang="less" scoped>
.rectangle-property-editor {
  :deep(.ant-form-item) {
    margin-bottom: 12px;
  }
}
</style>