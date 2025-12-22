<template>
  <div class="receiving-container">
    <div class="header">
      <h2>收货需求管理</h2>
      <a-button type="primary" @click="addReceivingRecord">
        <template #icon><PlusOutlined /></template>
        新增收货需求
      </a-button>
    </div>

    <!-- 收货需求表格 -->
    <a-table
      :columns="columns"
      :data-source="receivingData"
      :pagination="pagination"
      :loading="loading"
      row-key="id"
      class="receiving-table"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <a-space>
            <a-button type="primary" size="small" @click="openPrintDialog(record as ReceivingRecord)">
              生成条码
            </a-button>
            <a-button size="small" @click="editRecord(record as ReceivingRecord)">编辑</a-button>
            <a-popconfirm
              title="确定删除这条记录吗？"
              @confirm="deleteRecord(record.id)"
              ok-text="确定"
              cancel-text="取消"
            >
              <a-button danger size="small">删除</a-button>
            </a-popconfirm>
          </a-space>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag :color="getStatusColor(record.status)">
            {{ getStatusText(record.status) }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'materialDescription'">
          <a-tooltip :title="record.materialDescription">
            <span>{{ record.materialDescription }}</span>
          </a-tooltip>
        </template>
      </template>
    </a-table>

    <!-- 条码打印配置弹窗 -->
    <a-modal
      v-model:open="printDialogVisible"
      title="条码打印配置"
      width="900px"
      @ok="handlePrint"
      @cancel="closePrintDialog"
      :confirm-loading="printing"
      :ok-text="printing ? '打印中...' : '开始打印'"
      cancel-text="取消"
    >
      <a-form
        ref="printFormRef"
        :model="printForm"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 18 }"
      >
        <!-- 简化的连接提示信息 -->
        <a-alert
          v-if="!printerConnected"
          message="请先连接打印机，建议使用Chrome浏览器"
          type="warning"
          :closable="false"
          style="margin-bottom: 16px"
        />
        <a-alert
          v-if="printerConnected"
          message="打印机已连接，可以开始打印"
          type="success"
          :closable="false"
          style="margin-bottom: 16px"
        />

        <!-- 打印机配置 -->
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="打印机" name="printer">
              <a-select
                v-model:value="printForm.printer"
                placeholder="选择打印机"
                :options="printerOptions"
                size="small"
              />
            </a-form-item>
          </a-col>
          <a-col :span="5">
            <a-form-item label="状态">
              <a-tag :color="printerConnected ? 'green' : 'red'" size="small">
                {{ printerConnected ? '已连接' : '未连接' }}
              </a-tag>
            </a-form-item>
          </a-col>
          <a-col :span="5">
            <a-form-item label="连接">
              <a-button
                size="small"
                :loading="connecting"
                @click="connectPrinter"
              >
                {{ printerConnected ? '断开' : '连接' }}
              </a-button>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="测试">
              <a-button
                size="small"
                :disabled="!printerConnected"
                @click="printTest"
              >
                测试打印
              </a-button>
            </a-form-item>
          </a-col>
        </a-row>

        <a-divider style="margin: 16px 0" />

        <!-- 模板选择 -->
        <TemplateSelector
          v-model="printForm.templateId"
          category="receiving"
          @template-change="handleTemplateChange"
        />

        <a-divider style="margin: 16px 0" />

        <!-- 打印方式选择 -->
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="打印方式" name="printMode">
              <a-radio-group v-model:value="printForm.printMode" @change="handlePrintModeChange">
                <a-radio value="command">指令方式</a-radio>
                <a-radio value="image">图片方式</a-radio>
                <a-radio value="smart">智能选择</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="操作">
              <a-space>
                <a-button 
                  size="small" 
                  :disabled="!selectedTemplate || !printForm.materialCode"
                  @click="generatePreview"
                >
                  生成预览
                </a-button>
                <a-button 
                  size="small" 
                  :disabled="!previewImageUrl"
                  @click="downloadPreview"
                >
                  下载预览
                </a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>

        <!-- 图片预览 -->
        <div v-if="previewImageUrl" style="margin: 16px 0;">
          <a-divider style="margin: 16px 0">打印预览</a-divider>
          <div style="text-align: center; padding: 16px; border: 1px dashed #d9d9d9; border-radius: 6px;">
            <img 
              :src="previewImageUrl" 
              alt="打印预览" 
              style="max-width: 100%; max-height: 400px; border: 1px solid #f0f0f0;"
            />
            <div style="margin-top: 8px; color: #666; font-size: 12px;">
              预览图片 - {{ 
                printForm.printMode === 'image' ? '图片方式' : 
                printForm.printMode === 'smart' ? '智能选择' : 
                '指令方式' 
              }}
            </div>
          </div>
        </div>

        <a-divider style="margin: 16px 0" />

        <!-- 核心信息 - 统一布局 -->
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="物料编码" name="materialCode">
              <a-input v-model:value="printForm.materialCode" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="供应商" name="supplier">
              <a-input v-model:value="printForm.supplier" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="令号" name="orderNumber">
              <a-input v-model:value="printForm.orderNumber" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="批次号" name="batchNumber">
              <a-input v-model:value="printForm.batchNumber" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="数量" name="quantity">
              <a-input-number
                v-model:value="printForm.quantity"
                :min="1"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="单位" name="unit">
              <a-input v-model:value="printForm.unit" placeholder="个" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="供应商代码" name="supplierCode">
              <a-input v-model:value="printForm.supplierCode" placeholder="可选" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="箱号" name="boxNumber">
              <a-input v-model:value="printForm.boxNumber" placeholder="1" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="颜色" name="color">
              <a-input v-model:value="printForm.color" placeholder="黑色" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="标签个数" name="labelCount">
              <a-input-number
                v-model:value="printForm.labelCount"
                :min="1"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="16">
            <a-form-item label="物料描述" name="materialDescription">
              <a-textarea 
                v-model:value="printForm.materialDescription" 
                :rows="2" 
                placeholder="请输入物料描述"
                :maxlength="200"
                show-count
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>

      <!-- 打印进度条 -->
      <div v-if="printing" style="margin-top: 16px;">
        <a-divider style="margin: 16px 0" />
        <div style="display: flex; align-items: center; gap: 12px;">
          <a-spin size="small" />
          <span>正在发送数据到打印机...</span>
          <a-progress 
            :percent="printTotal > 0 ? Math.round((printProgress / printTotal) * 100) : 0"
            :show-info="true"
            size="small"
            style="flex: 1"
          />
          <span style="font-size: 12px; color: #666;">
            {{ printProgress }}/{{ printTotal }} 字节
          </span>
        </div>
      </div>
    </a-modal>

    <!-- 新增/编辑收货需求弹窗 -->
    <a-modal
      v-model:open="editDialogVisible"
      :title="editingRecord ? '编辑收货需求' : '新增收货需求'"
      width="800px"
      @ok="handleSaveRecord"
      @cancel="closeEditDialog"
      ok-text="确定"
      cancel-text="取消"
    >
      <a-form
        ref="editFormRef"
        :model="editForm"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 18 }"
      >
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="令号" name="orderNumber" :rules="[{ required: true, message: '请输入令号' }]">
              <a-input v-model:value="editForm.orderNumber" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="供应商" name="supplier" :rules="[{ required: true, message: '请输入供应商' }]">
              <a-input v-model:value="editForm.supplier" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="物料编码" name="materialCode" :rules="[{ required: true, message: '请输入物料编码' }]">
              <a-input v-model:value="editForm.materialCode" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="批次号" name="batchNumber">
              <a-input v-model:value="editForm.batchNumber" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="物料描述" name="materialDescription">
          <a-textarea 
            v-model:value="editForm.materialDescription" 
            :rows="3" 
            placeholder="请输入物料描述"
            :maxlength="200"
            show-count
          />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="数量" name="quantity" :rules="[{ required: true, message: '请输入数量' }]">
              <a-input-number
                v-model:value="editForm.quantity"
                :min="1"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态" name="status">
              <a-select v-model:value="editForm.status">
                <a-select-option value="pending">待收货</a-select-option>
                <a-select-option value="received">已收货</a-select-option>
                <a-select-option value="completed">已完成</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { bluetoothPrinter, type LabelData } from '@/utils/bluetoothPrinter'
