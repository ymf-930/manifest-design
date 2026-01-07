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
              <template #icon><PrinterOutlined /></template>
              打印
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
      width="1200px"
      @ok="handlePrint"
      @cancel="closePrintDialog"
      :confirm-loading="printing"
      :ok-text="printing ? '打印中...' : '开始打印'"
      cancel-text="取消"
      class="print-config-modal"
    >
      <div class="print-config-container">
        <!-- 标签数据区域 -->
        <div class="config-section" style="margin-top: 20px;">
          <a-form
            ref="printFormRef"
            :model="printForm"
            :label-col="{ span: 6 }"
            :wrapper-col="{ span: 18 }"
            class="label-data-form"
          >
            <a-row :gutter="24">
              <a-col :span="8">
                <a-form-item label="物料编码" name="materialCode" :rules="[{ required: true, message: '请输入物料编码' }]">
                  <a-input v-model:value="printForm.materialCode" placeholder="请输入物料编码" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="供应商" name="supplier" :rules="[{ required: true, message: '请输入供应商' }]">
                  <a-input v-model:value="printForm.supplier" placeholder="请输入供应商" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="令号" name="orderNumber" :rules="[{ required: true, message: '请输入令号' }]">
                  <a-input v-model:value="printForm.orderNumber" placeholder="请输入令号" />
                </a-form-item>
              </a-col>
            </a-row>

            <a-row :gutter="24">
              <a-col :span="8">
                <a-form-item label="批次号" name="batchNumber">
                  <a-input v-model:value="printForm.batchNumber" placeholder="可选" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="数量" name="quantity" :rules="[{ required: true, message: '请输入数量' }]">
                  <a-input-number
                    v-model:value="printForm.quantity"
                    :min="1"
                    placeholder="请输入数量"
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

            <a-row :gutter="24">
              <a-col :span="8">
                <a-form-item label="供应商代码" name="supplierCode">
                  <a-input v-model:value="printForm.supplierCode" placeholder="可选" />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="箱号" name="boxNumber">
                  <a-input v-model:value="printForm.boxNumber" placeholder="1" />
                </a-form-item>
              </a-col>
            </a-row>

            <a-row :gutter="24">
              <a-col :span="24">
                <a-form-item label="物料描述" name="materialDescription" :label-col="{ span: 2 }" :wrapper-col="{ span: 22 }">
                  <a-textarea 
                    v-model:value="printForm.materialDescription" 
                    :rows="2" 
                    placeholder="请输入物料描述（可选）"
                    :maxlength="200"
                    show-count
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>
        </div>

        <!-- 打印配置区域 -->
        <div class="config-section">
          <div class="section-header">
            <h3>打印配置</h3>
            <span class="section-desc">设置打印机连接、模板和打印参数</span>
          </div>
          <a-form
            :model="printForm"
            :label-col="{ span: 3 }"
            :wrapper-col="{ span: 21 }"
            class="print-config-form"
          >
            <!-- 模板提示 -->
            <div v-if="selectedTemplate" style="margin-bottom: 16px;">
              <a-alert 
                :message="`已选择模板：${selectedTemplate.name}，尺寸: ${selectedTemplate.canvasConfig.width}×${selectedTemplate.canvasConfig.height}mm`"
                type="success"
                :closable="false"
                show-icon
                style="border-radius: 6px;"
              />
            </div>

            <!-- 打印类型选择 -->
            <a-form-item label="打印类型">
              <a-radio-group v-model:value="printForm.printType" @change="handlePrintTypeChange">
                <a-radio-button value="bluetooth">蓝牙打印</a-radio-button>
                <a-radio-button value="local">本地打印</a-radio-button>
              </a-radio-group>
            </a-form-item>

            <!-- 蓝牙打印配置 -->
            <template v-if="printForm.printType === 'bluetooth'">
              <a-form-item label="蓝牙连接">
                <div class="printer-config">
                  <div class="printer-main-row">
                    <a-button
                      :loading="connecting || autoConnecting"
                      @click="connectPrinter"
                      :type="printerConnected ? 'default' : 'primary'"
                      size="middle"
                    >
                      {{ printerConnected ? '断开连接' : '连接蓝牙打印机' }}
                    </a-button>
                    
                    <a-tag 
                      :color="printerConnected ? 'success' : (autoConnecting ? 'processing' : 'error')" 
                      class="connection-status"
                    >
                      <template #icon>
                        <span class="status-dot"></span>
                      </template>
                      {{ autoConnecting ? '自动连接中...' : (printerConnected ? '已连接' : '未连接') }}
                    </a-tag>
                    
                    <a-button type="text" size="small" @click="showBrowserSupport" title="浏览器支持诊断">
                      <template #icon>
                        <SettingOutlined />
                      </template>
                    </a-button>
                  </div>
                  
                  <div v-if="savedPrinterInfo" class="printer-status-row">
                    <div class="saved-printer-info">
                      <a-tooltip :title="`上次连接: ${savedPrinterInfo.lastConnected.toLocaleString()}`">
                        <span class="saved-device">
                          <span class="device-icon">📱</span>
                          {{ savedPrinterInfo.deviceName }}
                        </span>
                      </a-tooltip>
                    </div>
                    <a-button type="link" size="small" @click="clearSavedPrinter" style="color: #ff4d4f;">
                      清除配置
                    </a-button>
                  </div>
                </div>
              </a-form-item>
            </template>

            <!-- 本地打印配置 -->
            <template v-if="printForm.printType === 'local'">
              <a-form-item label="本地打印机">
                <div class="printer-config">
                  <div class="printer-main-row">
                    <a-select
                      v-model:value="printForm.localPrinterName"
                      placeholder="选择本地打印机"
                      :loading="loadingPrinters"
                      :options="localPrinterOptions"
                      style="width: 100%; max-width: 400px;"
                    />
                    <a-button 
                      type="default" 
                      size="middle"
                      @click="loadLocalPrinters"
                      :loading="loadingPrinters"
                    >
                      刷新列表
                    </a-button>
                  </div>
                  
                  <div v-if="!printerServiceAvailable" class="printer-status-row">
                    <a-alert
                      message="打印服务不可用"
                      description="请确保打印机桥接服务正在运行（http://localhost:8899）"
                      type="warning"
                      show-icon
                      :closable="false"
                    />
                  </div>
                </div>
              </a-form-item>

              <!-- 本地打印方式选择 -->
              <a-form-item label="打印方式">
                <a-radio-group v-model:value="printForm.localPrintMode" @change="handleLocalPrintModeChange">
                  <a-radio-button value="html">HTML格式</a-radio-button>
                  <a-radio-button value="image">图片格式</a-radio-button>
                  <a-radio-button value="text">纯文本</a-radio-button>
                </a-radio-group>
                <div class="print-mode-description">
                  <span v-if="printForm.localPrintMode === 'html'" class="mode-desc">
                    适用于支持HTML的打印机，保持基本布局，支持表格
                  </span>
                  <span v-else-if="printForm.localPrintMode === 'image'" class="mode-desc">
                    适用于所有打印机，完整保持模板样式，包含条码和二维码
                  </span>
                  <span v-else-if="printForm.localPrintMode === 'text'" class="mode-desc">
                    适用于普通打印机，简单文本格式，不支持图形元素
                  </span>
                </div>
              </a-form-item>
            </template>

            <!-- 模板和打印配置 - 两行网格布局 -->
            <!-- 第一行：模板选择和预览 -->
            <a-row :gutter="24">
              <a-col :span="12">
                <a-form-item label="模板选择" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
                  <TemplateSelector
                    v-model="printForm.templateId"
                    category="receiving"
                    @template-change="handleTemplateChange"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="预览操作" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
                  <a-space>
                    <a-button 
                      :disabled="!selectedTemplate || !printForm.materialCode"
                      @click="generatePreview"
                      type="primary"
                      ghost
                    >
                      生成预览
                    </a-button>
                    <a-button 
                      :disabled="!previewImageUrl"
                      @click="downloadPreview"
                    >
                      下载
                    </a-button>
                  </a-space>
                </a-form-item>
              </a-col>
            </a-row>

            <!-- 第二行：打印方式和数量 -->
            <a-row :gutter="24">
              <a-col :span="12" v-if="printForm.printType === 'bluetooth'">
                <a-form-item label="打印方式" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
                  <a-radio-group v-model:value="printForm.printMode" @change="handlePrintModeChange">
                    <a-radio-button value="command">指令方式</a-radio-button>
                    <a-radio-button value="image">图片方式</a-radio-button>
                  </a-radio-group>
                </a-form-item>
              </a-col>
              <a-col :span="printForm.printType === 'bluetooth' ? 12 : 24">
                <a-form-item label="打印数量" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
                  <a-input-number
                    v-model:value="printForm.labelCount"
                    :min="1"
                    :max="100"
                    placeholder="1"
                    style="width: 120px;"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>
        </div>

        <!-- 打印进度 -->
        <div v-if="printing" class="config-section">
          <div class="section-header">
            <h3>打印进度</h3>
            <span class="section-desc">正在发送数据到打印机</span>
          </div>
          <div class="progress-container">
            <a-spin size="small" />
            <span class="progress-text">正在发送数据到打印机...</span>
            <a-progress 
              :percent="printTotal > 0 ? Math.round((printProgress / printTotal) * 100) : 0"
              :show-info="true"
              size="small"
              class="progress-bar"
            />
            <span class="progress-info">
              {{ printProgress }}/{{ printTotal }} 字节
            </span>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 打印预览弹窗 -->
    <a-modal
      v-model:open="previewDialogVisible"
      title="打印预览"
      width="800px"
      :footer="null"
      centered
    >
      <div class="preview-modal-content">
        <div class="preview-info">
          <a-tag color="blue">
            预览模式
          </a-tag>
          <span style="margin-left: 8px;">
            {{ selectedTemplate?.name || '未选择模板' }}
          </span>
        </div>
        <div class="preview-image-container">
          <img 
            v-if="previewImageUrl"
            :src="previewImageUrl" 
            alt="打印预览" 
            class="preview-modal-image"
          />
          <div v-else class="preview-loading">
            <a-spin size="large" />
            <p>正在生成预览...</p>
          </div>
        </div>
        <div class="preview-actions">
          <a-space>
            <a-button 
              :disabled="!previewImageUrl"
              @click="downloadPreview"
              type="primary"
            >
              下载预览
            </a-button>
            <a-button @click="closePreviewDialog">
              关闭
            </a-button>
          </a-space>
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
import { ref, reactive, computed, onMounted, h } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { 
  PlusOutlined, 
  SettingOutlined, 
  PrinterOutlined
} from '@ant-design/icons-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { bluetoothPrinter, type LabelData } from '@/utils/bluetoothPrinter'
import { templateToLocalPrint } from '@/utils/templateToLocalPrint'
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

