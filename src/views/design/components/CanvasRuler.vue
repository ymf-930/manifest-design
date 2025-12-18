<template>
  <div class="canvas-ruler-system">
    <!-- 左上角 -->
    <div class="ruler-corner"></div>
    
    <!-- 水平标尺 -->
    <div class="ruler-horizontal">
      <canvas ref="horizontalRuler" :width="rulerWidth" :height="rulerSize"></canvas>
    </div>
    
    <!-- 垂直标尺 -->
    <div class="ruler-vertical">
      <canvas ref="verticalRuler" :width="rulerSize" :height="rulerHeight"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useDesignStore } from '@/stores'

const designStore = useDesignStore()
const horizontalRuler = ref<HTMLCanvasElement>()
const verticalRuler = ref<HTMLCanvasElement>()

const rulerSize = 20 // 标尺宽度/高度
// 标尺绘制区域加长，覆盖更大范围
const rulerWidth = ref(10000)
const rulerHeight = ref(10000)

const canvasConfig = computed(() => designStore.canvasConfig)
const zoom = computed(() => canvasConfig.value.zoom || 1)

// 绘制水平标尺
const drawHorizontalRuler = () => {
  const canvas = horizontalRuler.value
  if (!canvas) return
  
  const ctx = canvas.getContext('2d')!
  const dpr = window.devicePixelRatio || 1
  
  canvas.width = rulerWidth.value * dpr
  canvas.height = rulerSize * dpr
  canvas.style.width = rulerWidth.value + 'px'
  canvas.style.height = rulerSize + 'px'
  ctx.scale(dpr, dpr)
  
  // 背景
  ctx.fillStyle = '#f5f5f5'
  ctx.fillRect(0, 0, rulerWidth.value, rulerSize)
  
  // 绘制刻度
  const pixelsPerMM = 3.779527559 * zoom.value
  const step = getStep(zoom.value)
  // 在画布宽度基础上额外预留更长的刻度区域
  const maxMM = canvasConfig.value.width + 300
  
  for (let mm = 0; mm <= maxMM; mm += step) {
    const x = mm * pixelsPerMM
    if (x > rulerWidth.value) break
    
    const isMajor = mm % (step * 10) === 0
    const tickHeight = isMajor ? 12 : 6
    
    ctx.strokeStyle = '#999'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, rulerSize - tickHeight)
    ctx.lineTo(x, rulerSize)
    ctx.stroke()
    
    if (isMajor && zoom.value >= 0.5) {
      ctx.fillStyle = '#666'
      ctx.font = '10px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(mm.toString(), x, 10)
    }
  }
}

// 绘制垂直标尺
const drawVerticalRuler = () => {
  const canvas = verticalRuler.value
  if (!canvas) return
  
  const ctx = canvas.getContext('2d')!
  const dpr = window.devicePixelRatio || 1
  
  canvas.width = rulerSize * dpr
  canvas.height = rulerHeight.value * dpr
  canvas.style.width = rulerSize + 'px'
  canvas.style.height = rulerHeight.value + 'px'
  ctx.scale(dpr, dpr)
  
  // 背景
  ctx.fillStyle = '#f5f5f5'
  ctx.fillRect(0, 0, rulerSize, rulerHeight.value)
  
  // 绘制刻度
  const pixelsPerMM = 3.779527559 * zoom.value
  const step = getStep(zoom.value)
  // 在画布高度基础上额外预留更长的刻度区域
  const maxMM = canvasConfig.value.height + 300
  
  for (let mm = 0; mm <= maxMM; mm += step) {
    const y = mm * pixelsPerMM
    if (y > rulerHeight.value) break
    
    const isMajor = mm % (step * 10) === 0
    const tickWidth = isMajor ? 12 : 6
    
    ctx.strokeStyle = '#999'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(rulerSize - tickWidth, y)
    ctx.lineTo(rulerSize, y)
    ctx.stroke()
    
    if (isMajor && zoom.value >= 0.5) {
      ctx.save()
      ctx.fillStyle = '#666'
      ctx.font = '10px Arial'
      ctx.textAlign = 'center'
      ctx.translate(10, y)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText(mm.toString(), 0, 0)
      ctx.restore()
    }
  }
}

// 根据缩放级别获取刻度步长
const getStep = (zoom: number) => {
  if (zoom >= 3) return 1
  if (zoom >= 1) return 5
  if (zoom >= 0.5) return 10
  return 20
}

// 重绘标尺
const redraw = () => {
  drawHorizontalRuler()
  drawVerticalRuler()
}

watch([() => canvasConfig.value.width, () => canvasConfig.value.height, zoom], redraw)

onMounted(() => {
  redraw()
})
</script>

<style lang="less" scoped>
.canvas-ruler-system {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 10;
}

.ruler-corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 20px;
  height: 20px;
  background: #f5f5f5;
  border-right: 1px solid #ddd;
  border-bottom: 1px solid #ddd;
}

.ruler-horizontal {
  position: absolute;
  top: 0;
  left: 20px;
  height: 20px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}

.ruler-vertical {
  position: absolute;
  top: 20px;
  left: 0;
  width: 20px;
  background: #f5f5f5;
  border-right: 1px solid #ddd;
}
</style>
