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
        
        <div class="editor-toolbar" style="margin-bottom: 10px;">
          <div class="toolbar-row">
            <a-space>
              <a-button @click="addRow" type="primary" size="small">
                <template #icon><PlusOutlined /></template>
                添加行
              </a-button>
              <a-button @click="addColumn" type="primary" size="small">
                <template #icon><PlusOutlined /></template>
                添加列
              </a-button>
              <a-button 
                @click="deleteLastColumn" 
                :disabled="tempCols <= 1" 
                danger
                size="small"
              >
                <template #icon><MinusOutlined /></template>
                删除最后一列
              </a-button>
            </a-space>
            <a-space>
              <a-tag color="blue">{{ tempRows }} 行</a-tag>
              <a-tag color="green">{{ tempCols }} 列</a-tag>
            </a-space>
          </div>
          
          <!-- 单元格合并工具栏 -->
          <div class="merge-toolbar">
            <a-space>
              <span class="toolbar-label">单元格合并:</span>
              <a-button 
                @click="startCellSelection" 
                :type="isSelecting ? 'primary' : 'default'"
                size="small"
              >
                {{ isSelecting ? '选择中...' : '选择区域' }}
              </a-button>
              <a-button 
                @click="mergeCells" 
                :disabled="!canMerge"
                type="primary"
                size="small"
              >
                合并选中
              </a-button>
              <a-button 
                @click="splitCell" 
                :disabled="!canSplit"
                size="small"
              >
                拆分单元格
              </a-button>
              <a-button 
                @click="clearSelection" 
                :disabled="selectedCells.length === 0"
                size="small"
              >
                清除选择
              </a-button>
            </a-space>
            <div class="merge-help">
              <a-tooltip title="合并后的主单元格会显示浅绿色背景和左侧绿色边框，被合并的单元格会显示灰色虚线边框和'已合并'提示">
                <InfoCircleOutlined class="help-icon" />
              </a-tooltip>
            </div>
          </div>
          
          <!-- 选择信息 -->
          <div v-if="selectedCells.length > 0" class="selection-info">
            <a-tag color="orange">
              已选择 {{ selectedCells.length }} 个单元格
              <span v-if="selectionRange">
                ({{ selectionRange.startRow + 1 }},{{ selectionRange.startCol + 1 }}) 
                到 
                ({{ selectionRange.endRow + 1 }},{{ selectionRange.endCol + 1 }})
              </span>
            </a-tag>
          </div>
        </div>
        
        <div class="table-grid">
          <a-table
            :key="tableKey"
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
                  :disabled="tempRows <= 1"
                >
                  <template #icon><DeleteOutlined /></template>
                </a-button>
              </template>
              <template v-else>
                <div 
                  class="cell-editor-wrapper"
                  :class="{
                    'cell-selected': isCellSelected(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0),
                    'cell-merged': isCellMerged(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0),
                    'cell-hidden': isCellHidden(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)
                  }"
                  @click="handleCellClick(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0, $event)"
                  @mousedown="handleCellMouseDown(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0, $event)"
                  @mouseenter="handleCellMouseEnter(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0, $event)"
                  @mouseup="handleCellMouseUp(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0, $event)"
                >
                  <!-- 被合并的单元格显示特殊内容 -->
                  <div v-if="isCellHidden(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)" class="merged-cell-indicator">
                    <span class="merged-text">已合并</span>
                  </div>
                  
                  <!-- 正常单元格内容 -->
                  <template v-else>
                    <div class="cell-preview">
                      <a-tag v-if="getCellDataSafe(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)?.type === 'barcode'" color="blue" size="small">条形码</a-tag>
                      <a-tag v-else-if="getCellDataSafe(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)?.type === 'qrcode'" color="green" size="small">二维码</a-tag>
                      <span v-else class="cell-text">{{ getCellDataSafe(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)?.content || '空' }}</span>
                      <span v-if="isCellMerged(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)" 
                            class="merge-info">
                        ({{ getCellDataSafe(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)?.rowspan || 1 }}×{{ getCellDataSafe(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)?.colspan || 1 }})
                      </span>
                    </div>
                    <a-button 
                      type="text" 
                      size="small" 
                      @click.stop="openCellEditor(index, typeof column.dataIndex === 'number' ? column.dataIndex : 0)"
                      class="cell-edit-btn"
                    >
                      <template #icon><EditOutlined /></template>
                    </a-button>
                  </template>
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
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { PlusOutlined, MinusOutlined, DeleteOutlined, EditOutlined, InfoCircleOutlined, LinkOutlined } from '@ant-design/icons-vue'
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

