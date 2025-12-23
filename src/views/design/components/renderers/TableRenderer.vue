<template>
  <div 
    class="table-renderer"
    :style="tableStyle"
  >
    <table class="custom-table">
      <tbody>
        <tr v-for="(row, rowIndex) in renderData" :key="rowIndex">
          <td
            v-for="(cell, colIndex) in row"
            :key="colIndex"
            v-show="cell && !cell.hidden"
            :rowspan="cell.rowspan || 1"
            :colspan="cell.colspan || 1"
            :style="getCellStyle(cell)"
            class="table-cell"
          >
            <!-- 文本内容 -->
            <div v-if="cell && (cell.type === 'text' || cell.type === 'variable')" class="cell-content text-content">
              {{ getCellDisplayContent(cell) }}
            </div>
            
            <!-- 条形码 -->
            <div v-else-if="cell && cell.type === 'barcode'" class="cell-content barcode-content">
              <canvas 
                :ref="el => setBarcodeRef(el, cell, rowIndex, colIndex)"
                class="barcode-canvas"
              ></canvas>
              <div v-if="cell.displayValue" class="barcode-text">
                {{ getCellDisplayContent(cell) }}
              </div>
            </div>
            
            <!-- 二维码 -->
            <div v-else-if="cell && cell.type === 'qrcode'" class="cell-content qrcode-content">
              <canvas 
                :ref="el => setQrcodeRef(el, cell, rowIndex, colIndex)"
                class="qrcode-canvas"
              ></canvas>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, watch } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'
import { useVariables } from '@/composables/useVariables'
import { useDesignStore } from '@/stores'
import { TableRenderingUnifier } from '@/utils/renderingUnification'
import type { TableComponent } from '@/types'

interface Props {
  component: TableComponent
}

const props = defineProps<Props>()
const { parseVariableText } = useVariables()
const designStore = useDesignStore()

// 表格样式
const tableStyle = computed(() => ({
  width: `${props.component.width}mm`,
  height: `${props.component.height}mm`,
  fontSize: `${props.component.fontSize || 12}px`,
  fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
  color: props.component.textColor || '#000000'
}))

// 处理表格数据，计算单元格合并（保持现有逻辑不变）
const renderData = computed(() => {
  const tableData = props.component.tableData || []
  const rows = props.component.rows || 0
  const cols = props.component.cols || 0
  
  if (rows === 0 || cols === 0) {
    return []
  }
  
  // 初始化渲染数据 - 先创建一个完整的网格
  const result: any[][] = []
  
  for (let i = 0; i < rows; i++) {
    result[i] = []
    for (let j = 0; j < cols; j++) {
      // 默认单元格
      result[i][j] = {
        content: '',
        type: 'text',
        fontSize: 10,
        textColor: '#000000',
        textAlign: 'center',
        rowspan: 1,
        colspan: 1,
        barcodeFormat: 'CODE128',
        barcodeHeight: 15,    // 默认条形码高度（降低）
        barcodeWidth: 1.5,    // 默认条形码宽度
        displayValue: true,
        qrcodeErrorLevel: 'M',
        qrcodeSize: 60,       // 默认二维码尺寸
        hidden: false
      }
    }
  }
  
  // 填充实际数据 - 使用智能映射来处理 colspan（保持现有逻辑）
  for (let i = 0; i < rows && i < tableData.length; i++) {
    const rowData = tableData[i] || []
    let colIndex = 0  // 表格中的实际列位置
    let dataIndex = 0 // 数据数组中的索引
    
    while (colIndex < cols && dataIndex < rowData.length) {
      const cellData = rowData[dataIndex]
      if (cellData) {
        result[i][colIndex] = {
          content: cellData.content || '',
          type: cellData.type || 'text',
          fontSize: cellData.fontSize || 10,
          textColor: cellData.textColor || '#000000',
          textAlign: cellData.textAlign || 'center',
          rowspan: cellData.rowspan || 1,
          colspan: cellData.colspan || 1,
          barcodeFormat: cellData.barcodeFormat || 'CODE128',
          barcodeHeight: cellData.barcodeHeight, // 传递条形码高度
          barcodeWidth: cellData.barcodeWidth,   // 传递条形码宽度
          displayValue: cellData.displayValue !== false,
          qrcodeErrorLevel: cellData.qrcodeErrorLevel || 'M',
          qrcodeSize: cellData.qrcodeSize,       // 传递二维码尺寸
          hidden: false
        }
        
        // 跳过被 colspan 占用的位置
        colIndex += cellData.colspan || 1
      } else {
        colIndex++
      }
      dataIndex++
    }
  }
  
  // 处理单元格合并 - 标记被合并的单元格为隐藏（保持现有逻辑）
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const cell = result[i][j]
      if (cell && (cell.rowspan > 1 || cell.colspan > 1)) {
        // 标记被合并的单元格为隐藏
        for (let r = i; r < i + cell.rowspan && r < rows; r++) {
          for (let c = j; c < j + cell.colspan && c < cols; c++) {
            if (r !== i || c !== j) {
              result[r][c].hidden = true
            }
          }
        }
      }
    }
  }
  
  return result
})

