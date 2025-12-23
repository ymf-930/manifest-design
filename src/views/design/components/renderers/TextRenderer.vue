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
import { TextRenderingUnifier } from '@/utils/renderingUnification'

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
  // 使用统一的文本渲染参数计算
  const renderParams = TextRenderingUnifier.getTextRenderingParams(props.component, 'canvas')
  
  return {
    fontSize: `${renderParams.fontSize}px`, // 使用统一转换后的字体大小
    fontFamily: renderParams.fontFamily,
    fontWeight: renderParams.fontWeight,
    color: renderParams.color,
    textAlign: renderParams.textAlign,
    lineHeight: renderParams.lineHeight,
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: renderParams.textAlign === 'center' ? 'center' : 
                   renderParams.textAlign === 'right' ? 'flex-end' : 'flex-start',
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