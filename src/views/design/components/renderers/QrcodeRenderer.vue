<template>
  <div class="qrcode-renderer">
    <div v-if="designStore.previewMode && props.component.content && props.component.content.includes('${')" class="variable-placeholder">
      {{ props.component.content }}
    </div>
    <canvas v-else ref="canvasRef" :style="canvasStyle"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed, nextTick } from 'vue'
import QRCode from 'qrcode'
import { useVariables } from '@/composables/useVariables'
import { useDesignStore } from '@/stores'

interface Props {
  component: any
}

const props = defineProps<Props>()
const canvasRef = ref<HTMLCanvasElement>()
const { parseVariableText } = useVariables()
const designStore = useDesignStore()

const canvasStyle = computed(() => {
  // 计算显示尺寸（不使用高分辨率缩放）
  const componentSize = Math.min(props.component.width, props.component.height)
  const displaySize = componentSize * 3.78 // 1mm ≈ 3.78px
  
  return {
    width: `${displaySize}px`,
    height: `${displaySize}px`,
    maxWidth: '100%',
    maxHeight: '100%'
  }
})

const generateQRCode = async () => {
  if (!canvasRef.value) return
  
  // 如果是编辑模式且包含变量，不生成二维码
  if (designStore.previewMode && props.component.content && props.component.content.includes('${')) {
    return
  }
  
  try {
    // 根据预览模式决定显示内容
    let content: string
    console.log('QrcodeRenderer - previewMode:', designStore.previewMode)
    console.log('QrcodeRenderer - original content:', props.component.content)
    
    if (designStore.previewMode) {
      // 编辑模式：显示原始内容或默认值
      content = props.component.content || 'EDIT-MODE-QR'
      console.log('QrcodeRenderer - 编辑模式，显示内容:', content)
    } else {
      // 预览模式（默认）：解析变量，显示实际值
      content = parseVariableText(props.component.content || 'https://example.com')
      console.log('QrcodeRenderer - 预览模式，解析后内容:', content)
    }
    
    // 计算实际像素尺寸（1mm ≈ 3.78px），使用2倍分辨率提高清晰度
    const scale = 2
    const minPixelSize = 42 // 二维码最小42x42像素（2倍分辨率）
    const componentSize = Math.min(props.component.width, props.component.height)
    const pixelSize = Math.max(minPixelSize, componentSize * 3.78 * scale)
    
    // 清除 canvas
    const ctx = canvasRef.value.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
    }
    
    // 设置 canvas 尺寸
    canvasRef.value.width = pixelSize
    canvasRef.value.height = pixelSize
    
    await QRCode.toCanvas(canvasRef.value, content, {
      errorCorrectionLevel: props.component.errorCorrectionLevel || 'M',
      margin: 0, // 减少边距以充分利用空间
      width: pixelSize,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })
  } catch (error) {
    console.warn('二维码生成失败:', error)
    // 如果生成失败，尝试使用默认参数
    try {
      await QRCode.toCanvas(canvasRef.value, 'ERROR', {
        errorCorrectionLevel: 'L',
        margin: 0,
        width: 50,
        color: {
          dark: '#ff0000',
          light: '#ffffff'
        }
      })
    } catch (fallbackError) {
      console.error('二维码生成完全失败:', fallbackError)
    }
  }
}

onMounted(() => {
  generateQRCode()
})

watch(() => [
  props.component.content, 
  props.component.errorCorrectionLevel, 
  props.component.width, 
  props.component.height,
  designStore.previewMode // 监听预览模式变化
], async () => {
  await nextTick()
  generateQRCode()
})
</script>

<style lang="less" scoped>
.qrcode-renderer {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .variable-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    color: #666;
    font-size: 8px;
    font-family: 'Courier New', monospace;
    text-align: center;
    word-break: keep-all;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 2px;
  }
}
</style>