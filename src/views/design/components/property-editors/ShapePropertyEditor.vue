<template>
  <div class="shape-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="填充颜色">
        <a-row :gutter="8">
          <a-col :span="12">
            <input
              type="color"
              v-model="component.fill"
              @change="handleUpdate"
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
          v-model="component.stroke"
          @change="handleUpdate"
          style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
        />
      </a-form-item>
      
      <a-form-item label="边框宽度">
        <a-input-number
          v-model:value="component.strokeWidth"
          :min="0"
          :max="10"
          :step="0.5"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <a-form-item v-if="component.type === 'horizontal-line' || component.type === 'vertical-line'" label="线条样式">
        <a-select v-model:value="component.strokeStyle" @change="handleUpdate">
          <a-select-option value="solid">实线</a-select-option>
          <a-select-option value="dashed">虚线</a-select-option>
          <a-select-option value="dotted">点线</a-select-option>
        </a-select>
      </a-form-item>
      
      <a-form-item v-if="component.type === 'rectangle'" label="圆角">
        <a-input-number
          v-model:value="component.borderRadius"
          :min="0"
          :max="50"
          :step="1"
          @change="handleUpdate"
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

const clearFill = () => {
  props.component.fill = 'transparent'
  handleUpdate()
}
</script>