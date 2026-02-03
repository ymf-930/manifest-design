# CLodop 打印功能使用文档

## 📖 概述

本模块提供了完整的 CLodop 打印功能，支持标签模板的打印、预览和批量打印。

## 🚀 快速开始

### 1. 初始化打印服务

```typescript
import { initializePrintService } from '@/utils/print'

// 在应用启动时初始化
await initializePrintService()
```

### 2. 使用 Composable（推荐）

```vue
<script setup>
import { usePrint } from '@/composables/usePrint'

const {
  isPrinting,
  clodopReady,
  printers,
  selectedPrinter,
  print,
  batchPrint
} = usePrint()

// 初始化
await initialize()

// 打印单个标签
await print(template, labelData, {
  printerName: '佳博 GP-M322',
  preview: true,
  useImageMode: false
})
</script>
```

### 3. 直接使用打印服务

```typescript
import { clodopPrinter } from '@/utils/print'

// 初始化
await clodopPrinter.initialize()

// 打印
await clodopPrinter.printWithTemplate(template, labelData, {
  printerName: '佳博 GP-M322',
  preview: true,
  useImageMode: false
})
```

## 📋 API 文档

### initializePrintService()

初始化打印服务。

**返回值：** `Promise<boolean>` - 是否初始化成功

```typescript
const success = await initializePrintService()
if (success) {
  console.log('打印服务初始化成功')
}
```

### isPrintServiceReady()

检查打印服务是否就绪。

**返回值：** `boolean`

```typescript
if (isPrintServiceReady()) {
  // 可以开始打印
}
```

### getAvailablePrinters()

获取可用打印机列表（仅名称）。

**返回值：** `string[]`

```typescript
const printers = getAvailablePrinters()
console.log('可用打印机:', printers)
```

### getPrinterDetails()

获取打印机详细信息列表。

**返回值：** `PrinterInfo[]`

```typescript
interface PrinterInfo {
  index: number
  name: string
  detail?: string
  status?: number
  statusText?: string
  isDefault?: boolean
}

const printers = getPrinterDetails()
```

### clodopPrinter.printWithTemplate()

打印模板。

**参数：**
- `template: Template` - 模板对象
- `labelData: any` - 标签数据
- `config: PrintConfig` - 打印配置

```typescript
interface PrintConfig {
  printerName?: string      // 打印机名称
  copies?: number          // 打印份数
  preview?: boolean        // 是否预览（默认 true）
  useImageMode?: boolean   // 是否使用图片模式（默认 false）
  onPrintComplete?: (success: boolean) => void  // 打印完成回调
}

await clodopPrinter.printWithTemplate(template, labelData, {
  printerName: '佳博 GP-M322',
  preview: true,
  useImageMode: false,
  onPrintComplete: (success) => {
    console.log('打印完成:', success)
  }
})
```

### clodopPrinter.printMultipleLabels()

批量打印多个标签。

**参数：**
- `template: Template` - 模板对象
- `labelDataList: any[]` - 标签数据数组
- `config: PrintConfig` - 打印配置

```typescript
await clodopPrinter.printMultipleLabels(
  template,
  [labelData1, labelData2, labelData3],
  {
    printerName: '佳博 GP-M322',
    preview: true
  }
)
```

## 🎨 打印模式

### 指令模式（推荐）

使用 CLodop 指令直接渲染组件，打印质量高，文件小。

**优点：**
- ✅ 打印质量高（矢量）
- ✅ 文件体积小
- ✅ 打印速度快

**缺点：**
- ⚠️ 依赖 CLodop 的组件渲染能力
- ⚠️ 复杂布局可能有兼容性问题

**使用：**
```typescript
await print(template, labelData, {
  useImageMode: false  // 指令模式
})
```

### 图片模式

将模板转换为图片后打印，兼容性好。

**优点：**
- ✅ 兼容性好
- ✅ 所见即所得
- ✅ 支持复杂布局