// 弹窗内的临时行列数（不影响画布渲染）
const tempRows = ref(0)
const tempCols = ref(0)

// 单元格选择相关状态
const isSelecting = ref(false)
const selectedCells = ref<Array<{row: number, col: number}>>([])
const isDragging = ref(false)
const dragStartCell = ref<{row: number, col: number} | null>(null)
const dragEndCell = ref<{row: number, col: number} | null>(null)
const tableKey = ref(0)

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
  
  // 添加数据列 - 使用临时列数
  for (let i = 0; i < tempCols.value; i++) {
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
  // 深拷贝当前数据到编辑器，并确保数据结构正确
  const currentData = tableData.value || []
  editTableData.value = JSON.parse(JSON.stringify(currentData))
  
  // 确保每一行都是数组
  editTableData.value = editTableData.value.map((row: any) => {
    return Array.isArray(row) ? row : []
  })
  
  // 初始化临时行列数
  tempRows.value = props.component.rows || 0
  tempCols.value = props.component.cols || 0
  
  // 确保editTableData有完整的行列数据
  for (let i = 0; i < tempRows.value; i++) {
    if (!editTableData.value[i]) {
      editTableData.value[i] = []
    }
    for (let j = 0; j < tempCols.value; j++) {
      if (!editTableData.value[i][j]) {
        editTableData.value[i][j] = {
          content: `单元格${i}-${j}`,
          type: 'text',
          textColor: '#000000',
          textAlign: 'center',
          rowspan: 1,
          colspan: 1,
          isCustomFontSize: false
        }
      }
    }
  }
  
  // 强制刷新表格视图
  tableKey.value++
  
  // 打开编辑器
  showTableEditor.value = true
  
  // 在下一帧确保数据已经渲染
  nextTick(() => {
    // 再次强制刷新以确保样式应用
    setTimeout(() => {
      tableKey.value++
    }, 100)
  })
}

// 关闭表格编辑器
const closeTableEditor = () => {
  showTableEditor.value = false
}

// 保存表格数据
const saveTableData = () => {
  // 同步表格数据
  tableData.value = JSON.parse(JSON.stringify(editTableData.value))
  
  // 计算尺寸变化并更新组件尺寸
  const oldRows = props.component.rows || 0
  const oldCols = props.component.cols || 0
  const newRows = tempRows.value
  const newCols = tempCols.value
  
  // 更新表格高度
  if (newRows !== oldRows) {
    const rowDiff = newRows - oldRows
    const currentHeight = props.component.height || 20
    const newHeight = Math.max(10, currentHeight + (rowDiff * 5))
    props.component.height = newHeight
  }
  
  // 更新表格宽度
  if (newCols !== oldCols) {
    const colDiff = newCols - oldCols
    const currentWidth = props.component.width || 30
    const newWidth = Math.max(15, currentWidth + (colDiff * 15))
    props.component.width = newWidth
  }
  
  // 同步行列数到组件属性（这时才会影响画布渲染）
  props.component.rows = tempRows.value
  props.component.cols = tempCols.value
  
  showTableEditor.value = false
}

// 生成表格数据
const generateTableData = (rows: number, cols: number) => {
  const data = []
  for (let i = 0; i < rows; i++) {
    const row = []
    for (let j = 0; j < cols; j++) {
      row.push({
        content: `单元格${i}-${j}`, // 显示"单元格"字样和行列坐标
        type: 'text',
        // 不设置fontSize，让它使用表格默认字体大小
        textColor: '#000000',
        textAlign: 'center',
        rowspan: 1,
        colspan: 1,
        isCustomFontSize: false // 标记为非用户自定义
      })
    }
    data.push(row)
  }
  return data
}

