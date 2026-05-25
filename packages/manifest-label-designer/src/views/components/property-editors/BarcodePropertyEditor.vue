<template>
  <div class="barcode-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="条形码内容">
        <a-input
          v-model:value="localComponent.content"
          placeholder="请输入条形码内容"
          @change="updateComponent"
        />
      </a-form-item>
      
      <a-form-item label="条形码格式">
        <a-select v-model:value="localComponent.barcodeType" @change="updateComponent">
          <a-select-option value="CODE128">CODE128</a-select-option>
          <a-select-option value="CODE39">CODE39</a-select-option>
          <a-select-option value="EAN13">EAN13</a-select-option>
          <a-select-option value="EAN8">EAN8</a-select-option>
          <a-select-option value="UPC">UPC</a-select-option>
        </a-select>
      </a-form-item>
      
      <a-form-item>
        <a-checkbox 
          v-model:checked="localComponent.showText"
          @change="updateComponent"
        >
          显示文字
        </a-checkbox>
      </a-form-item>

      <a-form-item label="字体大小" v-if="localComponent.showText">
        <a-input-number
          v-model:value="localComponent.fontSize"
          :min="1"
          :max="20"
          :step="0.5"
          addon-after="mm"
          @change="updateComponent"
        />
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useDesignStore } from '@/stores'

interface Props {
  component: any
}

const props = defineProps<Props>()
const designStore = useDesignStore()

// 本地组件数据
const localComponent = ref({
  content: '',
  barcodeType: 'CODE128',
  showText: true,
  fontSize: 6
})

// 初始化本地组件数据
const initLocalComponent = () => {
  if (props.component) {
    try {
      localComponent.value = {
        content: props.component.content || '',
        barcodeType: props.component.barcodeType || props.component.format || 'CODE128',
        showText: props.component.showText !== false && props.component.displayValue !== false,
        fontSize: props.component.fontSize || 6
      }
    } catch (error) {
      console.warn('初始化条形码组件数据失败:', error)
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
        barcodeType: localComponent.value.barcodeType,
        format: localComponent.value.barcodeType, // 兼容旧属性名
        showText: localComponent.value.showText,
        displayValue: localComponent.value.showText, // 兼容旧属性名
        fontSize: localComponent.value.fontSize
      }
      designStore.updateComponent(props.component.id, updateData)
    }
  } catch (error) {
    console.warn('更新条形码组件失败:', error)
  }
}
</script>