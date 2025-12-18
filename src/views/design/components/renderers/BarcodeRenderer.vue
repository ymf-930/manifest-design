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

const canvasStyle = computed(() => ({
  width: '100%',
  height: '100%'
}))

const generateBarcode = () => {
  if (!canvasRef.value) return
  
  try {
    // 解析变量
    const content = parseVariableText(props.component.content || '123456789')
    
    // 计算实际像素尺寸（1mm ≈ 3.78px）
    const pixelWidth = props.component.width * 3.78
    const pixelHeight = props.component.height * 3.78
    
    // 设置 canvas 尺寸
    canvasRef.value.width = pixelWidth
    canvasRef.value.height = pixelHeight
    
    // 计算条形码参数
    const barHeight = Math.max(20, pixelHeight - 20) // 预留文字空间
    const barWidth = Math.max(1, pixelWidth / 100) // 根据宽度调整条宽
    
    JsBarcode(canvasRef.value, content, {
      format: props.component.format || 'CODE128',
      displayValue: props.component.displayValue !== false,
      fontSize: Math.max(8, Math.min(14, pixelHeight / 6)),
      textMargin: 2,
      margin: 0,
      width: barWidth,
      height: barHeight
    })
  } catch (error) {
    console.warn('条形码生成失败:', error)
  }
}

onMounted(() => {
  generateBarcode()
})

watch(() => [props.component.content, props.component.format, props.component.displayValue, props.component.width, props.component.height], () => {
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