import type { Template } from '@/types'
import TemplateSelector from '@/components/TemplateSelector.vue'

// 接口定义
interface ReceivingRecord {
  id: string
  orderNumber: string
  supplier: string
  materialCode: string
  batchNumber: string
  materialDescription: string
  quantity: number
  status: 'pending' | 'received' | 'completed'
  createTime: string
}

interface PrintForm {
  printer: string
  templateId: string
  printMode: 'command' | 'image' | 'smart' // 新增打印方式选择：指令、图片、智能选择
  orderNumber: string
  supplier: string
  materialCode: string
  batchNumber: string
  materialDescription: string
  quantity: number
  labelCount: number
  // 扩展字段
  supplierCode: string
  unit: string
  boxNumber: string
  color: string
}

// 响应式数据
const loading = ref(false)
const receivingData = ref<ReceivingRecord[]>([])
const printDialogVisible = ref(false)
const editDialogVisible = ref(false)
const editingRecord = ref<ReceivingRecord | null>(null)
const printerConnected = ref(false)
const connecting = ref(false)
const printing = ref(false)
const printProgress = ref(0)
const printTotal = ref(0)
const selectedTemplate = ref<Template | null>(null)
const previewImageUrl = ref<string>('') // 新增图片预览

// 表单引用
const printFormRef = ref()
const editFormRef = ref()

