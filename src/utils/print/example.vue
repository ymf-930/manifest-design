<template>
  <div class="print-example">
    <h2>CLodop打印示例</h2>
    
    <!-- 打印服务状态 -->
    <div class="service-status">
      <h3>服务状态</h3>
      <p>打印服务状态: 
        <span :class="{ 'status-ready': isServiceReady, 'status-error': !isServiceReady }">
          {{ isServiceReady ? '就绪' : '未就绪' }}
        </span>
      </p>
      <button @click="initService" :disabled="initializing">
        {{ initializing ? '初始化中...' : '初始化打印服务' }}
      </button>
    </div>

    <!-- 打印机列表 -->
    <div class="printer-list" v-if="isServiceReady">
      <h3>可用打印机</h3>
      <select v-model="selectedPrinter">
        <option value="">请选择打印机</option>
        <option v-for="printer in printers" :key="printer" :value="printer">
          {{ printer }}
        </option>
      </select>
      <button @click="refreshPrinters">刷新列表</button>
    </div>

    <!-- 打印选项 -->
    <div class="print-options" v-if="isServiceReady">
      <h3>打印选项</h3>
      <label>
        <input type="checkbox" v-model="printOptions.preview" />
        预览模式
      </label>
      <label>
        <input type="checkbox" v-model="printOptions.useImageMode" />
        图片模式（实验性）
      </label>
    </div>

    <!-- 示例模板数据 -->
    <div class="template-data" v-if="isServiceReady">
      <h3>示例数据</h3>
      <textarea v-model="labelDataJson" rows="10" cols="50" placeholder="编辑标签数据..."></textarea>
    </div>

    <!-- 打印按钮 -->
    <div class="print-actions" v-if="isServiceReady">
      <button @click="printSingleLabel" :disabled="printing || !selectedPrinter">
        {{ printing ? '打印中...' : '打印单个标签' }}
      </button>
      <button @click="printMultipleLabels" :disabled="printing || !selectedPrinter">
        {{ printing ? '打印中...' : '批量打印标签' }}
      </button>
    </div>

    <!-- 打印日志 -->
    <div class="print-log">
      <h3>打印日志</h3>
      <div class="log-content">
        <div v-for="(log, index) in printLogs" :key="index" :class="`log-${log.type}`">
          [{{ log.time }}] {{ log.message }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { 
  initializePrintService, 
  isPrintServiceReady, 
  getAvailablePrinters,
  quickPrintTemplate,
  batchPrintLabels,
  type PrintConfig 
} from './index'

// 响应式数据
const isServiceReady = ref(false)
const initializing = ref(false)
const printing = ref(false)
const printers = ref<string[]>([])
const selectedPrinter = ref('')

// 打印选项
const printOptions = reactive({
  preview: true,
  useImageMode: false
})

// 示例标签数据
const labelDataJson = ref(JSON.stringify({
  orderNumber: 'ORD-2024-001',
  supplierName: '示例供应商',
  materialCode: 'MAT-001',
  materialDescription: '示例物料描述',
  qty: 100,
  unit: 'PCS',
  batchNo: 'BATCH-001',
  qrcodeContent: 'https://example.com/qr/ORD-2024-001'
}, null, 2))

// 打印日志
const printLogs = ref<Array<{ time: string; type: string; message: string }>>([])

// 示例模板配置
const exampleTemplate = {
  canvasConfig: {
    width: 75,
    height: 50,
    unit: 'mm'
  },
  components: [
    {
      id: 'title',
      type: 'text',
      x: 2,
      y: 2,
      width: 71,
      height: 8,
      content: '物料标签',
      fontSize: 4,
      textAlign: 'center',
      fontWeight: 'bold'
    },
    {
      id: 'order',
      type: 'text',
      x: 2,
      y: 12,
      width: 35,
      height: 6,
      content: '订单号: ${orderNumber}',
      fontSize: 3
    },
    {
      id: 'supplier',
      type: 'text',
      x: 2,
      y: 20,
      width: 35,
      height: 6,
      content: '供应商: ${supplierName}',
      fontSize: 3
    },
    {
      id: 'material',
      type: 'text',
      x: 2,
      y: 28,
      width: 35,
      height: 6,
      content: '物料: ${materialCode}',
      fontSize: 3
    },
    {
      id: 'qty',
      type: 'text',
      x: 2,
      y: 36,
      width: 35,
      height: 6,
      content: '数量: ${qty} ${unit}',
      fontSize: 3
    },
    {
      id: 'qrcode',
      type: 'qrcode',
      x: 45,
      y: 12,
      width: 28,
      height: 28,
      content: '${qrcodeContent}',
      errorCorrectionLevel: 'M'
    }
  ]
}

// 添加日志
const addLog = (type: string, message: string) => {
  const now = new Date()
  const time = now.toLocaleTimeString()
  printLogs.value.unshift({ time, type, message })
  
  // 限制日志数量
  if (printLogs.value.length > 50) {
    printLogs.value = printLogs.value.slice(0, 50)
  }
}

// 初始化打印服务
const initService = async () => {
  initializing.value = true
  addLog('info', '开始初始化打印服务...')
  
  try {
    const success = await initializePrintService()
    if (success) {
      isServiceReady.value = true
      addLog('success', '打印服务初始化成功')
      await refreshPrinters()
    } else {
      addLog('error', '打印服务初始化失败')
    }
  } catch (error) {
    addLog('error', `打印服务初始化异常: ${error}`)
  } finally {
    initializing.value = false
  }
}

// 刷新打印机列表
const refreshPrinters = async () => {
  try {
    printers.value = getAvailablePrinters()
    addLog('info', `发现 ${printers.value.length} 台打印机`)
    
    // 自动选择第一台打印机
    if (printers.value.length > 0 && !selectedPrinter.value) {
      selectedPrinter.value = printers.value[0]
      addLog('info', `自动选择打印机: ${selectedPrinter.value}`)
    }
  } catch (error) {
    addLog('error', `获取打印机列表失败: ${error}`)
  }
}

// 打印单个标签
const printSingleLabel = async () => {
  if (!selectedPrinter.value) {
    addLog('error', '请先选择打印机')
    return
  }

  printing.value = true
  addLog('info', '开始打印单个标签...')

  try {
    const labelData = JSON.parse(labelDataJson.value)
    
    await quickPrintTemplate(exampleTemplate, labelData, {
      printerName: selectedPrinter.value,
      preview: printOptions.preview,
      useImageMode: printOptions.useImageMode,
      onComplete: (success) => {
        if (success) {
          addLog('success', '标签打印完成')
        } else {
          addLog('error', '标签打印失败')
        }
      }
    })
    
    addLog('info', '打印任务已提交')
  } catch (error) {
    addLog('error', `打印失败: ${error}`)
  } finally {
    printing.value = false
  }
}

// 批量打印标签
const printMultipleLabels = async () => {
  if (!selectedPrinter.value) {
    addLog('error', '请先选择打印机')
    return
  }

  printing.value = true
  addLog('info', '开始批量打印标签...')

  try {
    const baseLabelData = JSON.parse(labelDataJson.value)
    
    // 生成3个示例标签数据
    const labelDataList = [
      { ...baseLabelData, orderNumber: 'ORD-2024-001', qrcodeContent: 'https://example.com/qr/001' },
      { ...baseLabelData, orderNumber: 'ORD-2024-002', qrcodeContent: 'https://example.com/qr/002' },
      { ...baseLabelData, orderNumber: 'ORD-2024-003', qrcodeContent: 'https://example.com/qr/003' }
    ]
    
    await batchPrintLabels(exampleTemplate, labelDataList, {
      printerName: selectedPrinter.value,
      preview: printOptions.preview,
      useImageMode: printOptions.useImageMode,
      onComplete: (success) => {
        if (success) {
          addLog('success', '批量打印完成')
        } else {
          addLog('error', '批量打印失败')
        }
      }
    })
    
    addLog('info', '批量打印任务已提交')
  } catch (error) {
    addLog('error', `批量打印失败: ${error}`)
  } finally {
    printing.value = false
  }
}

// 组件挂载时检查服务状态
onMounted(() => {
  isServiceReady.value = isPrintServiceReady()
  if (isServiceReady.value) {
    addLog('info', '打印服务已就绪')
    refreshPrinters()
  } else {
    addLog('info', '打印服务未初始化，请点击初始化按钮')
  }
})
</script>

<style scoped>
.print-example {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.service-status, .printer-list, .print-options, .template-data, .print-actions, .print-log {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.status-ready {
  color: green;
  font-weight: bold;
}

.status-error {
  color: red;
  font-weight: bold;
}

button {
  padding: 8px 16px;
  margin: 5px;
  border: 1px solid #ccc;
  border-radius: 3px;
  background: #f5f5f5;
  cursor: pointer;
}

button:hover:not(:disabled) {
  background: #e5e5e5;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

select, textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 3px;
  margin: 5px 0;
}

label {
  display: block;
  margin: 10px 0;
}

label input[type="checkbox"] {
  margin-right: 8px;
}

.log-content {
  max-height: 200px;
  overflow-y: auto;
  background: #f9f9f9;
  padding: 10px;
  border-radius: 3px;
  font-family: monospace;
  font-size: 12px;
}

.log-info {
  color: #666;
}

.log-success {
  color: green;
}

.log-error {
  color: red;
}
</style>