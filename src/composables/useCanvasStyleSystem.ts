import { computed } from 'vue'
import { useDesignStore } from '@/stores'

/**
 * 画布样式系统 - 根据画布尺寸动态调整组件样式
 */
export function useCanvasStyleSystem() {
  const designStore = useDesignStore()

  // 计算画布尺寸等级
  const canvasSizeLevel = computed(() => {
    const { width, height } = designStore.canvasConfig
    const area = width * height

    // 根据画布面积划分尺寸等级
    if (area <= 1500) return 'xs'      // 超小 (如 40×30mm = 1200)
    if (area <= 3000) return 'sm'      // 小 (如 60×40mm = 2400)
    if (area <= 6000) return 'md'      // 中 (如 80×60mm = 4800)
    if (area <= 12000) return 'lg'     // 大 (如 120×80mm = 9600)
    return 'xl'                        // 超大 (如 A4等)
  })

  // 样式配置表
  const styleConfig = computed(() => {
    const configs = {
      xs: {
        // 超小画布 (≤1500mm²)
        text: {
          fontSize: 2,
          lineHeight: 1.2,
          defaultWidth: 15,
          defaultHeight: 3
        },
        input: {
          fontSize: 2,
          labelFontSize: 2,
          borderWidth: 0.15,
          padding: 0.8,
          defaultWidth: 18,
          defaultHeight: 2.5
        },
        table: {
          fontSize: 1.8,
          borderWidth: 0.1,
          cellPadding: 0.5,
          defaultWidth: 24, // 从16增加到24
          defaultHeight: 8  // 从5增加到8
        },
        barcode: {
          fontSize: 1.5,
          defaultWidth: 15,
          defaultHeight: 4
        },
        shape: {
          strokeWidth: 0.5,
          defaultWidth: 8,
          defaultHeight: 5
        }
      },
      sm: {
        // 小画布 (1500-3000mm²)
        text: {
          fontSize: 2.5,
          lineHeight: 1.3,
          defaultWidth: 20,
          defaultHeight: 4
        },
        input: {
          fontSize: 2.5,
          labelFontSize: 2.5,
          borderWidth: 0.2,
          padding: 1,
          defaultWidth: 22,
          defaultHeight: 3
        },
        table: {
          fontSize: 2.2,
          borderWidth: 0.15,
          cellPadding: 0.8,
          defaultWidth: 30, // 从20增加到30
          defaultHeight: 10 // 从6增加到10
        },
        barcode: {
          fontSize: 2,
          defaultWidth: 18,
          defaultHeight: 5
        },
        shape: {
          strokeWidth: 0.5,
          defaultWidth: 12,
          defaultHeight: 8
        }
      },
      md: {
        // 中等画布 (3000-6000mm²)
        text: {
          fontSize: 3.5,
          lineHeight: 1.4,
          defaultWidth: 25,
          defaultHeight: 5
        },
        input: {
          fontSize: 3,
          labelFontSize: 3,
          borderWidth: 0.25,
          padding: 1.2,
          defaultWidth: 28,
          defaultHeight: 4
        },
        table: {
          fontSize: 6,
          borderWidth: 1,
          cellPadding: 1,
          defaultWidth: 36, // 从25增加到36
          defaultHeight: 12 // 从8增加到12
        },
        barcode: {
          fontSize: 2.5,
          defaultWidth: 22,
          defaultHeight: 6
        },
        shape: {
          strokeWidth: 1,
          defaultWidth: 15,
          defaultHeight: 10
        }
      },
      lg: {
        // 大画布 (6000-12000mm²)
        text: {
          fontSize: 4.5,
          lineHeight: 1.5,
          defaultWidth: 35,
          defaultHeight: 6
        },
        input: {
          fontSize: 4,
          labelFontSize: 4,
          borderWidth: 0.3,
          padding: 1.5,
          defaultWidth: 35,
          defaultHeight: 5
        },
        table: {
          fontSize: 3.5,
          borderWidth: 0.25,
          cellPadding: 1.2,
          defaultWidth: 45, // 从30增加到45
          defaultHeight: 15 // 从10增加到15
        },
        barcode: {
          fontSize: 3,
          defaultWidth: 28,
          defaultHeight: 8
        },
        shape: {
          strokeWidth: 1.5,
          defaultWidth: 20,
          defaultHeight: 12
        }
      },
      xl: {
        // 超大画布 (>12000mm²)
        text: {
          fontSize: 5.5,
          lineHeight: 1.6,
          defaultWidth: 50,
          defaultHeight: 8
        },
        input: {
          fontSize: 5,
          labelFontSize: 5,
          borderWidth: 0.4,
          padding: 2,
          defaultWidth: 45,
          defaultHeight: 6
        },
        table: {
          fontSize: 4.5,
          borderWidth: 0.3,
          cellPadding: 1.5,
          defaultWidth: 60, // 从40增加到60
          defaultHeight: 18 // 从12增加到18
        },
        barcode: {
          fontSize: 4,
          defaultWidth: 35,
          defaultHeight: 10
        },
        shape: {
          strokeWidth: 2,
          defaultWidth: 25,
          defaultHeight: 15
        }
      }
    }

    return configs[canvasSizeLevel.value]
  })

  // 获取组件的动态默认属性
  const getComponentDefaultProps = (type: string) => {
    const config = styleConfig.value
    const canvasConfig = designStore.canvasConfig

    const baseProps: Record<string, any> = {
      text: {
        content: '${text}',
        fontSize: config.text.fontSize,
        fontFamily: 'Microsoft YaHei, Arial',
        fontWeight: 'normal',
        color: '#000000',
        textAlign: 'left',
        lineHeight: config.text.lineHeight
      },
      date: {
        dateValue: '${date}',
        dateFormat: 'YYYY-MM-DD',
        fontSize: config.text.fontSize,
        fontFamily: 'Microsoft YaHei, Arial',
        fontWeight: 'normal',
        textColor: '#000000',
        textAlign: 'left',
        lineHeight: config.text.lineHeight,
        backgroundColor: 'transparent',
        borderWidth: 0,
        borderColor: '#000000',
        borderRadius: 0
      },
      price: {
        price: '${price}',
        originalPrice: '',
        currency: 'CNY',
        decimals: 2,
        useThousandSeparator: true,
        showOriginalPrice: true,
        showDiscount: true,
        discountFormat: 'percent',
        fontSize: config.text.fontSize,
        fontFamily: 'Microsoft YaHei, Arial',
        fontWeight: 'bold',
        textColor: '#000000',
        textAlign: 'left',
        lineHeight: config.text.lineHeight,
        backgroundColor: 'transparent',
        borderWidth: 0,
        borderColor: '#000000',
        borderRadius: 0
      },
      input: {
        content: '${input}',
        placeholder: '请输入内容',
        showLabel: true,
        label: '标签',
        labelPosition: 'left',
        fontSize: config.input.fontSize,
        fontFamily: 'Microsoft YaHei, Arial',
        color: '#000000',
        backgroundColor: 'transparent',
        borderWidth: config.input.borderWidth,
        borderColor: '#000000',
        borderRadius: 0,
        padding: config.input.padding,
        textAlign: 'left',
        labelFontSize: config.input.labelFontSize,
        labelFontFamily: 'Microsoft YaHei, Arial',
        labelColor: '#000000',
        labelMargin: 0.3,
        labelWidth: Math.min(8, canvasConfig.width * 0.2),
        showUnderline: true
      },
      image: {
        src: '${image}',
        fit: 'contain'
      },
      barcode: {
        content: '${barcode}',
        format: 'CODE128',
        displayValue: true,
        fontSize: config.barcode.fontSize
      },
      qrcode: {
        content: '${qrcode}',
        errorCorrectionLevel: 'M'
      },
      table: {
        rows: 3,
        cols: 3,
        borderWidth: config.table.borderWidth,
        borderColor: '#000000',
        fontSize: config.table.fontSize,
        cellPadding: config.table.cellPadding,
        tableData: generateTableData(3, 3)
      },
      'horizontal-line': {
        strokeWidth: config.shape.strokeWidth,
        strokeColor: '#000000',
        stroke: '#000000',
        strokeStyle: 'solid'
      },
      'vertical-line': {
        strokeWidth: config.shape.strokeWidth,
        strokeColor: '#000000',
        stroke: '#000000',
        strokeStyle: 'solid'
      },
      rectangle: {
        fill: 'transparent',
        stroke: '#000000',
        strokeWidth: config.shape.strokeWidth,
        borderRadius: 0
      },
      circle: {
        fill: 'transparent',
        stroke: '#000000',
        strokeWidth: config.shape.strokeWidth
      }
    }

    return baseProps[type] || {}
  }

  // 获取组件的动态默认尺寸
  const getComponentDefaultSize = (type: string) => {
    const config = styleConfig.value
    const canvasConfig = designStore.canvasConfig

    const baseSizes: Record<string, { width: number; height: number }> = {
      text: { 
        width: Math.min(config.text.defaultWidth, canvasConfig.width * 0.6), 
        height: config.text.defaultHeight 
      },
      date: { 
        width: Math.min(config.text.defaultWidth, canvasConfig.width * 0.6), 
        height: config.text.defaultHeight 
      },
      price: { 
        width: Math.min(config.text.defaultWidth, canvasConfig.width * 0.5), 
        height: config.text.defaultHeight 
      },
      input: { 
        width: Math.min(config.input.defaultWidth, canvasConfig.width * 0.7), 
        height: config.input.defaultHeight 
      },
      image: { 
        width: Math.min(config.shape.defaultWidth, canvasConfig.width * 0.4), 
        height: Math.min(config.shape.defaultHeight, canvasConfig.height * 0.4) 
      },
      barcode: { 
        width: Math.min(config.barcode.defaultWidth, canvasConfig.width * 0.6), 
        height: config.barcode.defaultHeight 
      },
      qrcode: { 
        width: Math.min(config.shape.defaultWidth, canvasConfig.width * 0.3), 
        height: Math.min(config.shape.defaultWidth, canvasConfig.height * 0.3) 
      },
      table: { 
        width: Math.min(config.table.defaultWidth, canvasConfig.width * 0.8), 
        height: config.table.defaultHeight 
      },
      'horizontal-line': { 
        width: Math.min(config.shape.defaultWidth, canvasConfig.width * 0.5), 
        height: Math.max(config.shape.strokeWidth, 0.5) // 线条高度至少0.5mm
      },
      'vertical-line': { 
        width: Math.max(config.shape.strokeWidth, 0.5), // 线条宽度至少0.5mm
        height: Math.min(config.shape.defaultHeight, canvasConfig.height * 0.5) 
      },
      rectangle: { 
        width: Math.min(config.shape.defaultWidth, canvasConfig.width * 0.4), 
        height: Math.min(config.shape.defaultHeight, canvasConfig.height * 0.4) 
      },
      circle: { 
        width: Math.min(config.shape.defaultWidth, canvasConfig.width * 0.3), 
        height: Math.min(config.shape.defaultWidth, canvasConfig.height * 0.3) 
      }
    }

    return baseSizes[type] || { 
      width: Math.min(20, canvasConfig.width * 0.4), 
      height: Math.min(10, canvasConfig.height * 0.3) 
    }
  }

  // 生成表格数据的辅助函数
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

  return {
    canvasSizeLevel,
    styleConfig,
    getComponentDefaultProps,
    getComponentDefaultSize
  }
}