// 处理行数变化
const handleRowsChange = () => {
  const currentData = tableData.value
  const newRows = props.component.rows
  const oldRows = currentData.length
  
  if (newRows > currentData.length) {
    // 添加行
    for (let i = currentData.length; i < newRows; i++) {
      const row = []
      for (let j = 0; j < props.component.cols; j++) {
        row.push({
          content: `单元格${i}-${j}`, // 显示"单元格"字样和行列坐标
          type: 'text',
          // 不设置fontSize，让它使用表格默认字体大小
          textColor: '#000000',
          textAlign: 'center',
          rowspan: 1,
          colspan: 1,
          isCustomFontSize: false // 标记为非用户自定义
        })
      }
      currentData.push(row)
    }
    
    // 扩展表格高度
    const addedRows = newRows - oldRows
    const currentHeight = props.component.height || 20
    const newHeight = currentHeight + (addedRows * 5)
    props.component.height = newHeight
    
  } else if (newRows < currentData.length) {
    // 删除行
    const removedRows = oldRows - newRows
    currentData.splice(newRows)
    
    // 缩小表格高度
    const currentHeight = props.component.height || 20
    const newHeight = Math.max(10, currentHeight - (removedRows * 5))
    props.component.height = newHeight
  }
  
  // 强制更新tableData以触发响应式更新
  tableData.value = [...currentData]
  
  // 强制触发组件更新
  nextTick(() => {
    handleUpdate()
  })
}

// 处理列数变化
const handleColsChange = () => {
  const currentData = tableData.value
  const newCols = props.component.cols
  let oldCols = 0
  
  currentData.forEach((row: any[], rowIndex: number) => {
    const currentCols = row.length
    if (rowIndex === 0) oldCols = currentCols // 记录原始列数
    
    if (newCols > currentCols) {
      // 添加列
      for (let j = currentCols; j < newCols; j++) {
        row.push({
          content: `单元格${rowIndex}-${j}`, // 显示"单元格"字样和行列坐标
          type: 'text',
          // 不设置fontSize，让它使用表格默认字体大小
          textColor: '#000000',
          textAlign: 'center',
          rowspan: 1,
          colspan: 1,
          isCustomFontSize: false // 标记为非用户自定义
        })
      }
    } else if (newCols < currentCols) {
      // 删除列
      row.splice(newCols)
    }
  })
  
  // 调整表格宽度
  if (newCols > oldCols) {
    // 扩展表格宽度
    const addedCols = newCols - oldCols
    const currentWidth = props.component.width || 30
    const newWidth = currentWidth + (addedCols * 15)
    props.component.width = newWidth
  } else if (newCols < oldCols) {
    // 缩小表格宽度
    const removedCols = oldCols - newCols
    const currentWidth = props.component.width || 30
    const newWidth = Math.max(15, currentWidth - (removedCols * 15))
    props.component.width = newWidth
  }
  
  // 强制更新tableData以触发响应式更新
  tableData.value = [...currentData]
  
  // 强制触发组件更新
  nextTick(() => {
    handleUpdate()
  })
}

// 添加行（弹窗内）
const addRow = () => {
  const row = []
  const rowIndex = editTableData.value.length
  for (let j = 0; j < tempCols.value; j++) {
    row.push({
      content: `单元格${rowIndex}-${j}`,
      type: 'text',
      textColor: '#000000',
      textAlign: 'center',
      rowspan: 1,
      colspan: 1,
      isCustomFontSize: false
    })
  }
  editTableData.value.push(row)
  tempRows.value++
}

// 删除行（弹窗内）
const deleteRow = (index: number) => {
  if (tempRows.value > 1) {
    editTableData.value.splice(index, 1)
    tempRows.value--
    reindexTableVariables()
  }
}

// 重新编号表格变量
const reindexTableVariables = () => {
  editTableData.value.forEach((row: any[], rowIndex: number) => {
    // 确保row是数组
    if (Array.isArray(row)) {
      row.forEach((cell: any, colIndex: number) => {
        // 如果是默认的坐标格式（包括"单元格"字样），更新为新的行号
        if (cell && cell.content && (/^\d+-\d+$/.test(cell.content) || /^单元格\d+-\d+$/.test(cell.content))) {
          cell.content = `单元格${rowIndex}-${colIndex}`
        }
      })
    }
  })
}