interface LocalPrinterInfo {
  name: string
  status: string
  isDefault: boolean
  location?: string
  comment?: string
}

interface PrintForm {
  printer: string
  templateId: string
  printType: 'bluetooth' | 'local' // 打印类型：蓝牙打印、本地打印
  printMode: 'command' | 'image' // 打印方式选择：指令、图片（仅蓝牙打印使用）
  localPrintMode: 'text' | 'html' | 'image' | 'zpl' // 本地打印方式：文本、HTML、图片、ZPL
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
  // 本地打印相关
  localPrinterName: string
}

// 响应式数据
const loading = ref(false)
const receivingData = ref<ReceivingRecord[]>([])
const printDialogVisible = ref(false)
const previewDialogVisible = ref(false)
const editDialogVisible = ref(false)
const editingRecord = ref<ReceivingRecord | null>(null)
const printerConnected = ref(false)
const connecting = ref(false)
const autoConnecting = ref(false)  // 自动连接状态
const savedPrinterInfo = ref<{ deviceName: string; lastConnected: Date } | null>(null)  // 已保存的打印机信息
const printing = ref(false)
const printProgress = ref(0)
const printTotal = ref(0)
const selectedTemplate = ref<Template | null>(null)
const previewImageUrl = ref<string>('') // 新增图片预览

