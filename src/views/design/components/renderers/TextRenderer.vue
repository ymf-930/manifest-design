<template>
  <div 
    class="text-renderer"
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
const { parseVariableText } = useVariables()

// 解析后的文本内容
const displayText = computed(() => {
  const content = props.component.content || ''
  const parsed = parseVariableText(content)
  
  // 如果解析后为空，返回默认文本
  if (!parsed && content) {
    return '文本内容'
  }
  
  return parsed || '文本内容'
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
}
</style>