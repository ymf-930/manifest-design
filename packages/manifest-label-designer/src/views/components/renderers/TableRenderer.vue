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
import type { TableComponent, TableCellData } from '@/types'

interface Props {
  component: TableComponent
}

const props = defineProps<Props>()
const { parseVariableText } = useVariables()

// 表格样式
const tableStyle = computed(() => ({
  width: `${props.component.width}mm`,
  height: `${props.component.height}mm`,
  fontSize: `${props.component.fontSize || 12}px`,
  fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
  color: props.component.textColor || '#000000'
}))

// 处理表格数据，计算单元格合并
const renderData = computed(() => {
  const tableData = props.component.tableData || []
  const rows = props.component.rows || 0
  const cols = props.component.cols || 0
  
  console.log('TableRenderer - 表格数据:', { tableData, rows, cols })
  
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
        displayValue: true,
        qrcodeErrorLevel: 'M',
        hidden: false
      }
    }
  }
  
  // 填充实际数据 - 使用智能映射来处理 colspan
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
          displayValue: cellData.displayValue !== false,
          qrcodeErrorLevel: cellData.qrcodeErrorLevel || 'M',
          hidden: false
        }
        
        // 调试特殊类型的单元格
        if (result[i][colIndex].type === 'barcode' || result[i][colIndex].type === 'qrcode') {
          console.log(`发现${result[i][colIndex].type}单元格 [${i},${colIndex}]:`, result[i][colIndex])
        }
        
        // 跳过被 colspan 占用的位置
        colIndex += cellData.colspan || 1
      } else {
        colIndex++
      }
      dataIndex++
    }
  }
  
  // 处理单元格合并 - 标记被合并的单元格为隐藏
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const cell = result[i][j]
      if (cell && (cell.rowspan > 1 || cell.colspan > 1)) {
        console.log(`处理合并单元格 [${i},${j}]:`, cell, `rowspan: ${cell.rowspan}, colspan: ${cell.colspan}`)
        // 标记被合并的单元格为隐藏
        for (let r = i; r < i + cell.rowspan && r < rows; r++) {
          for (let c = j; c < j + cell.colspan && c < cols; c++) {
            if (r !== i || c !== j) {
              console.log(`隐藏被合并的单元格 [${r},${c}]`)
              result[r][c].hidden = true
            }
          }
        }
      }
    }
  }
  
  // console.log('处理后的表格数据:', result)
  
  return result
})

// 获取单元格样式
const getCellStyle = (cell: any) => {
  if (!cell) return {}
  
  const style: any = {
    border: `${props.component.borderWidth || 1}px solid ${props.component.borderColor || '#000000'}`,
    padding: `${props.component.cellPadding || 4}px`,
    textAlign: cell.textAlign || 'center',
    verticalAlign: 'middle',
    fontSize: cell.fontSize ? `${cell.fontSize}px` : undefined,
    color: cell.textColor || undefined,
    backgroundColor: cell.backgroundColor || undefined
  }
  
  return style
}

// 获取单元格显示内容
const getCellDisplayContent = (cell: any) => {
  if (!cell) return ''
  return parseVariableText(cell.content || '')
}

// 条形码引用管理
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

// 二维码引用管理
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

// 渲染条形码
const renderBarcode = (canvas: HTMLCanvasElement, cell: any) => {
  try {
    const content = getCellDisplayContent(cell)
    // console.log('渲染条形码:', { content, cell })
    if (content) {
      JsBarcode(canvas, content, {
        format: cell.barcodeFormat || 'CODE128',
        width: 2,
        height: 40,
        displayValue: false, // 文字单独显示
        margin: 2,
        fontSize: 12,
        textAlign: 'center',
        textPosition: 'bottom'
      })
      // console.log('条形码渲染成功')
    } else {
      console.warn('条形码内容为空')
    }
  } catch (error) {
    console.warn('条形码渲染失败:', error)
  }
}

// 渲染二维码
const renderQrcode = async (canvas: HTMLCanvasElement, cell: any) => {
  try {
    const content = getCellDisplayContent(cell)
    // console.log('渲染二维码:', { content, cell })
    if (content) {
      await QRCode.toCanvas(canvas, content, {
        errorCorrectionLevel: cell.qrcodeErrorLevel || 'M',
        width: 80,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
      // console.log('二维码渲染成功')
    } else {
      console.warn('二维码内容为空')
    }
  } catch (error) {
    console.warn('二维码渲染失败:', error)
  }
}

// 监听数据变化，重新渲染条形码和二维码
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
  // console.log('TableRenderer mounted, JsBarcode:', typeof JsBarcode, 'QRCode:', typeof QRCode)
  
  // 初始渲染
  nextTick(() => {
    // console.log('TableRenderer nextTick, barcodeRefs size:', barcodeRefs.size, 'qrcodeRefs size:', qrcodeRefs.size)
    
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
    
    .table-cell {
      position: relative;
      overflow: hidden;
      word-wrap: break-word;
      
      .cell-content {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        
        &.text-content {
          white-space: pre-wrap;
          word-break: break-all;
        }
        
        &.barcode-content {
          .barcode-canvas {
            max-width: 100%;
            max-height: 70%;
            display: block;
          }
          
          .barcode-text {
            font-size: 10px;
            margin-top: 2px;
            text-align: center;
          }
        }
        
        &.qrcode-content {
          .qrcode-canvas {
            max-width: 100%;
            max-height: 100%;
            display: block;
          }
        }
      }
    }
  }
}
</style>