<template>
  <a-modal
    v-model:open="visible"
    title="打印设置"
    width="600px"
    :confirm-loading="isPrinting"
    @ok="handlePrint"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
      <!-- CLodop 未就绪提示 -->
      <a-alert
        v-if="printMethod === PrintMethod.CLODOP && !clodopReady"
        message="CLodop 未就绪"
        description="请确保已安装并启动 CLodop 打印服务"
        type="warning"
        show-icon
        style="margin-bottom: 16px"
      >
        <template #action>
          <a-button size="small" type="primary" @click="handleInitClodop">
            重新初始化
          </a-button>
        </template>
      </a-alert>

      <!-- 蓝牙打印机未连接提示 -->
      <a-alert
        v-if="printMethod === PrintMethod.BLUETOOTH && !bluetoothConnected"
        message="蓝牙打印机未连接"
        description="请先连接蓝牙打印机后再进行打印"
        type="info"
        show-icon
        style="margin-bottom: 16px"
      />

      <!-- 打印方式选择 -->
      <a-form-item label="打印方式">
        <a-radio-group v-model:value="printMethod" @change="handleMethodChange">
          <a-radio-button :value="PrintMethod.CLODOP">
            <PrinterOutlined /> CLodop打印
          </a-radio-button>
          <a-radio-button :value="PrintMethod.BLUETOOTH">
            <ApiOutlined /> 蓝牙打印
          </a-radio-button>
          <a-radio-button :value="PrintMethod.BROWSER">
            <GlobalOutlined /> 浏览器打印
          </a-radio-button>
        </a-radio-group>
      </a-form-item>

      <!-- CLodop 设置 -->
      <template v-if="printMethod === PrintMethod.CLODOP">
        <a-form-item label="打印机">
          <div class="printer-select-wrapper">
            <a-select
              v-model:value="selectedPrinter"
              placeholder="请选择打印机"
              :disabled="!clodopReady"
              class="printer-select"
            >
              <a-select-option
                v-for="printer in printers"
                :key="printer.name"
                :value="printer.name"
              >
                <div class="printer-option">
                  <span class="printer-name">{{ printer.name }}</span>
                  <span class="printer-tags">
                    <a-tag v-if="printer.isDefault" color="blue" size="small">默认</a-tag>
                    <a-tag
                      v-if="printer.statusText"
                      :color="printer.status === 0 ? 'green' : 'orange'"
                      size="small"
                    >
                      {{ printer.statusText }}
                    </a-tag>
                  </span>
                </div>
              </a-select-option>
            </a-select>
            <a-tooltip title="刷新打印机列表">
              <a-button
                type="text"
                size="middle"
                @click="handleRefreshPrinters"
                :loading="isRefreshing"
                :disabled="!clodopReady"
                class="refresh-button"
              >
                <ReloadOutlined />
              </a-button>
            </a-tooltip>
          </div>
        </a-form-item>

        <a-form-item label="打印模式">
          <a-radio-group v-model:value="useImageMode">
            <a-radio :value="false">
              <a-tooltip title="使用CLodop指令渲染，打印质量高，文件小">
                指令模式（推荐）
              </a-tooltip>
            </a-radio>
            <a-radio :value="true">
              <a-tooltip title="将模板转换为图片后打印，兼容性好">
                图片模式
              </a-tooltip>
            </a-radio>
          </a-radio-group>
        </a-form-item>
      </template>

      <!-- 蓝牙打印设置 -->
      <template v-if="printMethod === PrintMethod.BLUETOOTH">
        <a-form-item label="连接状态">
          <a-space>
            <a-tag :color="bluetoothConnected ? 'green' : 'red'">
              {{ bluetoothConnected ? '已连接' : '未连接' }}
            </a-tag>
            <a-button
              v-if="!bluetoothConnected"
              type="primary"
              size="small"
              @click="handleConnectBluetooth"
              :loading="isConnecting"
            >
              连接打印机
            </a-button>
            <a-button
              v-else
              size="small"
              @click="handleDisconnectBluetooth"
            >
              断开连接
            </a-button>
          </a-space>
        </a-form-item>
      </template>

      <!-- 通用设置 -->
      <a-form-item label="打印份数">
        <a-input-number
          v-model:value="copies"
          :min="1"
          :max="100"
          style="width: 120px"
        />
      </a-form-item>

      <a-form-item label="打印预览">
        <a-switch v-model:checked="preview" />
        <span style="margin-left: 8px; color: #999">
          {{ preview ? '打印前预览' : '直接打印' }}
        </span>
      </a-form-item>
    </a-form>

    <template #footer>
      <a-space>
        <a-button @click="handleCancel">取消</a-button>
        <a-button
          type="primary"
          @click="handlePrint"
          :loading="isPrinting"
          :disabled="!canPrint"
        >
          <PrinterOutlined /> 开始打印
        </a-button>
      </a-space>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  PrinterOutlined,
  ApiOutlined,
  GlobalOutlined,
  ReloadOutlined
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { usePrint, PrintMethod } from '@/composables/usePrint'
import type { Template } from '@/types'