**缺点：**
- ⚠️ 文件体积大
- ⚠️ 打印质量取决于图片分辨率

**使用：**
```typescript
await print(template, labelData, {
  useImageMode: true  // 图片模式
})
```

## 🔧 支持的组件类型

| 组件类型 | 指令模式 | 图片模式 | 说明 |
|---------|---------|---------|------|
| 文本 | ✅ | ✅ | 支持字体、颜色、对齐 |
| 表格 | ✅ | ✅ | 支持单元格合并 |
| 条形码 | ✅ | ✅ | 支持多种格式 |
| 二维码 | ✅ | ✅ | 支持纠错级别 |
| 矩形 | ✅ | ✅ | 支持边框样式 |
| 线条 | ✅ | ✅ | 水平/垂直线 |

## 📐 单位转换

项目使用统一的单位转换系统：

```typescript
import { convertUnits } from '@/utils/print'

// 毫米 → 打印点
const dots = convertUnits.mmToDots(10)  // 10mm → 80 dots (203 DPI)

// 毫米 → 像素
const px = convertUnits.mmToPx(10, 96)  // 10mm → 38px (96 DPI)

// 毫米 → CLodop 单位
const clodop = convertUnits.mmToClodop(10)  // 10mm → 100 (0.1mm单位)
```

## 🐛 常见问题

### 1. CLodop 未安装或未启动

**问题：** 提示"CLodop 未就绪"

**解决方案：**
1. 下载并安装 CLodop：http://www.c-lodop.com/download.html
2. 确保 CLodop 服务正在运行（通常会自动启动）
3. 检查防火墙是否阻止了 CLodop 服务
4. 确认浏览器允许访问 `http://localhost:8000`

### 2. 打印机列表为空

**问题：** 无法获取打印机列表

**解决方案：**
1. 确保至少安装了一台打印机
2. 检查打印机驱动是否正常
3. 尝试刷新打印机列表
4. 重启 CLodop 服务

### 3. 打印内容不完整

**问题：** 部分内容未打印

**解决方案：**
1. 检查模板尺寸是否与纸张尺寸匹配
2. 确认组件是否超出画布范围
3. 尝试使用图片模式打印
4. 检查打印机设置（边距、缩放等）

### 4. 中文显示乱码

**问题：** 中文字符显示为乱码或方块

**解决方案：**
1. 确保使用支持中文的字体（如"Microsoft YaHei"）
2. 检查 CLodop 版本是否支持中文
3. 尝试使用图片模式打印

### 5. 图片模式打印失败

**问题：** 图片模式无法生成图片

**解决方案：**
1. 检查浏览器控制台是否有错误信息
2. 确认 `templateToImage` 模块是否正常工作
3. 尝试使用指令模式打印
4. 检查模板中是否有不支持的组件

## 📝 最佳实践

### 1. 打印前预览

始终建议在正式打印前先预览，确认打印效果：

```typescript
await print(template, labelData, {
  preview: true  // 打开预览
})
```

### 2. 选择合适的打印模式

- **简单标签**：使用指令模式，打印质量高
- **复杂布局**：使用图片模式，兼容性好
- **批量打印**：使用指令模式，速度快

### 3. 错误处理

```typescript
try {
  await print(template, labelData, config)
} catch (error) {
  console.error('打印失败:', error)
  message.error(`打印失败: ${error.message}`)
}
```

### 4. 打印回调

使用回调函数处理打印结果：

```typescript
await print(template, labelData, {
  onPrintComplete: (success) => {
    if (success) {
      message.success('打印成功')
    } else {
      message.error('打印失败')
    }
  }
})
```

## 🔗 相关链接

- [CLodop 官网](http://www.c-lodop.com/)
- [CLodop 文档](http://www.c-lodop.com/demolist.html)
- [项目 GitHub](https://github.com/your-repo)

## 📄 许可证

MIT License

---

**更新日期：** 2025-01-30
**版本：** 2.0.0
