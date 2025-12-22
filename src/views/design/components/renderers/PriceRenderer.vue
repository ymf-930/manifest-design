<template>
  <div 
    class="price-renderer"
    :style="priceStyle"
  >
    <!-- 编辑模式下显示变量占位符 -->
    <template v-if="designStore.previewMode && isVariablePrice">
      <span class="variable-placeholder">{{ rawPriceValue }}</span>
    </template>
    <!-- 预览模式下显示格式化价格 -->
    <template v-else>
      <span v-if="showOriginalPrice && originalPrice" class="original-price">
        {{ formatPrice(originalPrice, currency) }}
      </span>
      <span class="current-price" :class="{ 'discount-price': showOriginalPrice && originalPrice }">
        {{ formatPrice(currentPrice, currency) }}
      </span>
      <span v-if="showDiscount && discountText" class="discount-text">
        {{ discountText }}
      </span>
    </template>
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

// 原始价格值（用于编辑模式显示）
const rawPriceValue = computed(() => {
  return props.component.price || props.component.currentPrice || '0'
})

// 是否是变量价格
const isVariablePrice = computed(() => {
  const priceValue = rawPriceValue.value
  return priceValue.toString().includes('${')
})

// 解析价格值
const currentPrice = computed(() => {
  try {
    if (!props.component) return 0
    
    const priceValue = props.component.price || props.component.currentPrice || '0'
    
    // 在编辑模式下，如果是变量，直接返回0（因为我们会显示占位符文本）
    if (designStore.previewMode && priceValue.toString().includes('${')) {
      return 0
    }
    
    // 如果包含变量，解析变量
    const parsed = parseVariableText(priceValue.toString())
    return parseFloat(parsed) || 0
  } catch (error) {
    console.warn('价格解析失败:', error)
    return 0
  }
})

// 解析原价
const originalPrice = computed(() => {
  try {
    if (!props.component || !props.component.originalPrice) return null
    
    const priceValue = props.component.originalPrice
    
    // 在编辑模式下，如果是变量，直接返回null
    if (designStore.previewMode && priceValue.toString().includes('${')) {
      return null
    }
    
    // 如果包含变量，解析变量
    const parsed = parseVariableText(priceValue.toString())
    const price = parseFloat(parsed)
    return price > currentPrice.value ? price : null
  } catch (error) {
    console.warn('原价解析失败:', error)
    return null
  }
})

// 货币类型
const currency = computed(() => {
  return props.component?.currency || 'CNY'
})

// 是否显示原价
const showOriginalPrice = computed(() => {
  return props.component?.showOriginalPrice !== false && originalPrice.value
})

// 是否显示折扣信息
const showDiscount = computed(() => {
  return props.component?.showDiscount !== false
})

// 折扣文本
const discountText = computed(() => {
  if (!originalPrice.value || !currentPrice.value) return ''
  
  const discount = Math.round((1 - currentPrice.value / originalPrice.value) * 100)
  if (discount <= 0) return ''
  
  return props.component?.discountFormat === 'percent' 
    ? `-${discount}%` 
    : `省${formatPrice(originalPrice.value - currentPrice.value, currency.value, false)}`
})

// 格式化价格
const formatPrice = (price: number, currencyType: string, showSymbol: boolean = true): string => {
  if (isNaN(price)) return '0'
  
  const currencies = {
    CNY: { symbol: '￥', decimals: 2 },
    USD: { symbol: '$', decimals: 2 },
    EUR: { symbol: '€', decimals: 2 },
    JPY: { symbol: '¥', decimals: 0 },
    GBP: { symbol: '£', decimals: 2 }
  }
  
  const config = currencies[currencyType as keyof typeof currencies] || currencies.CNY
  const decimals = props.component?.decimals ?? config.decimals
  
  // 格式化数字
  let formattedNumber = price.toFixed(decimals)
  
  // 添加千分位分隔符
  if (props.component?.useThousandSeparator !== false) {
    const parts = formattedNumber.split('.')
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    formattedNumber = parts.join('.')
  }
  
  return showSymbol ? `${config.symbol}${formattedNumber}` : formattedNumber
}

const priceStyle = computed(() => {
  // 使用组件的fontSize，如果没有则根据高度计算合适的字体大小
  let fontSize = props.component?.fontSize
  if (!fontSize) {
    const height = props.component?.height || 8
    fontSize = Math.max(4, Math.min(12, height * 0.6))
  }
  
  return {
    fontSize: `${fontSize * 3.78}px`, // mm转px (1mm ≈ 3.78px)
    fontFamily: props.component?.fontFamily || 'Microsoft YaHei, Arial',
    fontWeight: props.component?.fontWeight || 'bold',
    color: props.component?.textColor || props.component?.color || '#000000',
    textAlign: props.component?.textAlign || 'left',
    lineHeight: props.component?.lineHeight || 1.2,
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: props.component?.textAlign === 'center' ? 'center' : 
                   props.component?.textAlign === 'right' ? 'flex-end' : 'flex-start',
    gap: '4px',
    flexWrap: 'wrap' as const,
    overflow: 'hidden',
    padding: '1px 2px',
    boxSizing: 'border-box' as const,
    backgroundColor: props.component?.backgroundColor || 'transparent',
    border: props.component?.borderWidth ? 
      `${props.component.borderWidth}px solid ${props.component.borderColor || '#000000'}` : 'none',
    borderRadius: props.component?.borderRadius ? `${props.component.borderRadius}px` : '0'
  }
})
</script>

<style lang="less" scoped>
.price-renderer {
  user-select: none;
  
  .original-price {
    text-decoration: line-through;
    color: #999999;
    font-size: 0.8em;
    opacity: 0.7;
  }
  
  .current-price {
    font-weight: inherit;
    
    &.discount-price {
      color: #e74c3c;
      font-weight: bold;
    }
  }
  
  .discount-text {
    font-size: 0.7em;
    color: #e74c3c;
    background-color: #fff5f5;
    padding: 1px 4px;
    border-radius: 2px;
    white-space: nowrap;
  }
  
  .variable-placeholder {
    background: #f5f5f5;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    color: #666;
    font-size: 10px;
    font-family: 'Courier New', monospace;
    padding: 2px 4px;
    display: inline-block;
  }
}
</style>