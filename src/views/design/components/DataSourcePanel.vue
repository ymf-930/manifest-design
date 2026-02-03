<template>
  <div class="data-source-panel">
    <div class="data-header">
      <span>数据源管理</span>
      <a-space size="small">
        <a-button type="primary" size="small" @click="showImportDialog = true">
          <template #icon><ImportOutlined /></template>
          导入数据
        </a-button>
        <a-dropdown v-if="dataSource.length > 0">
          <template #overlay>
            <a-menu @click="handleExportMenuClick">
              <a-menu-item key="excel">
                <FileExcelOutlined />
                导出为Excel
              </a-menu-item>
              <a-menu-item key="csv">
                <FileTextOutlined />
                导出为CSV
              </a-menu-item>
              <a-menu-item key="json">
                <FileOutlined />
                导出为JSON
              </a-menu-item>
            </a-menu>
          </template>
          <a-button size="small">
            <template #icon><ExportOutlined /></template>
            导出
            <DownOutlined />
          </a-button>
        </a-dropdown>
        <a-button 
          v-if="dataSource.length > 0" 
          size="small" 
          danger 
          @click="clearDataSource"
        >
          <template #icon><DeleteOutlined /></template>
          清空
        </a-button>
      </a-space>
    </div>

    <div class="data-preview" v-if="dataSource.length > 0">
      <a-table 
        :columns="dataColumns" 
        :data-source="dataSource" 
        :pagination="{ pageSize: 5, size: 'small' }"
        size="small"
        :scroll="{ x: 'max-content' }"
      />
    </div>

    <div v-else class="empty-data">
      <a-empty description="暂无数据源">
        <a-button type="primary" @click="showImportDialog = true">导入数据</a-button>
      </a-empty>
    </div>

    <!-- 数据导入对话框 -->
    <a-modal
      v-model:open="showImportDialog"
      title="导入数据源"
      width="600px"
      @ok="handleImportData"
      @cancel="cancelImport"
    >
      <div class="import-options">
        <a-radio-group v-model:value="importType" @change="handleImportTypeChange">
          <a-radio value="excel">CSV/Excel文件</a-radio>
          <a-radio value="json">JSON数据</a-radio>
          <a-radio value="manual">手动输入</a-radio>
        </a-radio-group>

        <div v-if="importType === 'excel'" class="import-section">
          <a-upload
            :file-list="fileList"
            :before-upload="handleFileUpload"
            @remove="handleFileRemove"
            accept=".csv,.xlsx,.xls"
          >
            <a-button>
              <template #icon><UploadOutlined /></template>
              选择文件
            </a-button>
          </a-upload>
          <div class="import-tips">
            <p>✅ 支持 Excel 格式 (.xlsx, .xls)</p>
            <p>✅ 支持 CSV 格式 (.csv)</p>
            <p>💡 第一行将作为列标题</p>
            <p>💡 支持多工作表（读取第一个工作表）</p>
          </div>
        </div>

        <div v-if="importType === 'json'" class="import-section">
          <a-textarea
            v-model:value="jsonData"
            placeholder="请输入JSON格式的数据，例如：
[
  { &quot;productCode&quot;: &quot;001&quot;, &quot;productName&quot;: &quot;产品A&quot; },
  { &quot;productCode&quot;: &quot;002&quot;, &quot;productName&quot;: &quot;产品B&quot; }
]"
            :rows="8"
          />
        </div>

        <div v-if="importType === 'manual'" class="import-section">
          <a-form layout="vertical">
            <a-form-item label="数据行数">
              <a-input-number v-model:value="manualRows" :min="1" :max="100" />
            </a-form-item>
            <a-form-item label="数据列">
              <a-select
                v-model:value="manualColumns"
                mode="tags"
                placeholder="输入列名，按回车添加"
                style="width: 100%"
              >
                <a-select-option v-for="col in commonColumns" :key="col" :value="col">
                  {{ col }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-form>
        </div>

        <div v-if="previewData.length > 0" class="preview-section">
          <h4>数据预览</h4>
          <a-table 
            :columns="previewColumns" 
            :data-source="previewData.slice(0, 3)" 
            :pagination="false"
            size="small"
          />
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { 
  ImportOutlined, 
  UploadOutlined, 
  ExportOutlined, 
  DownOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  FileOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import * as XLSX from 'xlsx'
import { logger } from '@/utils/logger'
import { tryCatchAsync, createError } from '@/utils/errorHandler'
import { useVariables } from '@/composables/useVariables'

const showImportDialog = ref(false)
const importType = ref('excel')
const fileList = ref<any[]>([])
const jsonData = ref('')
const manualRows = ref(10)
const manualColumns = ref<string[]>(['productCode', 'productName', 'quantity'])
const previewData = ref<any[]>([])
const dataSource = ref<any[]>([])

// 使用变量系统
const { importVariablesFromData } = useVariables()

const commonColumns = [
  'productCode', 'productName', 'partNumber', 'quantity', 'unit',
  'supplierCode', 'companyName', 'serialNumber', 'location', 'batchNumber'
]

const dataColumns = computed(() => {
  if (!dataSource.value || dataSource.value.length === 0) return []
  
  const firstRow = dataSource.value[0]
  if (!firstRow || typeof firstRow !== 'object') return []
  
  return Object.keys(firstRow).map(key => ({
    title: key,
    dataIndex: key,
    key: key,
    width: 120,
    ellipsis: true
  }))
})

const previewColumns = computed(() => {
  if (!previewData.value || previewData.value.length === 0) return []
  
  const firstRow = previewData.value[0]
  if (!firstRow || typeof firstRow !== 'object') return []
  
  return Object.keys(firstRow).map(key => ({
    title: key,
    dataIndex: key,
    key: key,
    width: 120,
    ellipsis: true
  }))
})

const handleImportTypeChange = () => {
  previewData.value = []
  jsonData.value = ''
  fileList.value = []
}

/**
 * 解析CSV文件
 */
const parseCSV = (text: string): any[] => {
  const lines = text.split('\n').filter(line => line.trim())
  if (lines.length === 0) return []
  
  // 第一行作为表头
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  
  // 解析数据行
  const data = []
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''))
    const row: any = {}
    headers.forEach((header, index) => {
      row[header] = values[index] || ''
    })
    data.push(row)
  }
  
  return data
}

