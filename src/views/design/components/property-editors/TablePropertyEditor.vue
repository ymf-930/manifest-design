<template>
  <div class="table-property-editor">
    <a-form layout="vertical" size="small">
      <!-- 表格结构 -->
      <a-form-item label="表格结构">
        <a-row :gutter="8">
          <a-col :span="8">
            <a-input-number
              v-model:value="component.rows"
              :min="1"
              :max="20"
              @change="handleRowsChange"
              addon-before="行"
            />
          </a-col>
          <a-col :span="8">
            <a-input-number
              v-model:value="component.cols"
              :min="1"
              :max="20"
              @change="handleColsChange"
              addon-before="列"
            />
          </a-col>
          <a-col :span="8">
            <a-button size="small" @click="showTableEditor = !showTableEditor">
              编辑内容
            </a-button>
          </a-col>
        </a-row>
      </a-form-item>
      
      <!-- 样式设置 -->
      <a-form-item label="边框宽度">
        <a-input-number
          v-model:value="component.borderWidth"
          :min="0"
          :max="10"
          :step="0.5"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <a-form-item label="边框颜色">
        <input
          type="color"
          v-model="component.borderColor"
          @change="handleUpdate"
          style="width: 100%; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
        />
      </a-form-item>
      
      <!-- 表格内容编辑器 -->
      <a-collapse v-if="showTableEditor" class="table-editor">
        <a-collapse-panel key="content" header="表格内容">
          <div class="table-content-editor">
            <div 
              v-for="(row, rowIndex) in tableData" 
              :key="rowIndex"
              class="table-row"
            >
              <div class="row-header">
                <span>第{{ rowIndex + 1}}行</span>
                <a-button 
                  size="small" 
                  type="text" 
                  danger
                  @click="deleteRow(rowIndex)"
                  :disabled="component.rows <= 1"
                >
                  删除
                </a-button>
              </div>
              <div class="row-cells">
                <a-input
                  v-for="(cell, colIndex) in row"
                  :key="colIndex"
                  v-model:value="row[`col${colIndex}`]"
                  size="small"
                  :placeholder="`单元格${rowIndex}-${colIndex}`"
                  @change="handleUpdate"
                />
              </div>
            </div>
            
            <div class="table-actions">
              <a-space>
                <a-button size="small" @click="addRow">添加行</a-button>
                <a-button size="small" @click="addColumn">添加列</a-button>
                <a-button size="small" @click="deleteColumn" :disabled="component.cols <= 1">删除列</a-button>
              </a-space>
            </div>
          </div>
        </a-collapse-panel>
      </a-collapse>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface Props {
  component: any
}

interface Emits {
  (e: 'update'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const showTableEditor = ref(false)

// 表格数据
const tableData = computed({
  get: () => props.component.tableData || generateTableData(props.component.rows, props.component.cols),
  set: (value) => {
    props.component.tableData = value
    handleUpdate()
  }
})

// 生成表格数据
const generateTableData = (rows: number, cols: number) => {
  const data = []
  for (let i = 0; i < rows; i++) {
    const row: Record<string, string> = {}
    for (let j = 0; j < cols; j++) {
      row[`col${j}`] = `单元格${i}-${j}`
    }
    data.push(row)
  }
  return data
}

// 处理行数变化
const handleRowsChange = () => {
  const currentData = tableData.value
  const newRows = props.component.rows
  
  if (newRows > currentData.length) {
    // 添加行
    for (let i = currentData.length; i < newRows; i++) {
      const row: Record<string, string> = {}
      for (let j = 0; j < props.component.cols; j++) {
        row[`col${j}`] = `单元格${i}-${j}`
      }
      currentData.push(row)
    }
  } else if (newRows < currentData.length) {
    // 删除行
    currentData.splice(newRows)
  }
  
  tableData.value = [...currentData]
}

// 处理列数变化
const handleColsChange = () => {
  const currentData = tableData.value
  const newCols = props.component.cols
  
  currentData.forEach((row, rowIndex) => {
    // 获取当前行的列数
    const currentCols = Object.keys(row).length
    
    if (newCols > currentCols) {
      // 添加列
      for (let j = currentCols; j < newCols; j++) {
        row[`col${j}`] = `单元格${rowIndex}-${j}`
      }
    } else if (newCols < currentCols) {
      // 删除列
      for (let j = newCols; j < currentCols; j++) {
        delete row[`col${j}`]
      }
    }
  })
  
  tableData.value = [...currentData]
}

// 添加行
const addRow = () => {
  props.component.rows++
  handleRowsChange()
}

// 删除行
const deleteRow = (index: number) => {
  if (props.component.rows > 1) {
    const currentData = [...tableData.value]
    currentData.splice(index, 1)
    props.component.rows--
    tableData.value = currentData
  }
}

// 添加列
const addColumn = () => {
  props.component.cols++
  handleColsChange()
}

// 删除列
const deleteColumn = () => {
  if (props.component.cols > 1) {
    props.component.cols--
    handleColsChange()
  }
}

const handleUpdate = () => {
  emit('update')
}

// 监听行列数变化
watch(() => [props.component.rows, props.component.cols], () => {
  if (!props.component.tableData) {
    props.component.tableData = generateTableData(props.component.rows, props.component.cols)
  }
}, { immediate: true })
</script>

<style lang="less" scoped>
.table-property-editor {
  .table-editor {
    margin-top: 8px;
  }
  
  .table-content-editor {
    .table-row {
      margin-bottom: 8px;
      
      .row-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
        font-size: 12px;
        color: @text-color-secondary;
      }
      
      .row-cells {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
        gap: 4px;
      }
    }
    
    .table-actions {
      margin-top: 12px;
      padding-top: 8px;
      border-top: 1px solid @border-color-light;
    }
  }
}
</style>