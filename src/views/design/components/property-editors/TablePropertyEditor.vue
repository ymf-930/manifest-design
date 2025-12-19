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
            <a-button size="small" @click="openTableEditor" type="primary">
              编辑内容
            </a-button>
          </a-col>
        </a-row>
      </a-form-item>
      
      <!-- 边框样式 -->
      <a-form-item label="边框样式">
        <div class="inline-controls">
          <div class="control-group">
            <label class="control-label">宽度</label>
            <a-input-number
              v-model:value="component.borderWidth"
              :min="0"
              :max="10"
              :step="0.5"
              size="small"
              style="width: 120px;"
              @change="handleUpdate"
            />
          </div>
          <div class="control-group">
            <label class="control-label">颜色</label>
            <input
              type="color"
              v-model="component.borderColor"
              @change="handleUpdate"
              style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
            />
          </div>
        </div>
      </a-form-item>
      
      <!-- 文字样式 -->
      <a-form-item label="文字样式">
        <!-- 字体大小和字体 -->
        <a-row :gutter="8" style="margin-bottom: 8px;">
          <a-col :span="12">
            <label class="control-label">字体大小</label>
            <a-input-number
              v-model:value="component.fontSize"
              :min="0"
              :max="24"
              :step="1"
              size="small"
              style="width: 100%;"
              placeholder="0=自动"
              @change="handleUpdate"
            />
          </a-col>
          <a-col :span="12">
            <label class="control-label">字体</label>
            <a-select
              v-model:value="component.fontFamily"
              size="small"
              style="width: 100%;"
              @change="handleUpdate"
            >
              <a-select-option value="Microsoft YaHei, Arial">微软雅黑</a-select-option>
              <a-select-option value="SimSun, serif">宋体</a-select-option>
              <a-select-option value="SimHei, sans-serif">黑体</a-select-option>
              <a-select-option value="KaiTi, serif">楷体</a-select-option>
              <a-select-option value="Arial, sans-serif">Arial</a-select-option>
              <a-select-option value="Times New Roman, serif">Times New Roman</a-select-option>
              <a-select-option value="Courier New, monospace">Courier New</a-select-option>
            </a-select>
          </a-col>
        </a-row>
        
        <!-- 颜色 -->
        <div class="control-group">
          <label class="control-label">颜色</label>
          <input
            type="color"
            v-model="component.textColor"
            @change="handleUpdate"
            style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
          />
        </div>
      </a-form-item>
      
    </a-form>
    
    <!-- 表格内容编辑弹窗 -->
    <a-modal
      v-model:open="showTableEditor"
      title="编辑表格内容"
      width="900px"
    >
      <div class="table-content-editor">
        <a-alert
          message="在下方表格中直接编辑单元格内容，完成后点击保存按钮应用更改。"
          type="info"
          show-icon
          closable
          style="margin-bottom: 10px;"
        />
        
        <div class="editor-toolbar" style="margin-bottom: 10px;display: flex;justify-content: space-between;">
          <a-space>
            <a-button @click="addRow" type="primary">
              <template #icon><PlusOutlined /></template>
              添加行
            </a-button>
            <a-button @click="addColumn" type="primary">
              <template #icon><PlusOutlined /></template>
              添加列
            </a-button>
            <a-button 
              @click="deleteLastColumn" 
              :disabled="component.cols <= 1" 
              danger
            >
              <template #icon><MinusOutlined /></template>
              删除最后一列
            </a-button>
          </a-space>
          <a-space>
            <a-tag color="blue">{{ component.rows }} 行</a-tag>
            <a-tag color="green">{{ component.cols }} 列</a-tag>
          </a-space>
        </div>
        
        <div class="table-grid">
          <a-table
            :columns="tableColumns"
            :data-source="editTableData"
            :pagination="false"
            :scroll="{ x: 'max-content', y: 450 }"
            size="small"
            bordered
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'rowNumber'">
                <div class="row-number-cell">{{ index + 1 }}</div>
              </template>
              <template v-else-if="column.key === 'actions'">
                <a-button 
                  type="text" 
                  danger
                  size="small"
                  @click="deleteRow(index)"
                  :disabled="component.rows <= 1"
                >
                  <template #icon><DeleteOutlined /></template>
                </a-button>
              </template>
              <template v-else>
                <div class="cell-editor-wrapper">
                  <a-input
                    v-model:value="record[column.key || '']"
                    size="small"
                    :placeholder="`单元格 ${index}-${column.dataIndex || ''}`"
                    :bordered="false"
                  />
                  <a-button 
                    type="text" 
                    size="small" 
                    @click="openCellEditor(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)"
                    class="cell-edit-btn"
                  >
                    <template #icon><EditOutlined /></template>
                  </a-button>
                </div>
              </template>
            </template>
          </a-table>
        </div>
      </div>
      
      <template #footer>
        <a-button @click="closeTableEditor">取消</a-button>
        <a-button type="primary" @click="saveTableData">保存</a-button>
      </template>
    </a-modal>

    <!-- 单元格编辑器 -->
    <TableCellEditor
      :visible="showCellEditor"
      :cell-data="currentCellData"
      :row-index="currentRowIndex"
      :col-index="currentColIndex"
      @update:visible="showCellEditor = $event"
      @save="saveCellData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { PlusOutlined, MinusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons-vue'
