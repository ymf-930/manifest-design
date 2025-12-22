<template>
  <div 
    class="date-renderer"
    :style="dateStyle"
  >
    {{ formattedDate }}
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

// 格式化日期显示
const formattedDate = computed(() => {
  try {
    if (!props.component) {
      return '日期组件'
    }
    
    const dateValue = props.component.dateValue || props.component.content || new Date().toISOString().split('T')[0]
    const format = props.component.dateFormat || 'YYYY-MM-DD'
    
    // 根据预览模式决定是否解析变量
    if (designStore.previewMode) {
      // 编辑模式：显示原始内容（包含变量占位符）
      if (dateValue.toString().includes('${')) {
        return dateValue
      }
      // 如果不包含变量，继续正常处理
    }
    
    // 预览模式（默认）：解析变量并格式化
    const parsedValue = parseVariableText(dateValue.toString())
    
    let dateToFormat: Date
    
    if (parsedValue && parsedValue !== dateValue) {
      // 如果是变量，尝试解析日期
      dateToFormat = new Date(parsedValue)
    } else {
      // 直接使用日期值
      dateToFormat = new Date(dateValue)
    }
    
    // 如果日期无效，使用当前日期
    if (isNaN(dateToFormat.getTime())) {
      dateToFormat = new Date()
    }
    
    // 根据格式化字符串格式化日期
    return formatDate(dateToFormat, format)
  } catch (error) {
    console.warn('日期格式化失败:', error)
    return formatDate(new Date(), 'YYYY-MM-DD')
  }
})

// 日期格式化函数
const formatDate = (date: Date, format: string): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  
  return format
    .replace(/YYYY/g, String(year))
    .replace(/YY/g, String(year).slice(-2))
    .replace(/MM/g, month)
    .replace(/M/g, String(date.getMonth() + 1))
    .replace(/DD/g, day)
    .replace(/D/g, String(date.getDate()))
    .replace(/HH/g, hours)
    .replace(/H/g, String(date.getHours()))
    .replace(/mm/g, minutes)
    .replace(/m/g, String(date.getMinutes()))
    .replace(/ss/g, seconds)
    .replace(/s/g, String(date.getSeconds()))
}

const dateStyle = computed(() => {
  // 使用组件的fontSize，如果没有则根据高度计算合适的字体大小
  let fontSize = props.component.fontSize
  if (!fontSize) {
    const height = props.component.height || 6
    fontSize = Math.max(4, Math.min(10, height * 0.5)) // 适合小标签的字体大小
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
    padding: '1px 2px',
    boxSizing: 'border-box' as const,
    backgroundColor: props.component.backgroundColor || 'transparent',
    border: props.component.borderWidth ? 
      `${props.component.borderWidth}px solid ${props.component.borderColor || '#000000'}` : 'none',
    borderRadius: props.component.borderRadius ? `${props.component.borderRadius}px` : '0'
  }
})
</script>

<style lang="less" scoped>
.date-renderer {
  user-select: none;
}
</style>