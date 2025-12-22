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
import { useDesignStore } from '@/stores'

interface Props {
  component: any
}

const props = defineProps<Props>()
const { parseVariableText } = useVariables()
const designStore = useDesignStore()

// 解析后的文本内容
const displayText = computed(() => {
  const content = props.component.content || ''
  console.log('TextRenderer - previewMode:', designStore.previewMode)
  console.log('TextRenderer - original content:', content)
  
  // 根据预览模式决定是否解析变量
  if (designStore.previewMode) {
    // 编辑模式：显示原始内容（包含变量占位符）
    console.log('TextRenderer - 编辑模式，显示原始内容:', content)
    return content || '文本内容'
  } else {
    // 预览模式（默认）：解析变量，显示实际值
    const parsed = parseVariableText(content)
    console.log('TextRenderer - 预览模式，解析后内容:', parsed)
    return parsed || '文本内容'
  }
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