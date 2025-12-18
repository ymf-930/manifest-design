<template>
  <div class="qrcode-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="二维码内容">
        <a-textarea
          v-model:value="component.content"
          :rows="3"
          placeholder="请输入二维码内容"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <a-form-item label="纠错级别">
        <a-select v-model:value="component.errorCorrectionLevel" @change="handleUpdate">
          <a-select-option value="L">低 (7%)</a-select-option>
          <a-select-option value="M">中 (15%)</a-select-option>
          <a-select-option value="Q">较高 (25%)</a-select-option>
          <a-select-option value="H">高 (30%)</a-select-option>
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

defineProps<Props>()
const emit = defineEmits<Emits>()

const handleUpdate = () => {
  emit('update')
}
</script>