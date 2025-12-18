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

const rectangleStyle = computed(() => ({
  width: '100%',
  height: '100%',
  backgroundColor: props.component.fill || 'transparent',
  border: `${props.component.strokeWidth || 1}px solid ${props.component.stroke || '#000000'}`,
  borderRadius: props.component.borderRadius ? `${props.component.borderRadius}px` : '0'
}))
</script>

<style lang="less" scoped>
.rectangle-renderer {
  width: 100%;
  height: 100%;
}
</style>