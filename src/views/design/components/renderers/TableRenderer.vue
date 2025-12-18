<template>
  <div class="table-renderer">
    <table :style="tableStyle">
      <tr v-for="(row, rowIndex) in tableData" :key="rowIndex">
        <td 
          v-for="(value, colKey) in row" 
          :key="colKey"
          :style="cellStyle"
        >
          {{ value }}
        </td>
      </tr>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  component: any
}

const props = defineProps<Props>()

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

const tableStyle = computed(() => ({
  width: '100%',
  height: '100%',
  borderCollapse: 'collapse',
  fontSize: '12px'
}))

const cellStyle = computed(() => ({
  border: `${props.component.borderWidth || 1}px solid ${props.component.borderColor || '#000000'}`,
  padding: '2px 4px',
  textAlign: 'center',
  verticalAlign: 'middle'
}))
</script>

<style lang="less" scoped>
.table-renderer {
  width: 100%;
  height: 100%;
}
</style>