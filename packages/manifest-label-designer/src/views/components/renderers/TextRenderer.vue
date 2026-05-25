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

const textStyle = computed(() => {
  // 使用组件的fontSize，如果没有则根据高度计算合适的字体大小
  let fontSize = props.component.fontSize
  if (!fontSize) {
    const height = props.component.height || 6
    fontSize = Math.max(4, Math.min(10, height * 0.5)) // 降低字体大小，适合小标签
  }
  
  return {
    fontSize: `${fontSize * 3.78}px`, // mm转px (1mm ≈ 3.78px)
    fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
    fontWeight: props.component.fontWeight || 'normal',
    color: props.component.textColor || props.component.color || '#000000',
    textAlign: props.component.textAlign || 'left',
    lineHeight: props.component.lineHeight || 1.3,
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: props.component.textAlign === 'center' ? 'center' : 
                   props.component.textAlign === 'right' ? 'flex-end' : 'flex-start',
    wordBreak: 'break-word' as const,
    overflow: 'hidden',
    padding: '1px 2px', // 添加小的内边距
    boxSizing: 'border-box' as const
  }
})
</script>

<style lang="less" scoped>
.text-renderer {
  user-select: none;
}
</style>