/**
 * 解析Excel文件
 */
const parseExcel = async (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'array' })
        
        // 获取所有工作表名称
        const sheetNames = workbook.SheetNames
        logger.debug(`Excel包含 ${sheetNames.length} 个工作表:`, sheetNames)
        
        // 读取第一个工作表
        const firstSheetName = sheetNames[0]
        const worksheet = workbook.Sheets[firstSheetName]
        
        // 转换为 JSON，保留表头
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          raw: false, // 将所有值转换为字符串
          defval: '', // 空单元格默认值
          blankrows: false // 跳过空行
        })
        
        if (jsonData.length === 0) {
          reject(new Error('Excel文件为空或第一个工作表无数据'))
          return
        }
        
        // 数据清洗：移除完全空的行
        const cleanedData = jsonData.filter((row: any) => {
          return Object.values(row).some(val => val !== '')
        })
        
        logger.info(`Excel解析成功: ${cleanedData.length} 行有效数据，工作表: ${firstSheetName}`)
        resolve(cleanedData)
      } catch (error) {
        logger.error('Excel解析失败:', error)
        reject(error)
      }
    }
    
    reader.onerror = () => {
      const error = new Error('文件读取失败')
      logger.error('FileReader错误:', reader.error)
      reject(error)
    }
    
    reader.readAsArrayBuffer(file)
  })
}

/**
 * 处理文件上传
 */
const handleFileUpload = async (file: File) => {
  const result = await tryCatchAsync(
    async () => {
      const fileName = file.name.toLowerCase()
      let data: any[] = []
      
      // 检查文件类型并解析
      if (fileName.endsWith('.csv')) {
        // 读取CSV文件
        const text = await file.text()
        data = parseCSV(text)
        
        if (data.length === 0) {
          throw createError('FILE_INVALID_FORMAT', 'CSV文件为空或格式不正确')
        }
        
        logger.info(`CSV解析成功: ${data.length} 条数据`)
        
      } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        // 解析Excel文件
        data = await parseExcel(file)
        
        if (data.length === 0) {
          throw createError('FILE_INVALID_FORMAT', 'Excel文件为空')
        }
        
      } else {
        throw createError('FILE_INVALID_FORMAT', '不支持的文件格式，请使用 CSV 或 Excel 文件')
      }
      
      // 设置预览数据
      previewData.value = data
      fileList.value = [file]
      message.success(`成功解析 ${data.length} 条数据`)
      
      return true
    },
    false,
    'DataSourcePanel.handleFileUpload'
  )
  
  return false // 阻止自动上传
}

const handleFileRemove = () => {
  fileList.value = []
  previewData.value = []
}