// 添加列（弹窗内）
const addColumn = () => {
  const colIndex = tempCols.value
  editTableData.value.forEach((row: any[], rowIndex: number) => {
    if (Array.isArray(row)) {
      row.push({
        content: `单元格${rowIndex}-${colIndex}`,
        type: 'text',
        textColor: '#000000',
        textAlign: 'center',
        rowspan: 1,
        colspan: 1,
        isCustomFontSize: false
      })
    }
  })
  tempCols.value++
}

// 删除最后一列（弹窗内）
const deleteLastColumn = () => {
  if (tempCols.value > 1) {
    editTableData.value.forEach((row: any[]) => {
      if (Array.isArray(row) && row.length > 0) {
        row.pop()
      }
    })
    tempCols.value--
  }
}

// 打开单元格编辑器
const openCellEditor = (rowIndex: number, colIndex: number) => {
  currentRowIndex.value = rowIndex
  currentColIndex.value = colIndex
  const cellData = editTableData.value[rowIndex]?.[colIndex] || {
    content: '',
    type: 'text',
    fontSize: 12,
    textColor: '#000000',
    textAlign: 'center',
    rowspan: 1,
    colspan: 1
  }
  currentCellData.value = { ...cellData, rowIndex, colIndex }
  showCellEditor.value = true
}

// 保存单元格数据
const saveCellData = (cellData: any) => {
  const { rowIndex, colIndex, ...data } = cellData
  
  // 确保数值类型正确
  if (data.barcodeHeight !== undefined) {
    data.barcodeHeight = Number(data.barcodeHeight)
  }
  if (data.barcodeWidth !== undefined) {
    data.barcodeWidth = Number(data.barcodeWidth)
  }
  if (data.qrcodeSize !== undefined) {
    data.qrcodeSize = Number(data.qrcodeSize)
  }
  if (data.fontSize !== undefined) {
    data.fontSize = Number(data.fontSize)
    data.isCustomFontSize = true // 标记为用户自定义字体大小
  }
  
  editTableData.value[rowIndex][colIndex] = data
  
  // 同步到组件的tableData
  tableData.value = JSON.parse(JSON.stringify(editTableData.value))
  
  // 通知父组件数据已更新
  handleUpdate()
}

// 安全获取单元格数据（不创建默认数据）
const getCellDataSafe = (rowIndex: number, colIndex: number) => {
  return editTableData.value[rowIndex]?.[colIndex] || null
}

// 检查单元格是否是合并的主单元格
const isCellMerged = (rowIndex: number, colIndex: number) => {
  const cellData = getCellDataSafe(rowIndex, colIndex)
  if (!cellData) return false
  
  const rowspan = cellData.rowspan || 1
  const colspan = cellData.colspan || 1
  const isMerged = rowspan > 1 || colspan > 1
  
  return isMerged
}
const getCellData = (rowIndex: number, colIndex: number) => {
  // 确保数据结构存在
  if (!editTableData.value[rowIndex]) {
    editTableData.value[rowIndex] = []
  }
  
  // 如果单元格数据不存在，创建默认数据（但不覆盖已有数据）
  if (!editTableData.value[rowIndex][colIndex]) {
    editTableData.value[rowIndex][colIndex] = {
      content: '',
      type: 'text',
      // 不设置fontSize，让它使用表格默认字体大小
      textColor: '#000000',
      textAlign: 'center',
      rowspan: 1,
      colspan: 1,
      isCustomFontSize: false // 标记为非用户自定义
    }
  }
  
  // 返回现有数据，保持合并信息
  return editTableData.value[rowIndex][colIndex]
}

const handleUpdate = () => {
  emit('update')
}

// 计算选择范围
const selectionRange = computed(() => {
  if (selectedCells.value.length === 0) return null
  
  const rows = selectedCells.value.map(cell => cell.row)
  const cols = selectedCells.value.map(cell => cell.col)
  
  return {
    startRow: Math.min(...rows),
    endRow: Math.max(...rows),
    startCol: Math.min(...cols),
    endCol: Math.max(...cols)
  }
})

// 检查是否可以合并
const canMerge = computed(() => {
  if (selectedCells.value.length <= 1) return false
  
  const range = selectionRange.value
  if (!range) return false
  
  // 检查选择的区域是否是矩形
  const expectedCells = (range.endRow - range.startRow + 1) * (range.endCol - range.startCol + 1)
  return selectedCells.value.length === expectedCells
})

