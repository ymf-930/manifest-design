# CLodop纸张尺寸设置说明

## 问题描述

CLodop打印预览时，显示的纸张大小与标签设计尺寸(75mm×50mm)不一致，通常显示为A4或其他默认纸张尺寸。

## 问题原因

代码中没有调用`SET_PRINT_PAGESIZE`方法设置纸张尺寸，CLodop使用了系统默认的纸张设置（通常是A4）。

## 解决方案

### 使用 SET_PRINT_PAGESIZE 设置纸张尺寸

在`PRINT_INIT`之后、渲染内容之前，调用`SET_PRINT_PAGESIZE`方法设置纸张尺寸。

### API说明

```typescript
CLODOP.SET_PRINT_PAGESIZE(
  orientation: number,  // 纸张方向
  pageWidth: number,    // 纸张宽度（0.1mm单位）
  pageHeight: number,   // 纸张高度（0.1mm单位）
  pageName: string      // 纸张名称（可选）
)
```

**参数说明：**

1. **orientation（纸张方向）**
   - `0` = 默认方向
   - `1` = 纵向（Portrait）
   - `2` = 横向（Landscape）
   - `3` = 纵向固定（不允许用户在预览中更改）

2. **pageWidth（纸张宽度）**
   - 单位：0.1毫米
   - 例如：75mm = 750（0.1mm单位）

3. **pageHeight（纸张高度）**
   - 单位：0.1毫米
   - 例如：50mm = 500（0.1mm单位）

4. **pageName（纸张名称）**
   - 可选参数
   - 用于在预览窗口中显示纸张名称
   - 例如："75mm×50mm"

## 实现代码

### 指令模式打印

```typescript
private async printWithInstructions(
  template: any,
  labelData: any,
  config: PrintConfig
): Promise<void> {
  // 1. 初始化打印任务
  const taskName = `标签打印_指令模式_${Date.now()}`
  this.CLODOP!.PRINT_INIT(taskName)
  this.currentItemIndex = 0

  // 2. 设置打印机（如果指定）
  if (config.printerName) {
    this.setPrinter(config.printerName)
  }

  // 3. 设置纸张尺寸（使用模板的画布尺寸）
  const pageWidth = Math.round(template.canvasConfig.width * 10)   // 75mm → 750
  const pageHeight = Math.round(template.canvasConfig.height * 10) // 50mm → 500
  
  this.CLODOP!.SET_PRINT_PAGESIZE(
    1,                                                    // 纵向
    pageWidth,                                            // 750 (0.1mm)
    pageHeight,                                           // 500 (0.1mm)
    `${template.canvasConfig.width}mm×${template.canvasConfig.height}mm`  // "75mm×50mm"
  )

  // 4. 设置打印份数（如果需要）
  if (config.copies && config.copies > 1) {
    this.CLODOP!.SET_PRINT_STYLEA(0, 'Copies', config.copies)
  }

  // 5. 渲染模板组件
  await this.renderTemplateComponents(template, labelData)

  // 6. 执行打印或预览
  if (config.preview) {
    this.CLODOP!.PREVIEW()
  } else {
    this.CLODOP!.PRINT()
  }
}
```

### 图片模式打印

```typescript
private async printTemplateImage(
  template: any,
  base64Image: string,
  config: PrintConfig
): Promise<void> {
  // 1. 初始化打印任务
  const taskName = `标签图片打印_${Date.now()}`
  this.CLODOP!.PRINT_INIT(taskName)
  this.currentItemIndex = 0

  // 2. 设置打印机
  if (config.printerName) {
    this.setPrinter(config.printerName)
  }

  // 3. 设置纸张尺寸
  const pageWidth = Math.round((template.canvasConfig?.width || 75) * 10)
  const pageHeight = Math.round((template.canvasConfig?.height || 50) * 10)
  
  this.CLODOP!.SET_PRINT_PAGESIZE(
    1,
    pageWidth,
    pageHeight,
    `${pageWidth / 10}mm×${pageHeight / 10}mm`
  )

  // 4. 设置打印份数
  if (config.copies && config.copies > 1) {
    this.CLODOP!.SET_PRINT_STYLEA(0, 'Copies', config.copies)
  }

  // 5. 添加图片
  this.CLODOP!.ADD_PRINT_IMAGE(0, 0, pageWidth, pageHeight, base64Image)
  const imgIndex = this.getNextItemIndex()
  this.CLODOP!.SET_PRINT_STYLEA(imgIndex, 'Stretch', 2)

  // 6. 执行打印或预览
  if (config.preview) {
    this.CLODOP!.PREVIEW()
  } else {
    this.CLODOP!.PRINT()
  }
}
```