const handleImportData = () => {
  try {
    let importedData: any[] = []

    switch (importType.value) {
      case 'excel':
        importedData = previewData.value
        break
      case 'json':
        try {
          importedData = JSON.parse(jsonData.value)
          if (!Array.isArray(importedData)) {
            throw new Error('JSON数据必须是数组格式')
          }
        } catch (error) {
          throw createError('DATA_PARSE_FAILED', 'JSON格式不正确')
        }
        break
      case 'manual':
        importedData = generateManualData()
        break
    }

    if (importedData.length === 0) {
      message.error('没有可导入的数据')
      return
    }

    dataSource.value = importedData
    
    // 自动从第一条数据创建变量
    if (importedData.length > 0) {
      importVariablesFromData(importedData[0])
      logger.info('已从数据源自动创建变量')
    }
    
    showImportDialog.value = false
    message.success(`成功导入 ${importedData.length} 条数据，已自动创建变量`)
    logger.info(`数据源导入成功: ${importedData.length} 条记录`)
  } catch (error) {
    logger.error('数据导入失败:', error)
    message.error('数据导入失败，请检查数据格式')
  }
}

const generateManualData = () => {
  const data = []
  for (let i = 0; i < manualRows.value; i++) {
    const row: any = {}
    manualColumns.value.forEach((col) => {
      row[col] = `${col}_${i + 1}`
    })
    data.push(row)
  }
  return data
}

const cancelImport = () => {
  showImportDialog.value = false
  previewData.value = []
  jsonData.value = ''
  fileList.value = []
}

/**
 * 处理导出菜单点击
 */
const handleExportMenuClick = (info: any) => {
  const key = String(info.key)
  switch (key) {
    case 'excel':
      exportToExcel()
      break
    case 'csv':
      exportToCSV()
      break
    case 'json':
      exportToJSON()
      break
  }
}

/**
 * 导出为Excel
 */
const exportToExcel = () => {
  try {
    if (dataSource.value.length === 0) {
      message.warning('没有可导出的数据')
      return
    }

    // 创建工作表
    const worksheet = XLSX.utils.json_to_sheet(dataSource.value)
    
    // 创建工作簿
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '数据源')
    
    // 生成文件名
    const fileName = `数据源_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`
    
    // 导出文件
    XLSX.writeFile(workbook, fileName)
    
    message.success('Excel导出成功')
    logger.info(`导出Excel: ${fileName}, ${dataSource.value.length} 条记录`)
  } catch (error) {
    logger.error('Excel导出失败:', error)
    message.error('Excel导出失败')
  }
}

/**
 * 导出为CSV
 */
const exportToCSV = () => {
  try {
    if (dataSource.value.length === 0) {
      message.warning('没有可导出的数据')
      return
    }

    // 创建工作表
    const worksheet = XLSX.utils.json_to_sheet(dataSource.value)
    
    // 转换为CSV
    const csv = XLSX.utils.sheet_to_csv(worksheet)
    
    // 创建Blob并下载
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `数据源_${new Date().toLocaleDateString().replace(/\//g, '-')}.csv`
    link.click()
    URL.revokeObjectURL(url)
    
    message.success('CSV导出成功')
    logger.info(`导出CSV: ${dataSource.value.length} 条记录`)
  } catch (error) {
    logger.error('CSV导出失败:', error)
    message.error('CSV导出失败')
  }
}

/**
 * 导出为JSON
 */
const exportToJSON = () => {
  try {
    if (dataSource.value.length === 0) {
      message.warning('没有可导出的数据')
      return
    }

    const jsonStr = JSON.stringify(dataSource.value, null, 2)
    const blob = new Blob([jsonStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `数据源_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`
    link.click()
    URL.revokeObjectURL(url)
    
    message.success('JSON导出成功')
    logger.info(`导出JSON: ${dataSource.value.length} 条记录`)
  } catch (error) {
    logger.error('JSON导出失败:', error)
    message.error('JSON导出失败')
  }
}

/**
 * 清空数据源
 */
const clearDataSource = () => {
  Modal.confirm({
    title: '确认清空',
    content: `确定要清空所有数据吗？共 ${dataSource.value.length} 条记录将被删除。`,
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk() {
      const count = dataSource.value.length
      dataSource.value = []
      message.success(`已清空 ${count} 条数据`)
      logger.info(`数据源已清空: ${count} 条记录`)
    }
  })
}
</script>

<style lang="less" scoped>
.data-source-panel {
  height: 100%;
  display: flex;
  flex-direction: column;

  .data-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid @border-color-light;
    margin-bottom: 8px;
    font-weight: 500;
  }

  .data-preview {
    flex: 1;
    overflow: auto;
  }

  .empty-data {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.import-options {
  .import-section {
    margin-top: 16px;
    padding: 16px;
    background: @background-color-light;
    border-radius: @border-radius-base;

    .import-tips {
      margin-top: 8px;
      font-size: 12px;
      color: @text-color-secondary;

      p {
        margin: 4px 0;
      }
    }
  }

  .preview-section {
    margin-top: 16px;
    padding: 16px;
    border: 1px solid @border-color-light;
    border-radius: @border-radius-base;

    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 500;
    }
  }
}
</style>