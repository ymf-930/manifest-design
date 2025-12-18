<template>
  <div 
    class="text-renderer"
    :class="{ 'has-variables': containsVariables }"
    :style="textStyle"
  >
    {{ displayText }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useVariables } from '@/composables/useVariables'

interface Props {
  component: any
}

const props = defineProps<Props>()
const { parseVariableText, hasVariables } = useVariables()

// 解析后的文本内容
const displayText = computed(() => {
  return parseVariableText(props.component.content || '')
})

// 检查是否包含变量
const containsVariables = computed(() => {
  return hasVariables(props.component.content || '')
})

const textStyle = computed(() => ({
  fontSize: `${(props.component.fontSize || 3) * 3.78}px`, // mm转px (1mm ≈ 3.78px)
  fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
  fontWeight: props.component.fontWeight || 'normal',
  color: props.component.color || '#000000',
  textAlign: props.component.textAlign || 'left',
  lineHeight: props.component.lineHeight || 1.2,
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  wordBreak: 'break-all',
  overflow: 'hidden'
}))
</script>

<style lang="less" scoped>
.text-renderer {
  user-select: none;
  
  &.has-variables {
    position: relative;
    
    &::after {
      content: '${...}';
      position: absolute;
      top: 2px;
      right: 2px;
      font-size: 10px;
      color: @primary-color;
      background: rgba(24, 144, 255, 0.1);
      padding: 2px 4px;
      border-radius: 2px;
      pointer-events: none;
    }
  }
}
</style>