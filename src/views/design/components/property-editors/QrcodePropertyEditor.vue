<template>
  <div class="qrcode-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="二维码内容">
        <a-textarea
          v-model:value="localComponent.content"
          :rows="3"
          placeholder="请输入二维码内容"
          @change="updateComponent"
        />
      </a-form-item>
      
      <a-form-item label="纠错级别">
        <a-select v-model:value="localComponent.errorLevel" @change="updateComponent">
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

      <a-form-item label="边距">
        <a-input-number
          v-model:value="localComponent.margin"
          :min="0"
          :max="10"
          :step="1"
          addon-after="px"
          @change="updateComponent"
        />
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useDesignStore } from '@/stores'
import { QRCODE_ERROR_LEVEL_OPTIONS } from '@/constants'

interface Props {
  component: any
}

const props = defineProps<Props>()
const designStore = useDesignStore()

// 本地组件数据
const localComponent = ref({
  content: '',
  errorLevel: 'M',
  margin: 1
})

// 初始化本地组件数据
const initLocalComponent = () => {
  if (props.component) {
    try {
      localComponent.value = {
        content: props.component.content || '',
        errorLevel: props.component.errorLevel || props.component.errorCorrectionLevel || 'M',
        margin: props.component.margin || 1
      }
    } catch (error) {
      console.warn('初始化二维码组件数据失败:', error)
    }
  }
}

// 监听组件变化
watch(() => props.component, (newComponent) => {
  if (newComponent) {
    initLocalComponent()
  }
}, { immediate: true })

// 更新组件
const updateComponent = () => {
  try {
    if (props.component && props.component.id) {
      // 同时更新新旧属性名称以保持兼容性
      const updateData = {
        content: localComponent.value.content,
        errorLevel: localComponent.value.errorLevel,
        errorCorrectionLevel: localComponent.value.errorLevel, // 兼容旧属性名
        margin: localComponent.value.margin
      }
      designStore.updateComponent(props.component.id, updateData)
    }
  } catch (error) {
    console.warn('更新二维码组件失败:', error)
  }
}
</script>