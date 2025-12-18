<template>
  <div class="barcode-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="条形码内容">
        <a-input
          v-model:value="component.content"
          placeholder="请输入条形码内容"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <a-form-item label="条形码格式">
        <a-select v-model:value="component.format" @change="handleUpdate">
          <a-select-option value="CODE128">CODE128</a-select-option>
          <a-select-option value="CODE39">CODE39</a-select-option>
          <a-select-option value="EAN13">EAN13</a-select-option>
          <a-select-option value="EAN8">EAN8</a-select-option>
          <a-select-option value="UPC">UPC</a-select-option>
        </a-select>
      </a-form-item>
      
      <a-form-item>
        <a-checkbox 
          v-model:checked="component.displayValue"
          @change="handleUpdate"
        >
          显示文字
        </a-checkbox>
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

defineProps<Props>()
const emit = defineEmits<Emits>()

const handleUpdate = () => {
  emit('update')
}
</script>