// 打印表单数据
const printForm = reactive<PrintForm>({
  printer: 'GP-M322',
  templateId: '',
  printMode: 'command', // 默认使用指令方式
  orderNumber: '',
  supplier: '',
  materialCode: '',
  batchNumber: '',
  materialDescription: '',
  quantity: 1,
  labelCount: 1,
  // 扩展字段
  supplierCode: '',
  unit: '个',
  boxNumber: '1',
  color: '黑色'
})

// 编辑表单数据
const editForm = reactive({
  orderNumber: '',
  supplier: '',
  materialCode: '',
  batchNumber: '',
  materialDescription: '',
  quantity: 1,
  status: 'pending' as const
})

// 打印机选项
const printerOptions = [
  { label: '佳博GP-M322便携式打印机（蓝牙）', value: 'GP-M322' },
  { label: '其他蓝牙打印机', value: 'other' }
]

// 表格列配置
const columns: TableColumnsType = [
  {
    title: '令号',
    dataIndex: 'orderNumber',
    key: 'orderNumber',
    width: 140
  },
  {
    title: '供应商',
    dataIndex: 'supplier',
    key: 'supplier',
    width: 120
  },
  {
    title: '物料编码',
    dataIndex: 'materialCode',
    key: 'materialCode',
    width: 110
  },
  {
    title: '批次号',
    dataIndex: 'batchNumber',
    key: 'batchNumber',
    width: 130
  },
  {
    title: '物料描述',
    dataIndex: 'materialDescription',
    key: 'materialDescription',
    ellipsis: true,
    width: 200
  },
  {
    title: '数量',
    dataIndex: 'quantity',
    key: 'quantity',
    width: 80,
    align: 'center'
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 90,
    align: 'center'
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 160
  },
  {
    title: '操作',
    key: 'action',
    width: 220,
    fixed: 'right',
    align: 'center'
  }
]

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条记录`
})

// 状态相关方法
const getStatusColor = (status: string) => {
  const colorMap = {
    pending: 'orange',
    received: 'blue',
    completed: 'green'
  }
  return colorMap[status as keyof typeof colorMap] || 'default'
}

const getStatusText = (status: string) => {
  const textMap = {
    pending: '待收货',
    received: '已收货',
    completed: '已完成'
  }
  return textMap[status as keyof typeof textMap] || status
}

// 打印机连接方法
const connectPrinter = async () => {
  connecting.value = true
  try {
    if (printerConnected.value) {
      await bluetoothPrinter.disconnect()
      printerConnected.value = false
      message.success('断开连接成功')
    } else {
      await bluetoothPrinter.connect()
      printerConnected.value = true
      message.success('连接成功')
    }
  } catch (error) {
    const errorMessage = (error as Error).message
    if (errorMessage.includes('User cancelled')) {
      message.info('用户取消了设备选择')
    } else if (errorMessage.includes('Bluetooth')) {
      message.error('蓝牙连接失败，请确保设备已开启蓝牙并且打印机处于配对模式')
    } else {
      message.error(errorMessage || '操作失败')
    }
  } finally {
    connecting.value = false
  }
}

// 打印方法
const handlePrint = async () => {
  if (!printerConnected.value) {
    message.error('请先连接打印机')
    return
  }

  printing.value = true
  printProgress.value = 0
  printTotal.value = 0

  try {
    const labelData: LabelData = {
      orderNumber: printForm.orderNumber,
      supplier: printForm.supplier,
      materialCode: printForm.materialCode,
      batchNumber: printForm.batchNumber,
      materialDescription: printForm.materialDescription,
      quantity: printForm.quantity,
      labelCount: printForm.labelCount,
      // 扩展字段
      supplierCode: printForm.supplierCode,
      unit: printForm.unit,
      boxNumber: printForm.boxNumber,
      color: printForm.color
    }

    // 进度回调函数
    const onProgress = (progress: number, total: number) => {
      printProgress.value = progress
      printTotal.value = total
    }
    
    if (selectedTemplate.value) {
      // 根据打印方式选择不同的打印方法
      if (printForm.printMode === 'image') {
        await bluetoothPrinter.printWithTemplateAsImage(selectedTemplate.value, labelData, onProgress)
        message.success(`使用图片方式打印成功！已发送 ${labelData.labelCount} 张标签到打印机`)
      } else if (printForm.printMode === 'smart') {
        await bluetoothPrinter.printWithTemplateSmart(selectedTemplate.value, labelData, onProgress)
        message.success(`使用智能选择打印成功！已发送 ${labelData.labelCount} 张标签到打印机`)
      } else {
        await bluetoothPrinter.printWithTemplate(selectedTemplate.value, labelData, onProgress)
        message.success(`使用指令方式打印成功！已发送 ${labelData.labelCount} 张标签到打印机`)
      }
    } else {
      // 使用简单打印 - 使用默认尺寸
      await bluetoothPrinter.printLabel(labelData, 70, 50, onProgress)
      message.success(`简单打印成功！已发送 ${labelData.labelCount} 张标签到打印机`)
    }
    
    printDialogVisible.value = false
  } catch (error) {
    console.error('打印失败:', error)
    message.error('打印失败: ' + (error as Error).message)
  } finally {
    printing.value = false
    printProgress.value = 0
    printTotal.value = 0
  }
}

// 打印方式变化处理
const handlePrintModeChange = () => {
  // 清除之前的预览
  previewImageUrl.value = ''
}

// 生成预览
const generatePreview = async () => {
  if (!selectedTemplate.value) {
    message.error('请先选择模板')
    return
  }

  try {
    const labelData: LabelData = {
      orderNumber: printForm.orderNumber || 'RO202412200001',
      supplier: printForm.supplier || '测试供应商',
      materialCode: printForm.materialCode || 'MAT001',
      batchNumber: printForm.batchNumber || 'BATCH001',
      materialDescription: printForm.materialDescription || '测试物料描述',
      quantity: printForm.quantity || 100,
      labelCount: 1,
      supplierCode: printForm.supplierCode || 'SUP001',
      unit: printForm.unit || '个',
      boxNumber: printForm.boxNumber || '1',
      color: printForm.color || '黑色'
    }

    if (printForm.printMode === 'image') {
      // 图片方式预览
      const imageUrl = await bluetoothPrinter.previewTemplateAsImage(selectedTemplate.value, labelData)
      previewImageUrl.value = imageUrl
      message.success('图片预览生成成功')
    } else if (printForm.printMode === 'smart') {
      // 智能选择预览（暂时也用图片方式显示）
      const imageUrl = await bluetoothPrinter.previewTemplateAsImage(selectedTemplate.value, labelData)
      previewImageUrl.value = imageUrl
      message.success('智能选择预览生成成功（以图片形式显示）')
    } else {
      // 指令方式预览（暂时也用图片方式显示）
      const imageUrl = await bluetoothPrinter.previewTemplateAsImage(selectedTemplate.value, labelData)
      previewImageUrl.value = imageUrl
      message.success('指令预览生成成功（以图片形式显示）')
    }
  } catch (error) {
    console.error('预览生成失败:', error)
    message.error('预览生成失败: ' + (error as Error).message)
  }
}

// 下载预览
const downloadPreview = () => {
  if (!previewImageUrl.value) {
    message.error('没有可下载的预览图片')
    return
  }

  try {
    const link = document.createElement('a')
    link.href = previewImageUrl.value
    link.download = `label-preview-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    message.success('预览图片下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    message.error('下载失败')
  }
}

