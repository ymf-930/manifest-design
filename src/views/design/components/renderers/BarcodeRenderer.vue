<template>
  <div class="barcode-renderer">
    <canvas ref="canvasRef" :style="canvasStyle"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import JsBarcode from 'jsbarcode'
import { useVariables } from '@/composables/useVariables'

interface Props {
  component: any
}

const props = defineProps<Props>()
const canvasRef = ref<HTMLCanvasElement>()
const { parseVariableText } = useVariables()

const canvasStyle = computed(() => {
  // 计算显示尺寸（不使用高分辨率缩放）
  const displayWidth = props.component.width * 3.78 // 1mm ≈ 3.78px
  const displayHeight = props.component.height * 3.78
  
  return {
    width: `${displayWidth}px`,
    height: `${displayHeight}px`,
    maxWidth: '100%',
    maxHeight: '100%'
  }
})

const generateBarcode = () => {
  if (!canvasRef.value) return
  
  try {
    // 解析变量
    const content = parseVariableText(props.component.content || '123456789')
    
    // 计算实际像素尺寸（1mm ≈ 3.78px），使用2倍分辨率提高清晰度
    const scale = 2
    const pixelWidth = props.component.width * 3.78 * scale
    const pixelHeight = props.component.height * 3.78 * scale
    
    // 设置 canvas 尺寸（高分辨率）
    canvasRef.value.width = pixelWidth
    canvasRef.value.height = pixelHeight
    
    // 计算条形码参数
    const showText = props.component.showText !== false && props.component.displayValue !== false
    const textHeight = showText ? Math.max(20, pixelHeight * 0.25) : 0 // 为文字预留25%高度
    const barHeight = Math.max(20, pixelHeight - textHeight - 10) // 条形码高度
    const barWidth = Math.max(1, Math.min(4, pixelWidth / 80)) // 优化条宽计算
    
    JsBarcode(canvasRef.value, content, {
      format: props.component.barcodeType || props.component.format || 'CODE128',
      displayValue: props.component.showText !== false && props.component.displayValue !== false,
      fontSize: Math.max(6, Math.min(24, (props.component.fontSize || 4) * 2.8)), // 优化字体大小计算
      textMargin: Math.max(4, pixelHeight / 15), // 增加文本边距
      margin: Math.max(4, pixelWidth / 50), // 动态左右边距
      width: Math.max(1, barWidth), // 确保条宽至少为1
      height: barHeight, // 使用计算的条形码高度
      font: 'Arial', // 使用标准字体
      textAlign: 'center', // 文本居中
      textPosition: 'bottom', // 文本在底部
      background: 'transparent', // 透明背景
      lineColor: '#000000' // 条形码颜色
    })
  } catch (error) {
    console.warn('条形码生成失败:', error)
  }
}

onMounted(() => {
  generateBarcode()
})

watch(() => [
  props.component.content, 
  props.component.format, 
  props.component.barcodeType,
  props.component.displayValue, 
  props.component.showText,
  props.component.fontSize,
  props.component.width, 
  props.component.height
], () => {
  generateBarcode()
})
</script>

<style lang="less" scoped>
.barcode-renderer {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>