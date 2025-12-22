<template>
  <div class="input-renderer" :class="containerClass">
    <!-- 标签 -->
    <div 
      v-if="component.showLabel && component.label" 
      class="input-label"
      :style="labelStyle"
    >
      {{ component.label }}
    </div>
    
    <!-- 输入框 -->
    <div 
      class="input-field"
      :style="inputStyle"
    >
      {{ displayContent }}
    </div>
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

// 处理输入框内容
const displayContent = computed(() => {
  const content = props.component.content || ''
  
  // 根据预览模式决定是否解析变量
  if (designStore.previewMode) {
    // 编辑模式：显示原始内容（包含变量占位符）
    return content || props.component.placeholder || '输入内容'
  } else {
    // 预览模式（默认）：解析变量，显示实际值
    const parsed = parseVariableText(content)
    return parsed || props.component.placeholder || '输入内容'
  }
})

// 容器样式类
const containerClass = computed(() => {
  const position = props.component.labelPosition || 'left' // 默认为左侧
  return {
    'label-top': position === 'top',
    'label-left': position === 'left'
  }
})

// 标签样式
const labelStyle = computed(() => {
  const position = props.component.labelPosition || 'left' // 默认为左侧
  const isLeftPosition = position === 'left'
  const baseStyle = {
    fontSize: `${(props.component.labelFontSize || 1.8) * 3.78}px`, // mm转px
    fontFamily: props.component.labelFontFamily || 'Microsoft YaHei, Arial',
    color: props.component.labelColor || '#000000',
    fontWeight: props.component.labelFontWeight || 'normal',
    textAlign: props.component.labelAlign || 'left',
    whiteSpace: 'nowrap' as const,
    overflow: 'hidden' as const,
    textOverflow: 'ellipsis' as const
  }
  
  if (isLeftPosition) {
    return {
      ...baseStyle,
      marginRight: `${(props.component.labelMargin || 0.3) * 3.78}px`,
      width: `${(props.component.labelWidth || 8) * 3.78}px`,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center'
    }
  } else {
    return {
      ...baseStyle,
      marginBottom: `${(props.component.labelMargin || 0.3) * 3.78}px`
    }
  }
})

// 输入框样式
const inputStyle = computed(() => {
  const position = props.component.labelPosition || 'left' // 默认为左侧
  const isLeftPosition = position === 'left'
  const showLabel = props.component.showLabel && props.component.label
  
  let width = '100%'
  let height = '100%'
  
  if (showLabel) {
    if (isLeftPosition) {
      // 左侧标签：宽度需要减去标签宽度和间距
      const labelWidth = (props.component.labelWidth || 8) * 3.78
      const labelMargin = (props.component.labelMargin || 0.3) * 3.78
      width = `calc(100% - ${labelWidth + labelMargin}px)`
    } else {
      // 顶部标签：高度需要减去标签高度和间距
      const labelHeight = (props.component.labelFontSize || 1.8) * 3.78
      const labelMargin = (props.component.labelMargin || 0.3) * 3.78
      height = `calc(100% - ${labelHeight + labelMargin}px)`
    }
  }
  
  // 固定只显示下划线
  const borderBottomStyle = `${(props.component.borderWidth || 0.2) * 3.78}px solid ${props.component.borderColor || '#000000'}`
  
  return {
    width,
    height,
    fontSize: `${(props.component.fontSize || 1.8) * 3.78}px`,
    fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
    color: props.component.color || '#000000',
    backgroundColor: props.component.backgroundColor || 'transparent',
    border: 'none',
    borderBottom: borderBottomStyle,
    borderRadius: '0',
    padding: `${(props.component.padding || 0.1) * 3.78}px`,
    textAlign: props.component.textAlign || 'left',
    lineHeight: '1.2',
    display: 'flex',
    alignItems: 'center',
    boxSizing: 'border-box' as const,
    flex: isLeftPosition ? 1 : 'none'
  }
})
</script>

<style lang="less" scoped>
.input-renderer {
  width: 100%;
  height: 100%;
  display: flex;
  
  // 标签在上方（默认）
  &.label-top {
    flex-direction: column;
    
    .input-label {
      flex-shrink: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .input-field {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
  
  // 标签在左侧
  &.label-left {
    flex-direction: row;
    align-items: center;
    
    .input-label {
      flex-shrink: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .input-field {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
}
</style>