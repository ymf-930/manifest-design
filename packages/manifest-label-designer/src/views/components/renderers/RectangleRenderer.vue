<template>
  <div class="rectangle-renderer">
    <div 
      class="rectangle"
      :style="rectangleStyle"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  component: any
}

const props = defineProps<Props>()

const rectangleStyle = computed(() => {
  const strokeWidth = props.component.strokeWidth ?? 1
  const borderRadius = props.component.borderRadius ?? 0
  
  return {
    width: '100%',
    height: '100%',
    backgroundColor: props.component.fill || 'transparent',
    border: strokeWidth > 0 ? `${strokeWidth}px solid ${props.component.stroke || '#000000'}` : 'none',
    borderRadius: `${borderRadius}px`
  }
})
</script>

<style lang="less" scoped>
.rectangle-renderer {
  width: 100%;
  height: 100%;
}
</style>