// 模板变化处理
const handleTemplateChange = (template: Template | null) => {
  selectedTemplate.value = template
}

// 测试打印
const printTest = async () => {
  try {
    // 使用当前选择的模板尺寸进行测试
    const width = selectedTemplate.value?.canvasConfig.width || 80
    const height = selectedTemplate.value?.canvasConfig.height || 50
    await bluetoothPrinter.printTestPage(width, height)
    message.success('测试打印成功！请检查打印机是否有输出')
  } catch (error) {
    console.error('测试打印失败:', error)
    message.error('测试打印失败: ' + (error as Error).message)
  }
}

// 表格操作方法
const openPrintDialog = (record: ReceivingRecord) => {
  // 填充打印表单数据
  Object.assign(printForm, {
    templateId: '', // 重置模板选择
    orderNumber: record.orderNumber,
    supplier: record.supplier,
    materialCode: record.materialCode,
    batchNumber: record.batchNumber,
    materialDescription: record.materialDescription,
    quantity: record.quantity,
    labelCount: 1,
    // 扩展字段设置默认值
    supplierCode: record.supplier.substring(0, 6) + '001' || '', // 从供应商名称生成供应商编号
    unit: '个',
    boxNumber: '1',
    color: '黑色'
  })
  
  // 重置模板选择
  selectedTemplate.value = null
  
  printDialogVisible.value = true
}

