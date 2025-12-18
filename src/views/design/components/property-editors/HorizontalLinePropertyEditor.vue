<template>
  <div class="horizontal-line-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="线条颜色">
        <input
          type="color"
          :value="component.strokeColor || '#000000'"
          @change="handleStrokeColorChange"
          style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
        />
      </a-form-item>
      
      <a-form-item label="线条宽度">
        <a-input-number
          v-model:value="component.strokeWidth"
          :min="0.1"
          :max="10"
          :step="0.1"
          @change="handleUpdate"
          placeholder="线条宽度(mm)"
        />
      </a-form-item>
      
      <a-form-item label="线条样式">
        <a-select v-model:value="component.strokeStyle" @change="handleUpdate">
          <a-select-option value="solid">实线</a-select-option>
          <a-select-option value="dashed">虚线</a-select-option>
          <a-select-option value="dotted">点线</a-select-option>
        </a-select>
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

const handleStrokeColorChange = (event: Event) => {
  const color = (event.target as HTMLInputElement).value
  // 同时更新两个属性以保持兼容性
  props.component.stroke = color
  props.component.strokeColor = color
  handleUpdate()
}
</script>

<style lang="less" scoped>
.horizontal-line-property-editor {
  :deep(.ant-form-item) {
    margin-bottom: 12px;
  }
}
</style>