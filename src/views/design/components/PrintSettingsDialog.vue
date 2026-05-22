<template>
  <a-modal
    v-model:open="visible"
    title="打印设置"
    width="420px"
    ok-text="开始打印"
    cancel-text="取消"
    @ok="handleConfirm"
    @cancel="handleCancel"
  >
    <a-form layout="vertical">
      <a-form-item label="打印引擎">
        <a-select
          class="print-engine-select"
          v-model:value="engineValue"
          placeholder="请选择打印引擎"
        >
          <a-select-option value="browser">浏览器</a-select-option>
          <a-select-option value="clodop">CLodop</a-select-option>
        </a-select>
      </a-form-item>

      <a-form-item v-if="engineValue === 'clodop'" label="打印模式">
        <a-select
          class="print-mode-select"
          v-model:value="modeValue"
          placeholder="请选择打印模式"
        >
          <a-select-option value="image">截图模式</a-select-option>
          <a-select-option value="native">原生模式</a-select-option>
        </a-select>
      </a-form-item>

      <a-alert
        v-else
        message="浏览器引擎固定为截图模式，无需选择打印模式"
        type="info"
        show-icon
      />
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PrintEngine, PrintMode } from 'manifest-label-print'

const props = defineProps<{
  modelValue: boolean
  printEngine: PrintEngine
  printMode: PrintMode
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:printEngine': [value: PrintEngine]
  'update:printMode': [value: PrintMode]
  confirm: []
  cancel: []
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const engineValue = computed({
  get: () => props.printEngine,
  set: (value: PrintEngine) => emit('update:printEngine', value)
})

const modeValue = computed({
  get: () => props.printMode,
  set: (value: PrintMode) => emit('update:printMode', value)
})

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
}
</script>