## 调用顺序

**正确的CLodop指令调用顺序：**

```
1. PRINT_INIT(taskName)                    // 初始化打印任务
2. SET_PRINTER_INDEXA(printerName)         // 设置打印机（可选）
3. SET_PRINT_PAGESIZE(1, width, height)    // 设置纸张尺寸 ← 关键！
4. SET_PRINT_STYLEA(0, 'Copies', copies)   // 设置打印份数（可选）
5. ADD_PRINT_TEXT / ADD_PRINT_BARCODE...   // 添加打印内容
6. PREVIEW() 或 PRINT()                     // 预览或打印
```

**注意：** `SET_PRINT_PAGESIZE`必须在添加打印内容之前调用！

## 单位转换

### 毫米 → CLodop单位（0.1mm）

```typescript
// 模板配置中的尺寸单位是毫米(mm)
const widthInMm = template.canvasConfig.width   // 75mm
const heightInMm = template.canvasConfig.height // 50mm

// 转换为CLodop单位（0.1mm）
const pageWidth = Math.round(widthInMm * 10)    // 75 * 10 = 750
const pageHeight = Math.round(heightInMm * 10)  // 50 * 10 = 500
```

### 常见标签尺寸转换

| 标签尺寸(mm) | CLodop单位(0.1mm) |
|-------------|------------------|
| 75mm × 50mm | 750 × 500        |
| 100mm × 70mm | 1000 × 700      |
| 80mm × 60mm | 800 × 600        |
| 50mm × 30mm | 500 × 300        |

## 效果对比

### 修复前
- CLodop使用默认纸张（通常是A4: 210mm × 297mm）
- 标签内容在A4纸上显示很小
- 预览窗口显示的纸张尺寸与实际标签不符

### 修复后
- CLodop使用指定的纸张尺寸（75mm × 50mm）
- 标签内容完美适配纸张
- 预览窗口显示正确的纸张尺寸
- 打印时使用正确的纸张设置

## 调试日志

修复后的日志输出：

```
=== CLodop指令序列开始 ===
1. PRINT_INIT: 标签打印_指令模式_1677796579589
2. SET_PRINTER_INDEXA: Gprinter GP-M322
3. SET_PRINT_PAGESIZE: {
  orientation: 1,
  width: '750 (0.1mm)',
  height: '500 (0.1mm)',
  pageName: '75mm×50mm'
}
4. SET_PRINT_STYLEA(0, Copies): 1
5. 模板尺寸: {
  width: '75mm',
  height: '50mm',
  width_01mm: 750,
  height_01mm: 500
}
6. 开始渲染模板组件...
7. 模板组件渲染完成
8. 调用 PREVIEW() - 打开打印预览
=== CLodop指令序列结束 ===
```

## 注意事项

1. **纸张方向选择**
   - 对于标签打印，通常使用`1`（纵向）
   - 如果标签是横向的，可以使用`2`（横向）

2. **自定义纸张尺寸**
   - CLodop支持任意自定义纸张尺寸
   - 不需要在打印机驱动中预先定义纸张

3. **打印机兼容性**
   - 大多数标签打印机支持自定义纸张尺寸
   - 某些老旧打印机可能不支持，需要在驱动中预设纸张

4. **预览窗口**
   - 设置纸张尺寸后，预览窗口会显示正确的纸张大小
   - 用户仍然可以在预览窗口中调整缩放比例

## 相关文件

- `manifest-design/src/utils/print/clodopPrinter.ts` - CLodop打印服务实现
- `manifest-design/src/views/receiving/index.vue` - 收货页面（使用示例）

## 参考资料

- CLodop官方文档：http://www.lodop.net/
- SET_PRINT_PAGESIZE API文档
