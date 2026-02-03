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
      
      <a-row :gutter="8">
        <a-col :span="12">
          <a-form-item label="线条宽度">
            <a-input-number
              v-model:value="component.strokeWidth"
              :min="0.1"
              :max="10"
              :step="0.1"
              addon-after="mm"
              style="width: 100%;"
              @change="handleUpdate"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="线条样式">
            <a-select v-model:value="component.strokeStyle" style="width: 100%;" @change="handleUpdate">
              <a-select-option 
                v-for="style in STROKE_STYLE_OPTIONS" 
                :key="style.value" 
                :value="style.value"
              >
                {{ style.label }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { STROKE_STYLE_OPTIONS } from '@/constants'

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