// Props
interface Props {
  modelValue: boolean
  template: Template | null
  labelData?: any
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  template: null,
  labelData: undefined
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'print-success': []
  'print-error': [error: Error]
}>()

// 使用打印 Composable
const {
  isPrinting,
  currentMethod,
  clodopReady,
  bluetoothConnected,
  canPrint,
  printers,
  selectedPrinter,
  initialize,
  refreshPrinters,
  print,
  connectBluetooth,
  disconnectBluetooth,
  switchMethod,
  selectPrinter
} = usePrint()

// 本地状态
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const printMethod = ref<PrintMethod>(PrintMethod.CLODOP)
const useImageMode = ref(false)
const copies = ref(1)
const preview = ref(true)
const isRefreshing = ref(false)
const isConnecting = ref(false)

// 初始化
const initDialog = async () => {
  if (!clodopReady.value) {
    await initialize()
  }
}

// 监听对话框打开
watch(visible, async (newValue) => {
  if (newValue) {
    await initDialog()
  }
})

// 处理打印方式切换
const handleMethodChange = () => {
  switchMethod(printMethod.value)
}

// 处理打印
const handlePrint = async () => {
  if (!props.template) {
    message.error('没有可打印的模板')
    return
  }

  if (!props.labelData) {
    message.error('没有标签数据')
    return
  }

  try {
    const success = await print(props.template, props.labelData, {
      method: printMethod.value,
      printerName: selectedPrinter.value,
      preview: preview.value,
      useImageMode: useImageMode.value,
      copies: copies.value
    })

    if (success) {
      emit('print-success')
      if (!preview.value) {
        // 如果不是预览模式，打印成功后关闭对话框
        visible.value = false
      }
    }
  } catch (error) {
    emit('print-error', error as Error)
  }
}

// 处理取消
const handleCancel = () => {
  visible.value = false
}

// 刷新打印机列表
const handleRefreshPrinters = async () => {
  isRefreshing.value = true
  try {
    await refreshPrinters()
    message.success('打印机列表已刷新')
  } catch (error) {
    message.error('刷新失败')
  } finally {
    isRefreshing.value = false
  }
}

// 初始化 CLodop
const handleInitClodop = async () => {
  await initialize()
  if (clodopReady.value) {
    message.success('CLodop 初始化成功')
  } else {
    message.error('CLodop 初始化失败，请检查是否已安装')
  }
}

// 连接蓝牙
const handleConnectBluetooth = async () => {
  isConnecting.value = true
  try {
    await connectBluetooth()
  } finally {
    isConnecting.value = false
  }
}

// 断开蓝牙
const handleDisconnectBluetooth = async () => {
  await disconnectBluetooth()
}
</script>

<style scoped lang="less">
.printer-select-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;

  .printer-select {
    flex: 1;
  }

  .refresh-button {
    flex-shrink: 0;
  }
}

.printer-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 8px;

  .printer-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .printer-tags {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;

    :deep(.ant-tag) {
      margin: 0;
    }
  }
}

:deep(.ant-descriptions-item-label) {
  width: 100px;
}
</style>
