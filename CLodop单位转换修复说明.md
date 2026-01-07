# CLodop 单位转换修复说明

## 问题背景

CLodop 使用两种不同的单位系统：

1. **SET_PRINT_PAGESIZE**：使用 **0.1毫米** 作为单位
   - 示例：`SET_PRINT_PAGESIZE(1, 750, 500, "")` 表示 75mm × 50mm

2. **ADD_PRINT_TEXT 等绘图方法**：使用 **像素(px)** 作为单位（96 DPI）
   - 转换公式：`像素 = 毫米 / 25.4 * 96`
   - 示例：2mm = 2 / 25.4 * 96 ≈ 7.56px

## 修复内容

### 1. SET_PRINT_PAGESIZE - 转换为 0.1毫米 单位

```typescript
// 修复前（错误）
const pageWidth = Math.round(template.canvasConfig.width * 10)
// 没有调用 SET_PRINT_PAGESIZE

// 修复后（正确）
const width = template.canvasConfig?.width || 75
const height = template.canvasConfig?.height || 50
const pageWidthIn01mm = Math.round(width * 10)  // 75mm → 750
const pageHeightIn01mm = Math.round(height * 10)  // 50mm → 500
this.CLODOP!.SET_PRINT_PAGESIZE(1, pageWidthIn01mm, pageHeightIn01mm, pageName)
```

### 2. ADD_PRINT_TEXT 等方法 - 转换为像素单位

```typescript
// 修复前（错误）
const left = Math.round(component.x * 10)  // 错误：使用了 0.1mm 单位
const top = Math.round(component.y * 10)

// 修复后（正确）
const left = Math.round(component.x / 25.4 * 96)  // 2mm → 8px
const top = Math.round(component.y / 25.4 * 96)
```

### 3. 表格组件 - 先计算缩放比例（毫米），再转换为像素

```typescript
// 修复前（错误）
const defaultColWidth = width / cols  // width 已经是 0.1mm 单位
const colWidth = columnWidths[colIndex] 
  ? Math.round(columnWidths[colIndex] * 10)  // 错误转换
  : defaultColWidth

// 修复后（正确）
// 先计算毫米单位的默认列宽
const defaultColWidthMm = component.width / cols
// 再转换为像素单位
const defaultColWidth = Math.round(defaultColWidthMm / 25.4 * 96)

// 获取列宽时，先获取毫米值，再转换为像素
const colWidthMm = columnWidths[colIndex] || defaultColWidthMm
const colWidth = Math.round(colWidthMm / 25.4 * 96)
```

## 修复的方法列表

1. ✅ `printWithInstructions()` - 添加 SET_PRINT_PAGESIZE 调用
2. ✅ `renderComponent()` - 坐标转换从 0.1mm 改为像素
3. ✅ `renderTableComponent()` - 表格尺寸计算修复
4. ✅ `printTemplateImage()` - 图片打印尺寸修复
5. ✅ `printMultipleLabelsWithImages()` - 批量图片打印修复
6. ✅ `printMultipleLabelsWithInstructions()` - 批量指令打印修复

## 转换公式总结

| 场景 | 输入单位 | 输出单位 | 转换公式 |
|------|---------|---------|---------|
| SET_PRINT_PAGESIZE | 毫米 (mm) | 0.1毫米 | `value * 10` |
| ADD_PRINT_TEXT | 毫米 (mm) | 像素 (px) | `value / 25.4 * 96` |
| ADD_PRINT_BARCODE | 毫米 (mm) | 像素 (px) | `value / 25.4 * 96` |
| ADD_PRINT_IMAGE | 毫米 (mm) | 像素 (px) | `value / 25.4 * 96` |
| ADD_PRINT_RECT | 毫米 (mm) | 像素 (px) | `value / 25.4 * 96` |

## 测试建议

1. 测试简单文本组件的位置和尺寸
2. 测试条形码/二维码的位置和尺寸
3. 测试表格组件的单元格对齐
4. 测试批量打印的页面尺寸
5. 测试图片模式和指令模式的一致性

## 注意事项

- 所有组件的坐标和尺寸在模板中都是以**毫米**为单位存储
- 渲染时需要根据 CLodop API 的要求转换为对应的单位
- SET_PRINT_PAGESIZE 必须在添加打印内容之前调用
- 96 DPI 是 CLodop 的标准分辨率
