<template>
  <div class="table-renderer">
    <table :style="tableStyle">
      <tr v-for="(row, rowIndex) in tableData" :key="rowIndex">
        <td 
          v-for="(value, colKey) in row" 
          :key="colKey"
          :style="cellStyle"
        >
          {{ parseVariableText(value) }}
        </td>
      </tr>
    </table>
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

const tableData = computed(() => {
  if (props.component.tableData && props.component.tableData.length > 0) {
    return props.component.tableData
  }
  
  // 如果没有数据，生成默认数据
  const rows = props.component.rows || 3
  const cols = props.component.cols || 3
  const data = []
  for (let i = 0; i < rows; i++) {
    const row: Record<string, string> = {}
    for (let j = 0; j < cols; j++) {
      row[`col${j}`] = `单元格${i}-${j}`
    }
    data.push(row)
  }
  return data
})

const tableStyle = computed(() => {
  // 优先使用用户配置的字体大小，否则根据表格高度动态计算
  let fontSize = props.component.fontSize
  
  if (!fontSize) {
    // 根据表格高度动态计算字体大小
    const tableHeight = props.component.height || 20 // 单位：mm
    const tableWidth = props.component.width || 25 // 单位：mm
    const rows = props.component.rows || 3
    const cols = props.component.cols || 3
    
    // 计算每行和每列的平均尺寸（mm）
    const rowHeight = tableHeight / rows
    const colWidth = tableWidth / cols
    
    // 使用较小的尺寸来计算字体大小，确保文字不会撑大单元格
    const cellSize = Math.min(rowHeight, colWidth)
    
    // 根据单元格尺寸计算合适的字体大小
    // 1mm ≈ 3.78px，使用更保守的比例适合小标签
    let fontSizeRatio = 0.25 // 降低比例，适合小标签
    
    // 对于不同尺寸的单元格，使用不同的比例
    if (cellSize < 3) {
      fontSizeRatio = 0.2
    } else if (cellSize < 5) {
      fontSizeRatio = 0.22
    } else if (cellSize < 8) {
      fontSizeRatio = 0.25
    } else {
      fontSizeRatio = 0.3
    }
    
    fontSize = cellSize * 3.78 * fontSizeRatio
    
    // 调整字体大小范围：最小4px，最大10px，适合小标签
    fontSize = Math.max(4, Math.min(10, fontSize))
  }
  
  return {
    // 确保表格严格按照容器尺寸渲染，不被内容撑大
    width: '100%',
    height: '100%',
    borderCollapse: 'collapse',
    fontSize: `${fontSize}px`,
    fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
    color: props.component.textColor || '#000000',
    // 关键：使用 table-layout: fixed 确保表格不会被内容撑大
    tableLayout: 'fixed'
  }
})

const cellStyle = computed(() => {
  // 根据表格尺寸动态调整内边距
  const tableHeight = props.component.height || 20
  const tableWidth = props.component.width || 25
  const rows = props.component.rows || 3
  const cols = props.component.cols || 3
  const rowHeight = tableHeight / rows
  const colWidth = tableWidth / cols
  
  // 使用较小的尺寸来计算内边距，确保紧凑布局
  const cellSize = Math.min(rowHeight, colWidth)
  
  // 内边距根据单元格尺寸调整：尺寸越小，内边距越小
  let paddingVertical = Math.max(1, Math.min(3, cellSize * 0.2))
  let paddingHorizontal = Math.max(1, Math.min(4, cellSize * 0.25))
  
  // 对于特别小的单元格，使用最小内边距
  if (cellSize < 4) {
    paddingVertical = 1
    paddingHorizontal = 1.5
  } else if (cellSize < 6) {
    paddingVertical = 1.5
    paddingHorizontal = 2
  }
  
  return {
    border: `${props.component.borderWidth || 1}px solid ${props.component.borderColor || '#000000'}`,
    padding: `${paddingVertical}px ${paddingHorizontal}px`,
    textAlign: 'center',
    verticalAlign: 'middle',
    // 关键：确保内容不会撑大单元格
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    // 设置固定的宽度和高度，防止内容撑大
    width: `${100 / (props.component.cols || 3)}%`,
    height: `${100 / (props.component.rows || 3)}%`,
    maxWidth: `${100 / (props.component.cols || 3)}%`,
    maxHeight: `${100 / (props.component.rows || 3)}%`,
    // 使用 box-sizing 确保边框包含在尺寸内
    boxSizing: 'border-box'
  }
})
</script>

<style lang="less" scoped>
.table-renderer {
  width: 100%;
  height: 100%;
  
  // 确保表格完全填充容器，边框不会被裁切
  table {
    box-sizing: border-box;
  }
}
</style>