// 本地打印机相关数据
const localPrinters = ref<LocalPrinterInfo[]>([])
const loadingPrinters = ref(false)
const printerServiceAvailable = ref(false)

// 表单引用
const editFormRef = ref()

// 打印表单数据
const printForm = reactive<PrintForm>({
  printer: 'GP-M322',
  templateId: '',
  printType: 'bluetooth', // 默认使用蓝牙打印
  printMode: 'command', // 默认使用指令方式
  localPrintMode: 'zpl', // 默认使用ZPL方式（推荐斑马打印机）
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
  color: '黑色',
  // 本地打印相关
  localPrinterName: ''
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

// 本地打印机选项（计算属性）
const localPrinterOptions = computed(() => {
  return localPrinters.value.map((printer: LocalPrinterInfo) => {
    // 状态显示映射
    const statusDisplayMap: Record<string, string> = {
      'Ready': '就绪',
      'Unknown': '离线',
      'Paused': '暂停',
      'Error': '错误'
    }
    
    const statusDisplay = statusDisplayMap[printer.status] || printer.status
    const isOffline = printer.status === 'Unknown'
    
    return {
      label: `${printer.name}${printer.isDefault ? ' (默认)' : ''}${isOffline ? ' (离线)' : ''}`,
      value: printer.name,
      disabled: isOffline && !printer.name.includes('PDF')
    }
  })
})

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

// API配置
const PRINTER_API_BASE = 'http://localhost:8899'

// 本地打印机相关方法
const checkPrinterService = async () => {
  try {
    const response = await fetch(`${PRINTER_API_BASE}/health`)
    printerServiceAvailable.value = response.ok
  } catch (error) {
    printerServiceAvailable.value = false
  }
}

const loadLocalPrinters = async () => {
  if (!printerServiceAvailable.value) {
    await checkPrinterService()
    if (!printerServiceAvailable.value) {
      message.error('打印服务不可用，请启动打印机桥接服务')
      return
    }
  }

  loadingPrinters.value = true
  try {
    const response = await fetch(`${PRINTER_API_BASE}/api/printers`)
    const data = await response.json()
    
    console.log('=== 打印机接口调试信息 ===')
    console.log('Response status:', response.status)
    console.log('Response data:', JSON.stringify(data, null, 2))
    console.log('========================')
    
    // 处理接口返回格式：{success: true, data: [...]}
    let printersData: any[] = []
    if (data.success && Array.isArray(data.data)) {
      printersData = data.data
    } else if (Array.isArray(data)) {
      // 兼容直接返回数组的情况
      printersData = data
    } else {
      console.error('接口返回格式不正确:', data)
      message.error('获取打印机列表失败：数据格式错误')
      return
    }
    
    if (printersData.length > 0) {
      // 状态映射：将中文状态转换为英文内部状态
      const statusMap: Record<string, string> = {
        '就绪': 'Ready',
        '离线': 'Unknown', 
        '暂停': 'Paused',
        '错误': 'Error'
      }
      
      // 转换数据格式并映射状态
      const normalizedPrinters = printersData.map((printer: any) => ({
        name: printer.name,
        status: statusMap[printer.status] || printer.status,
        isDefault: printer.isDefault || false
      }))
      
      console.log('标准化后的打印机数据:', normalizedPrinters)
      
      // 按状态排序：可用的在前，离线的在后，PDF打印机优先
      const availablePrinters = normalizedPrinters.filter((p: any) => p.status !== 'Unknown' || p.name.includes('PDF'))
      const offlinePrinters = normalizedPrinters.filter((p: any) => p.status === 'Unknown' && !p.name.includes('PDF'))
      
      localPrinters.value = [...availablePrinters, ...offlinePrinters]
      
      // 自动选择打印机优先级：PDF打印机 > 默认打印机 > 第一个可用的
      const pdfPrinter = localPrinters.value.find((p: any) => p.name.includes('PDF'))
      const defaultPrinter = localPrinters.value.find((p: any) => p.isDefault && p.status !== 'Unknown')
      const firstAvailable = availablePrinters[0]
      
      if (!printForm.localPrinterName) {
        printForm.localPrinterName = pdfPrinter?.name || defaultPrinter?.name || firstAvailable?.name || localPrinters.value[0]?.name || ''
      }
      
      console.log('最终打印机列表:', localPrinters.value)
      console.log('选中的打印机:', printForm.localPrinterName)
      
      const availableCount = availablePrinters.length
      const totalCount = localPrinters.value.length
      
      if (availableCount === 0) {
        message.warning('所有打印机都处于离线状态，建议使用PDF打印机进行测试')
      } else {
        message.success(`成功获取到 ${totalCount} 台打印机，其中 ${availableCount} 台可用`)
      }
    } else {
      console.error('接口返回空数据:', data)
      message.error('获取打印机列表失败：没有找到可用的打印机')
    }
  } catch (error) {
    console.error('获取打印机列表失败:', error)
    message.error('无法连接到打印服务，请检查服务是否正常运行')
    printerServiceAvailable.value = false
  } finally {
    loadingPrinters.value = false
  }
}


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
      // 更新保存的打印机信息
      updateSavedPrinterInfo()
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

// 自动连接已保存的打印机
const autoConnectPrinter = async () => {
  autoConnecting.value = true
  try {
    const success = await bluetoothPrinter.autoConnect()
    if (success) {
      printerConnected.value = true
      message.success('自动连接成功')
      updateSavedPrinterInfo()
    } else {
      console.log('自动连接失败，需要手动连接')
      // 不显示错误消息，因为这是正常情况
    }
  } catch (error) {
    console.error('自动连接失败:', error)
    const errorMessage = (error as Error).message
    if (errorMessage.includes('getDevices')) {
      console.log('浏览器不支持自动连接功能，请手动连接')
    }
  } finally {
    autoConnecting.value = false
  }
}

// 更新保存的打印机信息
const updateSavedPrinterInfo = () => {
  savedPrinterInfo.value = bluetoothPrinter.getSavedPrinterInfo()
}

// 清除保存的打印机配置
const clearSavedPrinter = () => {
  bluetoothPrinter.clearSavedConfig()
  savedPrinterInfo.value = null
  message.success('已清除保存的打印机配置')
}

// 检查打印机连接状态
const checkPrinterStatus = () => {
  printerConnected.value = bluetoothPrinter.isConnected
  updateSavedPrinterInfo()
}

// 显示浏览器支持信息
const showBrowserSupport = () => {
  const supportInfo = bluetoothPrinter.getBrowserSupportInfo()
  const autoConnectMethods = bluetoothPrinter.getAutoConnectMethods()
  
  // 构建诊断信息
  const diagnosticInfo = [
    '=== 浏览器支持情况 ===',
    `Web Bluetooth API: ${supportInfo.hasWebBluetooth ? '✅ 支持' : '❌ 不支持'}`,
    `getDevices() 方法: ${supportInfo.hasGetDevices ? '✅ 支持' : '❌ 不支持'}`,
    `requestDevice() 方法: ${supportInfo.hasRequestDevice ? '✅ 支持' : '❌ 不支持'}`,
    `HTTPS 环境: ${supportInfo.isHttps ? '✅ 是' : '❌ 否'}`,
    `Chrome 版本: ${supportInfo.chromeVersion || '未知'}`,
    `可用的自动连接方法: ${autoConnectMethods.length > 0 ? autoConnectMethods.join(', ') : '无'}`,
    '',
    '=== 建议 ===',
  ]
  
  // 添加建议
  if (!supportInfo.hasWebBluetooth) {
    diagnosticInfo.push('• 请使用 Chrome 浏览器')
  }
  if (!supportInfo.isHttps) {
    diagnosticInfo.push('• 请使用 HTTPS 协议访问')
  }
  if (!supportInfo.hasGetDevices) {
    if (supportInfo.chromeVersion && parseInt(supportInfo.chromeVersion) >= 100) {
      diagnosticInfo.push('• 请在 chrome://flags 中搜索并启用 "Web Bluetooth" 相关功能')
      diagnosticInfo.push('• 或者启用 "Experimental Web Platform features"')
    } else {
      diagnosticInfo.push('• 请升级 Chrome 到 100+ 版本')
    }
  }
  
  diagnosticInfo.push('')
  diagnosticInfo.push(`用户代理: ${supportInfo.userAgent}`)
  
  // 使用简单的文本显示
  Modal.info({
    title: '浏览器蓝牙支持诊断',
    content: h('pre', { 
      style: { 
        whiteSpace: 'pre-wrap', 
        fontSize: '13px', 
        lineHeight: '1.5',
        background: '#f5f5f5',
        padding: '16px',
        borderRadius: '6px',
        maxHeight: '400px',
        overflow: 'auto'
      } 
    }, diagnosticInfo.join('\n')),
    width: 600,
    okText: '知道了'
  })
}

// 打印方法
const handlePrint = async () => {
  printing.value = true
  printProgress.value = 0
  printTotal.value = 0

  try {
    if (printForm.printType === 'bluetooth') {
      // 蓝牙打印
      if (!printerConnected.value) {
        message.error('请先连接蓝牙打印机')
        printing.value = false
        return
      }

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
        } else {
          await bluetoothPrinter.printWithTemplate(selectedTemplate.value, labelData, onProgress)
          message.success(`使用指令方式打印成功！已发送 ${labelData.labelCount} 张标签到打印机`)
        }
      } else {
        // 使用简单打印 - 使用默认尺寸
        await bluetoothPrinter.printLabel(labelData, 70, 50, onProgress)
        message.success(`简单打印成功！已发送 ${labelData.labelCount} 张标签到打印机`)
      }
    } else {
      // 本地打印
      if (printForm.localPrintMode === 'zpl') {
        // 使用ZebraPrinter组件处理ZPL打印
        if (!selectedTemplate.value) {
          message.error('ZPL打印需要选择模板')
          printing.value = false
          return
        }
        
        // 关闭当前对话框，显示ZebraPrinter组件
        printDialogVisible.value = false
        printing.value = false
        
        // 调用ZebraPrinter组件
        if (zebraPrinterRef.value) {
          zebraPrinterRef.value.show()
        } else {
          message.error('ZebraPrinter组件未就绪')
        }
        return
      }
      
      // 其他本地打印方式的处理
      if (!printForm.localPrinterName) {
        message.error('请选择本地打印机')
        printing.value = false
        return
      }

      if (!printerServiceAvailable.value) {
        await checkPrinterService()
        if (!printerServiceAvailable.value) {
          message.error('打印服务不可用，请启动打印机桥接服务')
          printing.value = false
          return
        }
      }

      // 准备打印数据
      const printData = {
        materialCode: printForm.materialCode,
        materialDescription: printForm.materialDescription,
        batchNumber: printForm.batchNumber || '',
        supplier: printForm.supplier,
        supplierCode: printForm.supplierCode || '',
        quantity: printForm.quantity,
        unit: printForm.unit || '个',
        boxNumber: printForm.boxNumber || '1',
        color: printForm.color || '黑色',
        orderNumber: printForm.orderNumber,
        barcodeContent: printForm.materialCode || '',
        qrcodeContent: JSON.stringify({
          materialCode: printForm.materialCode,
          supplier: printForm.supplier,
          orderNumber: printForm.orderNumber,
          batchNumber: printForm.batchNumber,
          quantity: printForm.quantity
        })
      }

      let printContent: string
      let contentType: string
      
      if (selectedTemplate.value) {
        // 使用模板打印
        const convertResult = await templateToLocalPrint.convertTemplate(
          selectedTemplate.value, 
          printData, 
          { 
            printMode: printForm.localPrintMode,
            paperSize: 'A4',
            marginTop: 10,
            marginBottom: 10,
            marginLeft: 10,
            marginRight: 10
          }
        )
        printContent = convertResult.content
        contentType = convertResult.contentType
      } else {
        // 使用简单文本打印
        printContent = generateLocalPrintContent()
        contentType = 'text/plain'
      }
      
      // 发送打印请求
      const response = await fetch(`${PRINTER_API_BASE}/api/print`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          printerName: printForm.localPrinterName,
          content: printContent,
          contentType: contentType,
          copies: printForm.labelCount,
          printMode: printForm.localPrintMode
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        message.success(`打印任务已发送到打印机，共 ${printForm.labelCount} 份`)
      } else {
        message.error(`打印失败: ${result.message}`)
      }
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

// 生成本地打印内容
const generateLocalPrintContent = () => {
  const now = new Date().toLocaleString()
  return `
物料标签
==========================================
物料编码: ${printForm.materialCode}
物料描述: ${printForm.materialDescription}
批次号: ${printForm.batchNumber || '无'}
数量: ${printForm.quantity} ${printForm.unit}
供应商: ${printForm.supplier}
令号: ${printForm.orderNumber}
供应商代码: ${printForm.supplierCode || '无'}
箱号: ${printForm.boxNumber}
颜色: ${printForm.color}
==========================================
打印时间: ${now}
==========================================
  `.trim()
}

// 打印类型变化处理
const handlePrintTypeChange = () => {
  // 清除之前的预览
  previewImageUrl.value = ''
  // 如果切换到本地打印且还没有打印机数据，则加载一次
  if (printForm.printType === 'local' && localPrinters.value.length === 0) {
    loadLocalPrinters()
  }
}

// 打印方式变化处理
const handlePrintModeChange = () => {
  // 清除之前的预览
  previewImageUrl.value = ''
}

// 本地打印方式变化处理
const handleLocalPrintModeChange = () => {
  // 清除之前的预览
  previewImageUrl.value = ''
}

// 生成预览
const generatePreview = async () => {
  if (!selectedTemplate.value) {
    message.error('请先选择模板')
    return
  }

  // 打开预览弹窗
  previewDialogVisible.value = true
  previewImageUrl.value = '' // 清空之前的预览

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

    // 预览统一使用图片方式显示
    const imageUrl = await bluetoothPrinter.previewTemplateAsImage(selectedTemplate.value, labelData)
    previewImageUrl.value = imageUrl
    message.success('预览生成成功')
  } catch (error) {
    console.error('预览生成失败:', error)
    message.error('预览生成失败: ' + (error as Error).message)
    previewDialogVisible.value = false // 出错时关闭弹窗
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

// 表格操作方法
const openPrintDialog = (record: ReceivingRecord) => {
  // 填充打印表单数据
  Object.assign(printForm, {
    templateId: '', // 重置模板选择
    printType: 'bluetooth', // 默认蓝牙打印
    printMode: 'command', // 默认指令方式
    localPrintMode: 'zpl', // 默认ZPL方式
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
    color: '黑色',
    // 本地打印相关
    localPrinterName: ''
  })
  
  // 重置模板选择
  selectedTemplate.value = null
  
  printDialogVisible.value = true
}

const closePrintDialog = () => {
  printDialogVisible.value = false
}

const closePreviewDialog = () => {
  previewDialogVisible.value = false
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

// ZebraPrinter组件事件处理
const handleZebraPrintComplete = () => {
  message.success('ZPL打印完成！')
}

const handleZebraPrintCancelled = () => {
  message.info('ZPL打印已取消')
}

// 生成二维码内容
const generateQrcodeContent = () => {
  return JSON.stringify({
    materialCode: printForm.materialCode,
    supplier: printForm.supplier,
    orderNumber: printForm.orderNumber,
    batchNumber: printForm.batchNumber,
    quantity: printForm.quantity
  })
}

onMounted(() => {
  initData()
  // 检查打印机连接状态和保存的配置
  checkPrinterStatus()
  
  // 检查本地打印服务可用性
  checkPrinterService()
  // 定期检查服务状态
  setInterval(checkPrinterService, 30000) // 每30秒检查一次
  
  // 如果有保存的配置但未连接，且浏览器支持某种自动连接方法，尝试自动连接
  if (savedPrinterInfo.value && !printerConnected.value && bluetoothPrinter.getAutoConnectMethods().length > 0) {
    autoConnectPrinter()
  }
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

// 打印配置弹窗样式
.print-config-modal {
  :deep(.ant-modal-body) {
    padding: 20px 24px;
  }
}

.print-config-container {
  .config-section {
    margin-bottom: 32px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 2px solid #f0f0f0;
      
      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #262626;
      }
      
      .section-desc {
        font-size: 13px;
        color: #8c8c8c;
      }
    }
  }
  
  // 标签数据表单样式
  .label-data-form {
    :deep(.ant-form-item-label) {
      font-weight: 500;
    }
    
    :deep(.ant-input), :deep(.ant-input-number), :deep(.ant-select-selector) {
      border-radius: 6px;
    }
    
    :deep(.ant-form-item) {
      margin-bottom: 20px;
    }
  }
  
  // 打印配置表单样式
  .print-config-form {
    // 表单项样式优化
    :deep(.ant-form-item) {
      margin-bottom: 20px;
      
      .ant-form-item-label {
        font-weight: 500;
        
        > label {
          color: #262626;
        }
      }
    }
    
    // 打印方式描述样式
    .print-mode-description {
      margin-top: 8px;
      
      .mode-desc {
        font-size: 12px;
        color: #8c8c8c;
        line-height: 1.4;
        display: block;
        padding: 4px 8px;
        background: #f6f8fa;
        border-radius: 4px;
        border-left: 3px solid #1890ff;
      }
    }
    
    .printer-config {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 16px;
      background: #fafafa;
      border-radius: 8px;
      border: 1px solid #f0f0f0;
      margin-bottom: 16px;
      
      .printer-main-row {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        
        .printer-selector {
          flex: 1;
          
          .ant-select {
            .ant-select-selector {
              border-radius: 6px;
              border: 1px solid #d9d9d9;
              
              &:hover {
                border-color: #40a9ff;
              }
            }
          }
        }
        
        .printer-connection {
          display: flex;
          gap: 12px;
          
          .ant-btn {
            height: 36px;
            border-radius: 6px;
            font-weight: 500;
            min-width: 100px;
            
            &.ant-btn-primary {
              background: #1890ff;
              border-color: #1890ff;
              box-shadow: 0 2px 4px rgba(24, 144, 255, 0.2);
              
              &:hover {
                background: #40a9ff;
                border-color: #40a9ff;
                box-shadow: 0 4px 8px rgba(24, 144, 255, 0.3);
              }
            }
            
            &.ant-btn-dashed {
              border-style: dashed;
              border-color: #1890ff;
              color: #1890ff;
              
              &:hover {
                border-color: #40a9ff;
                color: #40a9ff;
                background: rgba(24, 144, 255, 0.05);
              }
            }
          }
        }
      }
      
      .printer-status-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 12px;
        border-top: 1px solid #f0f0f0;
        
        .printer-status-info {
          display: flex;
          align-items: center;
          gap: 16px;
          
          .connection-status {
            font-weight: 500;
            padding: 4px 12px;
            border-radius: 16px;
            display: flex;
            align-items: center;
            gap: 6px;
            
            .status-dot {
              width: 6px;
              height: 6px;
              border-radius: 50%;
              background: currentColor;
              opacity: 0.8;
            }
          }
          
          .saved-printer-info {
            .saved-device {
              font-size: 13px;
              color: #666;
              background: #fff;
              padding: 4px 10px;
              border-radius: 12px;
              border: 1px solid #e8e8e8;
              display: flex;
              align-items: center;
              gap: 6px;
              
              .device-icon {
                font-size: 12px;
              }
              
              &:hover {
                border-color: #1890ff;
                color: #1890ff;
              }
            }
          }
        }
        
        .printer-tools {
          display: flex;
          align-items: center;
          gap: 4px;
          
          .ant-btn {
            height: 28px;
            border-radius: 4px;
            font-size: 12px;
            color: #666;
            
            &:hover {
              color: #1890ff;
              background: rgba(24, 144, 255, 0.05);
            }
            
            &:disabled {
              color: #bfbfbf;
              
              &:hover {
                color: #bfbfbf;
                background: transparent;
              }
            }
          }
          
          .settings-btn {
            color: #999;
            
            &:hover {
              color: #1890ff;
              background: rgba(24, 144, 255, 0.05);
            }
          }
        }
      }
    }
    
    // 输入框样式
    :deep(.ant-input-number) {
      border-radius: 6px;
      
      &:hover {
        border-color: #40a9ff;
      }
      
      &:focus {
        border-color: #40a9ff;
        box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
      }
    }
  }
  
  // 预览区域样式
  .preview-container {
    text-align: center;
    padding: 24px;
    background: #fafafa;
    border-radius: 8px;
    border: 1px solid #f0f0f0;
    
    .preview-image {
      max-width: 100%;
      max-height: 400px;
      border: 1px solid #d9d9d9;
      border-radius: 6px;
      background: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
  }
  
  // 打印进度样式
  .progress-container {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 20px;
    background: #f6ffed;
    border: 1px solid #b7eb8f;
    border-radius: 8px;
    
    .progress-text {
      font-weight: 500;
      color: #389e0d;
    }
    
    .progress-bar {
      flex: 1;
      margin: 0;
    }
    
    .progress-info {
      font-size: 12px;
      color: #52c41a;
      font-weight: 500;
    }
  }
}

// 预览弹窗样式
.preview-modal-content {
  .preview-info {
    text-align: center;
    margin-bottom: 16px;
    padding: 8px 0;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .preview-image-container {
    text-align: center;
    padding: 20px;
    background: #fafafa;
    border-radius: 8px;
    margin-bottom: 16px;
    min-height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .preview-modal-image {
      max-width: 100%;
      max-height: 600px;  // 增大最大高度从400px到600px
      min-height: 300px;  // 添加最小高度确保不会太小
      border: 1px solid #d9d9d9;
      border-radius: 6px;
      background: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .preview-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      color: #666;
      
      p {
        margin: 0;
        font-size: 14px;
      }
    }
  }
  
  .preview-actions {
    text-align: center;
  }
}


// 响应式优化
@media (max-width: 1400px) {
  .print-config-modal {
    :deep(.ant-modal) {
      width: 95% !important;
      max-width: 1000px;
    }
  }
}

@media (max-width: 768px) {
  .print-config-container {
    .printer-config {
      flex-direction: column;
      align-items: flex-start;
      
      .printer-actions {
        width: 100%;
        justify-content: flex-start;
      }
    }
  }
}
</style>