// 获取单元格样式（使用统一转换）
const getCellStyle = (cell: any) => {
  if (!cell) return {}
  
  // 使用统一的渲染参数计算
  const renderParams = TableRenderingUnifier.getCellRenderingParams(cell, props.component, 'canvas')
  
  const style: any = {
    border: `${props.component.borderWidth || 1}px solid ${props.component.borderColor || '#000000'}`,
    padding: `${props.component.cellPadding || 4}px`,
    textAlign: renderParams.textAlign,
    verticalAlign: 'middle',
    fontSize: `${renderParams.fontSize}px`, // 使用统一转换后的字体大小
    color: renderParams.textColor,
    backgroundColor: renderParams.backgroundColor
  }
  
  return style
}

// 获取单元格显示内容（保持现有逻辑）
const getCellDisplayContent = (cell: any) => {
  if (!cell) return ''
  
  const content = cell.content || ''
  
  // 根据预览模式决定是否解析变量
  if (designStore.previewMode) {
    // 编辑模式：显示原始内容（包含变量占位符）
    return content
  } else {
    // 预览模式（默认）：解析变量，显示实际值
    const result = parseVariableText(content)
    return result
  }
}

// 条形码引用管理（保持现有逻辑）
const barcodeRefs = new Map<string, HTMLCanvasElement>()
const setBarcodeRef = (el: Element | ComponentPublicInstance | null, cell: any, rowIndex: number, colIndex: number) => {
  const key = `${rowIndex}-${colIndex}`
  if (el && el instanceof HTMLCanvasElement) {
    barcodeRefs.set(key, el)
    nextTick(() => renderBarcode(el, cell))
  } else {
    barcodeRefs.delete(key)
  }
}

// 二维码引用管理（保持现有逻辑）
const qrcodeRefs = new Map<string, HTMLCanvasElement>()
const setQrcodeRef = (el: Element | ComponentPublicInstance | null, cell: any, rowIndex: number, colIndex: number) => {
  const key = `${rowIndex}-${colIndex}`
  if (el && el instanceof HTMLCanvasElement) {
    qrcodeRefs.set(key, el)
    nextTick(() => renderQrcode(el, cell))
  } else {
    qrcodeRefs.delete(key)
  }
}

// 渲染条形码（使用统一转换）
const renderBarcode = (canvas: HTMLCanvasElement, cell: any) => {
  try {
    const content = getCellDisplayContent(cell)
    
    if (content && content !== '${' + cell.content?.replace(/^\$\{|\}$/g, '') + '}') {
      // 使用统一的渲染参数
      const renderParams = TableRenderingUnifier.getCellRenderingParams(cell, props.component, 'canvas')
      
      // 修复条形码格式映射
      let format = renderParams.barcodeFormat || 'CODE128'
      if (format === '128') format = 'CODE128'
      if (format === '39') format = 'CODE39'
      if (format === 'EAN13') format = 'EAN13'
      if (format === 'EAN8') format = 'EAN8'
      
      // 使用统一转换后的高度和宽度
      const barcodeHeight = renderParams.barcodeHeight || (renderParams.displayValue ? 12 : 15)
      const barcodeWidth = cell.barcodeWidth ? Number(cell.barcodeWidth) : 1.5
      
      JsBarcode(canvas, content, {
        format: format,
        width: barcodeWidth,
        height: barcodeHeight,
        displayValue: false, // 文字单独显示
        margin: 1,
        fontSize: 10,
        textAlign: 'center',
        textPosition: 'bottom',
        background: '#ffffff',
        lineColor: '#000000'
      })
    } else {
      console.warn('条形码内容为空或未解析:', content)
      // 如果内容是变量格式，显示占位符
      const ctx = canvas.getContext('2d')
      if (ctx) {
        canvas.width = 120
        canvas.height = 50
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = '#f0f0f0'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = '#666'
        ctx.font = '12px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('条形码', canvas.width / 2, canvas.height / 2)
      }
    }
  } catch (error) {
    console.warn('条形码渲染失败:', error)
    // 渲染失败时显示错误占位符
    const ctx = canvas.getContext('2d')
    if (ctx) {
      canvas.width = 120
      canvas.height = 50
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#ffe6e6'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#cc0000'
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('条形码错误', canvas.width / 2, canvas.height / 2)
    }
  }
}