// 检查是否可以拆分
const canSplit = computed(() => {
  if (selectedCells.value.length !== 1) return false
  
  const cell = selectedCells.value[0]
  const cellData = getCellData(cell.row, cell.col)
  return cellData.rowspan > 1 || cellData.colspan > 1
})

// 开始单元格选择模式
const startCellSelection = () => {
  isSelecting.value = !isSelecting.value
  if (!isSelecting.value) {
    clearSelection()
  }
}

// 清除选择
const clearSelection = () => {
  selectedCells.value = []
  isDragging.value = false
  dragStartCell.value = null
  dragEndCell.value = null
}

// 检查单元格是否被选中
const isCellSelected = (row: number, col: number) => {
  return selectedCells.value.some(cell => cell.row === row && cell.col === col)
}

// 检查单元格是否被隐藏（被合并）
const isCellHidden = (row: number, col: number) => {
  // 检查是否有其他单元格合并到这个位置
  for (let r = 0; r < editTableData.value.length; r++) {
    for (let c = 0; c < (editTableData.value[r]?.length || 0); c++) {
      // 跳过当前单元格本身
      if (r === row && c === col) continue
      
      const cellData = editTableData.value[r]?.[c]
      
      if (cellData) {
        const rowspan = cellData.rowspan || 1
        const colspan = cellData.colspan || 1
        
        // 只有当单元格有合并时才检查
        if (rowspan > 1 || colspan > 1) {
          // 检查当前位置是否在这个合并单元格的范围内
          const inRowRange = row >= r && row < r + rowspan
          const inColRange = col >= c && col < c + colspan
          
          if (inRowRange && inColRange) {
            return true
          }
        }
      }
    }
  }
  return false
}



// 处理单元格点击
const handleCellClick = (row: number, col: number, event: MouseEvent) => {
  if (!isSelecting.value) return
  
  event.preventDefault()
  event.stopPropagation()
  
  if (event.ctrlKey || event.metaKey) {
    // Ctrl+点击：切换选择状态
    const index = selectedCells.value.findIndex(cell => cell.row === row && cell.col === col)
    if (index >= 0) {
      selectedCells.value.splice(index, 1)
    } else {
      selectedCells.value.push({ row, col })
    }
  } else {
    // 普通点击：选择单个单元格
    selectedCells.value = [{ row, col }]
  }
}

// 处理鼠标按下
const handleCellMouseDown = (row: number, col: number, event: MouseEvent) => {
  if (!isSelecting.value) return
  
  event.preventDefault()
  isDragging.value = true
  dragStartCell.value = { row, col }
  dragEndCell.value = { row, col }
  
  // 开始拖拽选择
  selectedCells.value = [{ row, col }]
}

// 处理鼠标进入
const handleCellMouseEnter = (row: number, col: number, event: MouseEvent) => {
  if (!isSelecting.value || !isDragging.value || !dragStartCell.value) return
  
  dragEndCell.value = { row, col }
  
  // 更新选择区域
  const startRow = Math.min(dragStartCell.value.row, row)
  const endRow = Math.max(dragStartCell.value.row, row)
  const startCol = Math.min(dragStartCell.value.col, col)
  const endCol = Math.max(dragStartCell.value.col, col)
  
  selectedCells.value = []
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      selectedCells.value.push({ row: r, col: c })
    }
  }
}

// 处理鼠标释放
const handleCellMouseUp = (row: number, col: number, event: MouseEvent) => {
  if (!isSelecting.value) return
  
  isDragging.value = false
}

