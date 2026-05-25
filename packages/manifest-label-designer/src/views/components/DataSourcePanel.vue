<template>
  <div class="data-source-panel">
    <div class="data-header">
      <span>数据源管理</span>
      <a-button type="primary" size="small" @click="showImportDialog = true">
        <template #icon><ImportOutlined /></template>
        导入数据
      </a-button>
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
          <a-radio value="excel">Excel文件</a-radio>
          <a-radio value="json">JSON数据</a-radio>
          <a-radio value="manual">手动输入</a-radio>
        </a-radio-group>

        <div v-if="importType === 'excel'" class="import-section">
          <a-upload
            :file-list="fileList"
            :before-upload="handleFileUpload"
            @remove="handleFileRemove"
            accept=".xlsx,.xls,.csv"
          >
            <a-button>
              <template #icon><UploadOutlined /></template>
              选择Excel文件
            </a-button>
          </a-upload>
          <div class="import-tips">
            <p>支持 .xlsx, .xls, .csv 格式</p>
            <p>第一行将作为列标题</p>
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
import { ImportOutlined, UploadOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
// import * as XLSX from 'xlsx' // 需要安装 xlsx 包

const showImportDialog = ref(false)
const importType = ref('excel')
const fileList = ref<any[]>([])
const jsonData = ref('')
const manualRows = ref(10)
const manualColumns = ref<string[]>(['productCode', 'productName', 'quantity'])
const previewData = ref<any[]>([])
const dataSource = ref<any[]>([])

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

const handleFileUpload = (file: File) => {
  // 简化版本，实际使用时需要安装 xlsx 包
  message.info('Excel导入功能需要安装 xlsx 依赖包')
  
  // 模拟数据用于演示
  const mockData = [
    { productCode: '000000003030201234', productName: '活塞4J/S32-175GT15-101', quantity: '500' },
    { productCode: '000000003030201235', productName: '活塞4J/S32-175GT15-102', quantity: '300' },
    { productCode: '000000003030201236', productName: '活塞4J/S32-175GT15-103', quantity: '200' }
  ]
  
  previewData.value = mockData
  fileList.value = [file]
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
        importedData = JSON.parse(jsonData.value)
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
    showImportDialog.value = false
    message.success(`成功导入 ${importedData.length} 条数据`)
  } catch (error) {
    message.error('数据导入失败，请检查数据格式')
  }
}

const generateManualData = () => {
  const data = []
  for (let i = 0; i < manualRows.value; i++) {
    const row: any = {}
    manualColumns.value.forEach((col, index) => {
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