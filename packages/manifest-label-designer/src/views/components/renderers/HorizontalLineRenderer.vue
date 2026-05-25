<template>
  <div class="horizontal-line-renderer">
    <svg width="100%" height="100%" style="display: block;">
      <line
        x1="0"
        y1="50%"
        x2="100%"
        y2="50%"
        :stroke="component.strokeColor || '#000000'"
        :stroke-width="component.strokeWidth || 1"
        :stroke-dasharray="getDashArray()"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
interface Props {
  component: any
}

const props = defineProps<Props>()

const getDashArray = () => {
  const style = props.component.strokeStyle || 'solid'
  switch (style) {
    case 'dashed':
      return '5,5'
    case 'dotted':
      return '2,2'
    default:
      return 'none'
  }
}
</script>

<style lang="less" scoped>
.horizontal-line-renderer {
  width: 100%;
  height: 100%;
  position: relative;
  
  svg {
    display: block;
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    overflow: visible;
  }
}
</style>