// 合并单元格
const mergeCells = () => {
  if (!canMerge.value || !selectionRange.value) return
  
  const range = selectionRange.value
  const startRow = range.startRow
  const startCol = range.startCol
  const rowspan = range.endRow - range.startRow + 1
  const colspan = range.endCol - range.startCol + 1
  
  // 直接修改editTableData中的数据
  if (!editTableData.value[startRow]) {
    editTableData.value[startRow] = []
  }
  if (!editTableData.value[startRow][startCol]) {
    editTableData.value[startRow][startCol] = {
      content: '',
      type: 'text',
      fontSize: 12,
      textColor: '#000000',
      textAlign: 'center',
      rowspan: 1,
      colspan: 1
    }
  }
  
  // 设置起始单元格的合并属性
  editTableData.value[startRow][startCol].rowspan = rowspan
  editTableData.value[startRow][startCol].colspan = colspan
  
  // 清空其他被合并的单元格（保持数据结构，但标记为被合并）
  for (let r = range.startRow; r <= range.endRow; r++) {
    for (let c = range.startCol; c <= range.endCol; c++) {
      if (r !== startRow || c !== startCol) {
        const cell = getCellData(r, c)
        // 保持原有数据，但标记为被合并
        cell.rowspan = 1
        cell.colspan = 1
      }
    }
  }
  
  clearSelection()
  
  // 强制更新视图
  editTableData.value = [...editTableData.value]
  tableKey.value++
}

// 拆分单元格
const splitCell = () => {
  if (!canSplit.value) return
  
  const cell = selectedCells.value[0]
  const cellData = getCellData(cell.row, cell.col)
  
  // 重置合并属性
  cellData.rowspan = 1
  cellData.colspan = 1
  
  clearSelection()
}

// 全局鼠标事件处理
const handleGlobalMouseUp = () => {
  if (isDragging.value) {
    isDragging.value = false
  }
}

// 生命周期
onMounted(() => {
  document.addEventListener('mouseup', handleGlobalMouseUp)
})

onUnmounted(() => {
  document.removeEventListener('mouseup', handleGlobalMouseUp)
})

// 监听行列数变化
watch(() => [props.component.rows, props.component.cols], () => {
  if (!props.component.tableData || props.component.tableData.length === 0) {
    props.component.tableData = generateTableData(props.component.rows, props.component.cols)
  }
}, { immediate: true })

// 监听编辑数据变化，确保合并状态正确显示
watch(() => editTableData.value, () => {
  // 强制刷新表格视图以显示合并状态
  tableKey.value++
}, { deep: true })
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
    
    .toolbar-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    
    .merge-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: #f8f9fa;
      border-radius: 6px;
      margin-bottom: 8px;
      
      .toolbar-label {
        font-size: 12px;
        font-weight: 500;
        color: @text-color-secondary;
      }
      
      .merge-help {
        .help-icon {
          font-size: 16px;
          cursor: help;
          color: #1890ff;
          transition: all 0.2s;
          
          &:hover {
            color: #40a9ff;
            transform: scale(1.1);
          }
        }
      }
    }
    
    .selection-info {
      display: flex;
      align-items: center;
      font-size: 12px;
    }
  }
  
  .table-grid {
    max-height: 500px;
    overflow: auto;
    border: 1px solid @border-color;
    border-radius: 4px;
  }
  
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
  
  .row-number-cell {
    font-weight: 500;
    color: @text-color-secondary;
    text-align: center;
  }

  .cell-editor-wrapper {
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 32px;
    padding: 2px 4px;
    border-radius: 4px;
    transition: all 0.2s;
    cursor: pointer;
    user-select: none;
    position: relative;
    
    &.cell-selected {
      background-color: rgba(24, 144, 255, 0.1);
      border: 2px solid @primary-color;
      z-index: 10;
    }
    
    &.cell-merged {
      background-color: rgba(82, 196, 26, 0.1);
      border-left: 3px solid #52c41a;
      position: relative;
      
      // 模拟跨列效果
      &::after {
        content: '';
        position: absolute;
        top: 0;
        right: -1px;
        bottom: 0;
        width: 1px;
        background: #52c41a;
        z-index: 5;
      }
    }
    
    &.cell-hidden {
      background-color: #f9f9f9;
      border: 1px dashed #d9d9d9;
      pointer-events: none;
      
      .merged-cell-indicator {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        
        .merged-text {
          font-size: 10px;
          color: #999;
          font-style: italic;
        }
      }
    }
    
    &:hover:not(.cell-hidden) {
      background-color: rgba(0, 0, 0, 0.04);
    }
    
    .cell-preview {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 4px;
      
      .cell-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 12px;
      }
      
      .merge-info {
        font-size: 10px;
        color: #52c41a;
        font-weight: 500;
        background: rgba(82, 196, 26, 0.15);
        padding: 2px 6px;
        border-radius: 3px;
        white-space: nowrap;
      }
    }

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