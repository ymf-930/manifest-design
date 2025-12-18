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

const circleStyle = computed(() => ({
  width: '100%',
  height: '100%',
  backgroundColor: props.component.fill || 'transparent',
  border: `${props.component.strokeWidth || 1}px solid ${props.component.stroke || '#000000'}`,
  borderRadius: '50%'
}))
</script>

<style lang="less" scoped>
.circle-renderer {
  width: 100%;
  height: 100%;
}
</style>