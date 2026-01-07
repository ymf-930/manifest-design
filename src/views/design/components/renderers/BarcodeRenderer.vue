<template>
  <div class="barcode-renderer">
    <div v-if="designStore.previewMode && props.component.content && props.component.content.includes('${')" class="variable-placeholder">
      {{ props.component.content }}
    </div>
    <canvas v-else ref="canvasRef" :style="canvasStyle"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import JsBarcode from 'jsbarcode'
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
  
  // 如果是编辑模式且包含变量，不生成条形码
  if (designStore.previewMode && props.component.content && props.component.content.includes('${')) {
    return
  }
  
  try {
    // 根据预览模式决定显示内容
    let content: string
    console.log('BarcodeRenderer - previewMode:', designStore.previewMode)
    console.log('BarcodeRenderer - original content:', props.component.content)
    
    if (designStore.previewMode) {
      // 编辑模式：显示原始内容或默认值
      content = props.component.content || 'DEFAULT-BARCODE'
      console.log('BarcodeRenderer - 编辑模式，显示内容:', content)
    } else {
      // 预览模式（默认）：解析变量，显示实际值
      content = parseVariableText(props.component.content || '123456789')
      console.log('BarcodeRenderer - 预览模式，解析后内容:', content)
    }
    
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
    
    // 验证并规范化条码格式
    const validFormats = [
      'CODE128', 'CODE128A', 'CODE128B', 'CODE128C',
      'EAN13', 'EAN8', 'EAN5', 'EAN2',
      'UPC', 'CODE39', 'ITF14', 'ITF',
      'MSI', 'MSI10', 'MSI11', 'MSI1010', 'MSI1110',
      'pharmacode', 'codabar'
    ]
    
    let format = props.component.barcodeType || props.component.format || 'CODE128'
    // 转换为大写并验证
    format = format.toUpperCase()
    if (!validFormats.includes(format)) {
      console.warn(`无效的条码格式: ${format}，使用默认格式 CODE128`)
      format = 'CODE128'
    }
    
    JsBarcode(canvasRef.value, content, {
      format: format,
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
  designStore.previewMode, // 监听预览模式变化 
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
    font-size: 10px;
    font-family: 'Courier New', monospace;
    text-align: center;
    word-break: break-all;
    padding: 4px;
  }
}
</style>