// 渲染二维码（使用统一转换）
const renderQrcode = async (canvas: HTMLCanvasElement, cell: any) => {
  try {
    const content = getCellDisplayContent(cell)
    
    if (content && content !== '${' + cell.content?.replace(/^\$\{|\}$/g, '') + '}') {
      // 使用统一的渲染参数
      const renderParams = TableRenderingUnifier.getCellRenderingParams(cell, props.component, 'canvas')
      
      // 使用统一转换后的尺寸
      const qrcodeSize = renderParams.qrcodeSize || 60
      
      // 设置 canvas 内部像素尺寸为正方形
      canvas.width = qrcodeSize
      canvas.height = qrcodeSize
      
      await QRCode.toCanvas(canvas, content, {
        errorCorrectionLevel: renderParams.qrcodeErrorLevel || 'M',
        width: qrcodeSize,
        margin: 0,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
      
      // 一些二维码库会根据内容重新调整 canvas.style.width/height（例如变成 132px），
      // 这里强制把显示尺寸重置为我们配置的 qrcodeSize，避免行高被放大
      canvas.style.width = `${qrcodeSize}px`
      canvas.style.height = `${qrcodeSize}px`
    } else {
      console.warn('二维码内容为空或未解析:', content)
      // 如果内容是变量格式，显示占位符
      const ctx = canvas.getContext('2d')
      if (ctx) {
        const qrcodeSize = cell.qrcodeSize ? Number(cell.qrcodeSize) : 60
        canvas.width = qrcodeSize
        canvas.height = qrcodeSize
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = '#f0f0f0'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = '#666'
        ctx.font = '12px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('二维码', canvas.width / 2, canvas.height / 2)
      }
    }
  } catch (error) {
    console.warn('二维码渲染失败:', error)
    // 渲染失败时显示错误占位符
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const qrcodeSize = cell.qrcodeSize ? Number(cell.qrcodeSize) : 60
      canvas.width = qrcodeSize
      canvas.height = qrcodeSize
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#ffe6e6'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#cc0000'
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('二维码错误', canvas.width / 2, canvas.height / 2)
    }
  }
}

// 监听数据变化，重新渲染条形码和二维码（保持现有逻辑）
watch(() => [props.component.tableData, renderData.value], () => {
  nextTick(() => {
    // 重新渲染所有条形码
    barcodeRefs.forEach((canvas, key) => {
      const [rowIndex, colIndex] = key.split('-').map(Number)
      const cell = renderData.value[rowIndex]?.[colIndex]
      if (cell && cell.type === 'barcode') {
        renderBarcode(canvas, cell)
      }
    })
    
    // 重新渲染所有二维码
    qrcodeRefs.forEach((canvas, key) => {
      const [rowIndex, colIndex] = key.split('-').map(Number)
      const cell = renderData.value[rowIndex]?.[colIndex]
      if (cell && cell.type === 'qrcode') {
        renderQrcode(canvas, cell)
      }
    })
  })
}, { deep: true })

onMounted(() => {
  // 初始渲染（保持现有逻辑）
  nextTick(() => {
    barcodeRefs.forEach((canvas, key) => {
      const [rowIndex, colIndex] = key.split('-').map(Number)
      const cell = renderData.value[rowIndex]?.[colIndex]
      if (cell && cell.type === 'barcode') {
        renderBarcode(canvas, cell)
      }
    })
    
    qrcodeRefs.forEach((canvas, key) => {
      const [rowIndex, colIndex] = key.split('-').map(Number)
      const cell = renderData.value[rowIndex]?.[colIndex]
      if (cell && cell.type === 'qrcode') {
        renderQrcode(canvas, cell)
      }
    })
  })
})
</script>

<style lang="less" scoped>
.table-renderer {
  .custom-table {
    width: 100%;
    height: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    
    tr {
      height: auto; /* 让行高自动适应内容 */
    }
    
    .table-cell {
      position: relative;
      overflow: hidden;
      word-wrap: break-word;
      vertical-align: middle; /* 垂直居中对齐 */
      
      .cell-content {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        min-height: 4mm; /* 减小最小行高，让表格更紧凑 */
        
        &.text-content {
          white-space: normal;
          word-break: break-all;
          word-wrap: break-word;
          overflow-wrap: break-word;
          hyphens: auto;
          line-height: 1.2;
          padding: 1px;
        }
        
        &.barcode-content {
          .barcode-canvas {
            width: 100%;
            height: auto;
            min-height: 15px;
            max-height: 30px;
            max-width: 100%;
            display: block;
            object-fit: contain;
          }
          
          .barcode-text {
            font-size: 8px;
            margin-top: 1px;
            text-align: center;
            line-height: 1;
          }
        }
        
        &.qrcode-content {
          .qrcode-canvas {
          width: auto;
          height: auto;
            max-width: 100%;
            max-height: 100%;
            display: block;
            object-fit: contain; /* 保持宽高比，不拉伸 */
            aspect-ratio: 1 / 1; /* 强制保持正方形 */
          }
        }
      }
    }
  }
}
</style>