import TableCellEditor from './TableCellEditor.vue'

interface Props {
  component: any
}

interface Emits {
  (e: 'update'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const showTableEditor = ref(false)
const editTableData = ref<any[]>([])
const showCellEditor = ref(false)
const currentCellData = ref<any>({})
const currentRowIndex = ref(0)
const currentColIndex = ref(0)

// 表格数据
const tableData = computed({
  get: () => props.component.tableData || generateTableData(props.component.rows, props.component.cols),
  set: (value) => {
    props.component.tableData = value
    handleUpdate()
  }
})

// 动态生成表格列配置
const tableColumns = computed(() => {
  const columns: any[] = [
    {
      title: '行号',
      key: 'rowNumber',
      width: 70,
      align: 'center',
      fixed: 'left'
    }
  ]
  
  // 添加数据列
  for (let i = 0; i < props.component.cols; i++) {
    columns.push({
      title: `列 ${i + 1}`,
      key: `col${i}`,
      dataIndex: i,
      width: 150,
      align: 'center'
    })
  }
  
  // 添加操作列
  columns.push({
    title: '操作',
    key: 'actions',
    width: 80,
    align: 'center',
    fixed: 'right'
  })
  
  return columns
})

// 打开表格编辑器
const openTableEditor = () => {
  // 深拷贝当前数据到编辑器
  editTableData.value = JSON.parse(JSON.stringify(tableData.value))
  showTableEditor.value = true
}

// 关闭表格编辑器
const closeTableEditor = () => {
  showTableEditor.value = false
}

// 保存表格数据
const saveTableData = () => {
  tableData.value = JSON.parse(JSON.stringify(editTableData.value))
  showTableEditor.value = false
}

// 生成表格数据
const generateTableData = (rows: number, cols: number) => {
  const data = []
  for (let i = 0; i < rows; i++) {
    const row: Record<string, string> = {}
    for (let j = 0; j < cols; j++) {
      // 使用动态变量格式：${table_行号_列号}
      row[`col${j}`] = `\${table_${i}_${j}}`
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
        // 使用动态变量格式：${table_行号_列号}
        row[`col${j}`] = `\${table_${i}_${j}}`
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
  
  currentData.forEach((row: any, rowIndex: number) => {
    // 获取当前行的列数
    const currentCols = Object.keys(row).length
    
    if (newCols > currentCols) {
      // 添加列
      for (let j = currentCols; j < newCols; j++) {
        // 使用动态变量格式：${table_行号_列号}
        row[`col${j}`] = `\${table_${rowIndex}_${j}}`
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

// 添加行（弹窗内）
const addRow = () => {
  const row: Record<string, string> = {}
  const rowIndex = editTableData.value.length
  for (let j = 0; j < props.component.cols; j++) {
    // 使用动态变量格式：${table_行号_列号}
    row[`col${j}`] = `\${table_${rowIndex}_${j}}`
  }
  editTableData.value.push(row)
  props.component.rows++
}

// 删除行（弹窗内）
const deleteRow = (index: number) => {
  if (props.component.rows > 1) {
    editTableData.value.splice(index, 1)
    props.component.rows--
    
    // 重新编号所有行的变量
    reindexTableVariables()
  }
}

// 重新编号表格变量
const reindexTableVariables = () => {
  editTableData.value.forEach((row: any, rowIndex: number) => {
    for (let colIndex = 0; colIndex < props.component.cols; colIndex++) {
      const colKey = `col${colIndex}`
      if (row[colKey] && row[colKey].startsWith('${table_')) {
        // 更新为新的行号
        row[colKey] = `\${table_${rowIndex}_${colIndex}}`
      }
    }
  })
}

// 添加列（弹窗内）
const addColumn = () => {
  const colIndex = props.component.cols
  editTableData.value.forEach((row: any, rowIndex: number) => {
    // 使用动态变量格式：${table_行号_列号}
    row[`col${colIndex}`] = `\${table_${rowIndex}_${colIndex}}`
  })
  props.component.cols++
}

// 删除最后一列（弹窗内）
const deleteLastColumn = () => {
  if (props.component.cols > 1) {
    const lastColIndex = props.component.cols - 1
    editTableData.value.forEach((row: any) => {
      delete row[`col${lastColIndex}`]
    })
    props.component.cols--
  }
}

// 打开单元格编辑器
const openCellEditor = (rowIndex: number, colIndex: number) => {
  currentRowIndex.value = rowIndex
  currentColIndex.value = colIndex
  const colKey = `col${colIndex}`
  currentCellData.value = {
    content: editTableData.value[rowIndex][colKey] || '',
    rowIndex,
    colIndex
  }
  showCellEditor.value = true
}

// 保存单元格数据
const saveCellData = (cellData: any) => {
  const colKey = `col${cellData.colIndex}`
  editTableData.value[cellData.rowIndex][colKey] = cellData.content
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
  // 优化嵌套表单项的间距
  :deep(.ant-form-item) {
    margin-bottom: 12px;
    
    // 嵌套的表单项不需要额外间距
    .ant-form-item {
      margin-bottom: 0;
    }
  }
  
  // 优化标签样式
  :deep(.ant-form-item-label) {
    > label {
      font-size: 12px;
      font-weight: 500;
      color: @text-color-secondary;
    }
  }
  
  // 优化颜色选择器
  :deep(input[type="color"]) {
    cursor: pointer;
    transition: border-color 0.2s;
    display: block; // 确保颜色选择器正确显示
    
    &:hover {
      border-color: @primary-color;
    }
  }
  
  // 内联控件样式 - 确保水平对齐
  .inline-controls {
    display: flex;
    align-items: flex-end; // 底部对齐，确保控件在同一水平线
    gap: 16px;
    flex-wrap: wrap;
  }
  
  .control-group {
    display: flex;
    flex-direction: column;
    
    .control-label {
      font-size: 12px;
      font-weight: 500;
      color: @text-color-secondary;
      margin-bottom: 4px;
      line-height: 22px;
      height: 22px;
    }
  }
  
  // 优化数字输入框
  :deep(.ant-input-number) {
    width: 100%;
  }
  
  // 优化选择器
  :deep(.ant-select) {
    width: 100%;
  }
}

// 表格编辑器弹窗样式
.table-content-editor {
  .editor-toolbar {
    padding: 8px 0;
    border-bottom: 1px solid @border-color-light;
    margin-bottom: 16px !important;
  }
  
  .table-grid {
    max-height: 450px;
    overflow: auto;
    
    :deep(.ant-table) {
      .ant-table-thead > tr > th {
        background-color: @background-color-light;
        font-weight: 500;
        font-size: 12px;
      }
      
      .ant-table-tbody > tr > td {
        padding: 4px 8px;
        
        .ant-input {
          font-size: 12px;
        }
      }
    }
  }
  
  .row-number-cell {
    font-weight: 500;
    color: @text-color-secondary;
    text-align: center;
  }

  .cell-editor-wrapper {
    display: flex;
    align-items: center;
    gap: 4px;

    .cell-edit-btn {
      opacity: 0;
      transition: opacity 0.2s;
      padding: 0;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    &:hover .cell-edit-btn {
      opacity: 1;
    }
  }
}
</style>