const closePrintDialog = () => {
  printDialogVisible.value = false
}

const addReceivingRecord = () => {
  editingRecord.value = null
  Object.assign(editForm, {
    orderNumber: '',
    supplier: '',
    materialCode: '',
    batchNumber: '',
    materialDescription: '',
    quantity: 1,
    status: 'pending'
  })
  editDialogVisible.value = true
}

const editRecord = (record: ReceivingRecord) => {
  editingRecord.value = record
  Object.assign(editForm, {
    orderNumber: record.orderNumber,
    supplier: record.supplier,
    materialCode: record.materialCode,
    batchNumber: record.batchNumber,
    materialDescription: record.materialDescription,
    quantity: record.quantity,
    status: record.status
  })
  editDialogVisible.value = true
}

const closeEditDialog = () => {
  editDialogVisible.value = false
  editingRecord.value = null
}

const handleSaveRecord = async () => {
  try {
    await editFormRef.value.validate()
    
    if (editingRecord.value) {
      // 编辑现有记录
      const index = receivingData.value.findIndex(item => item.id === editingRecord.value!.id)
      if (index !== -1) {
        receivingData.value[index] = {
          ...receivingData.value[index],
          orderNumber: editForm.orderNumber,
          supplier: editForm.supplier,
          materialCode: editForm.materialCode,
          batchNumber: editForm.batchNumber,
          materialDescription: editForm.materialDescription,
          quantity: editForm.quantity,
          status: editForm.status
        }
      }
      message.success('更新成功')
    } else {
      // 新增记录
      const newRecord: ReceivingRecord = {
        id: Date.now().toString(),
        orderNumber: editForm.orderNumber,
        supplier: editForm.supplier,
        materialCode: editForm.materialCode,
        batchNumber: editForm.batchNumber,
        materialDescription: editForm.materialDescription,
        quantity: editForm.quantity,
        status: editForm.status,
        createTime: new Date().toLocaleString()
      }
      receivingData.value.unshift(newRecord)
      message.success('新增成功')
    }
    
    editDialogVisible.value = false
  } catch (error) {
    console.error('保存失败:', error)
  }
}

const deleteRecord = (id: string) => {
  const index = receivingData.value.findIndex(item => item.id === id)
  if (index !== -1) {
    receivingData.value.splice(index, 1)
    message.success('删除成功')
  }
}

// 初始化数据
const initData = () => {
  // 模拟数据
  receivingData.value = [
    {
      id: '1',
      orderNumber: 'RO202412200001',
      supplier: '上海供应商A',
      materialCode: 'MAT001',
      batchNumber: 'BATCH20241220001',
      materialDescription: '高强度钢材，规格50*30*2mm',
      quantity: 100,
      status: 'pending',
      createTime: '2024-12-20 09:00:00'
    },
    {
      id: '2',
      orderNumber: 'RO202412200002',
      supplier: '北京供应商B',
      materialCode: 'MAT002',
      batchNumber: 'BATCH20241220002',
      materialDescription: '铝合金板材，厚度5mm',
      quantity: 50,
      status: 'received',
      createTime: '2024-12-20 10:30:00'
    },
    {
      id: '3',
      orderNumber: 'RO202412200003',
      supplier: '深圳供应商C',
      materialCode: 'MAT003',
      batchNumber: 'BATCH20241220003',
      materialDescription: '不锈钢管材，直径25mm',
      quantity: 200,
      status: 'completed',
      createTime: '2024-12-20 11:15:00'
    }
  ]
  pagination.total = receivingData.value.length
}

onMounted(() => {
  initData()
})
</script>

<style scoped lang="less">
.receiving-container {
  padding: 24px;
  background: #fff;
  min-height: 100vh;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }
  }

  .receiving-table {
    :deep(.ant-table-thead > tr > th) {
      background: #fafafa;
      font-weight: 600;
    }
    
    :deep(.ant-table-tbody > tr > td) {
      padding: 12px 16px;
    }
    
    // 响应式处理
    @media (max-width: 1200px) {
      :deep(.ant-table-container) {
        overflow-x: auto;
      }
    }
  }

  .device-info {
    color: #666;
    font-size: 12px;
    font-style: italic;
  }
  
  // 弹窗内的提示信息样式
  :deep(.ant-alert) {
    margin-top: 8px;
    
    .ant-alert-description {
      font-size: 12px;
      line-height: 1.4;
    }
  }
  
  // 表单项间距调整
  :deep(.ant-form-item) {
    margin-bottom: 16px;
  }
}
</style>