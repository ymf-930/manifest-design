<template>
  <div class="image-renderer">
    <img 
      v-if="actualImageSrc"
      :src="actualImageSrc"
      :style="imageStyle"
      @error="handleError"
    />
    <div v-else class="placeholder" :style="placeholderStyle">
      <PictureOutlined :style="iconStyle" />
      <span :style="textStyle">{{ placeholderText }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { PictureOutlined } from '@ant-design/icons-vue'
import { useVariables } from '@/composables/useVariables'
import { useDesignStore } from '@/stores'

interface Props {
  component: any
}

const props = defineProps<Props>()
const { parseVariableText, hasVariables } = useVariables()
const designStore = useDesignStore()

// 处理图片源
const actualImageSrc = computed(() => {
  const src = props.component.src || ''
  
  // 如果是变量格式，根据预览模式决定处理方式
  if (hasVariables(src)) {
    if (designStore.previewMode) {
      // 编辑模式：不显示图片，显示变量占位符
      return ''
    } else {
      // 预览模式：尝试解析变量
      const parsed = parseVariableText(src)
      if (parsed && (parsed.startsWith('http') || parsed.startsWith('data:image') || parsed.startsWith('/'))) {
        return parsed
      }
      return ''
    }
  }
  
  // 如果是有效的图片URL或base64，显示图片
  if (src && (src.startsWith('http') || src.startsWith('data:image') || src.startsWith('/'))) {
    return src
  }
  
  return ''
})

// 占位符文本
const placeholderText = computed(() => {
  const src = props.component.src || ''
  
  // 如果是变量格式，根据预览模式显示不同内容
  if (hasVariables(src)) {
    if (designStore.previewMode) {
      // 编辑模式：显示变量占位符
      return src
    } else {
      // 预览模式：显示解析后的文本或默认文本
      const parsed = parseVariableText(src)
      return parsed || '图片'
    }
  }
  
  return '图片'
})

const imageStyle = computed(() => ({
  width: '100%',
  height: '100%',
  objectFit: props.component.fit || 'contain',
  display: 'block'
}))

// 根据组件尺寸计算占位符样式
const placeholderStyle = computed(() => {
  const width = props.component.width || 12 // mm
  const height = props.component.height || 9 // mm
  
  // 计算合适的字体大小，基于组件的最小尺寸
  const minSize = Math.min(width, height)
  let fontSize = Math.max(6, Math.min(9, minSize * 0.5)) // 6px-9px 范围，更小
  
  return {
    fontSize: `${fontSize}px`
  }
})

// 图标样式
const iconStyle = computed(() => {
  const width = props.component.width || 12 // mm
  const height = props.component.height || 9 // mm
  
  // 图标大小适当缩小
  const minSize = Math.min(width, height)
  let iconSize = Math.max(10, Math.min(16, minSize * 1.0)) // 10px-16px 范围，更小
  
  return {
    fontSize: `${iconSize}px`
  }
})

// 文字样式
const textStyle = computed(() => {
  const width = props.component.width || 12 // mm
  const height = props.component.height || 9 // mm
  
  const minSize = Math.min(width, height)
  let fontSize = Math.max(6, Math.min(9, minSize * 0.5)) // 6px-9px 范围，更小
  
  return {
    fontSize: `${fontSize}px`
  }
})

const handleError = () => {
  console.warn('图片加载失败:', props.component.src)
}
</script>

<style lang="less" scoped>
.image-renderer {
  width: 100%;
  height: 100%;
  
  .placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: @background-color-light;
    border: 1px dashed @border-color;
    color: @text-color-secondary;
    
    .anticon {
      margin-bottom: 4px;
    }
  }
}
</style>