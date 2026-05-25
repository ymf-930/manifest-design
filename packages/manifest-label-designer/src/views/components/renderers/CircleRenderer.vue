<template>
  <div class="circle-renderer">
    <div 
      class="circle"
      :style="circleStyle"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  component: any
}

const props = defineProps<Props>()

const circleStyle = computed(() => {
  const strokeWidth = props.component.strokeWidth ?? 1
  
  return {
    width: '100%',
    height: '100%',
    backgroundColor: props.component.fill || 'transparent',
    border: strokeWidth > 0 ? `${strokeWidth}px solid ${props.component.stroke || '#000000'}` : 'none',
    borderRadius: '50%'
  }
})
</script>

<style lang="less" scoped>
.circle-renderer {
  width: 100%;
  height: 100%;
}
</style>