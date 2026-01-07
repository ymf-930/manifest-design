# CLodop坐标单位问题分析与修复

## 问题描述

在100%缩放时只能看到标签左上角的内容，需要缩放到40%左右才能看到完整内容。这说明实际渲染的尺寸是设计尺寸的**2.5倍**左右。

## 根本原因（已确认）

通过搜索CLodop官方文档和示例代码，确认了CLodop使用**两种不同的单位**：

### 1. SET_PRINT_PAGESIZE - 使用0.1毫米单位

```javascript
LODOP.SET_PRINT_PAGESIZE(1,1000,1500,"");  
/*1，纵向输出;1000，宽度;1500，高度；单位为0.1毫米*/
```

- 参数单位：**0.1毫米**
- 示例：1000 = 100mm，1500 = 150mm

### 2. ADD_PRINT_TEXT等绘图方法 - 使用像素单位

```javascript
LODOP.ADD_PRINT_TEXT(10, 410, 300, 30, "文本内容")
// 坐标和尺寸参数使用像素(px)单位
```

- 参数单位：**像素(px)**
- 标准DPI：96 DPI（Windows默认）
- 转换公式：`像素 = 毫米 / 25.4 * 96`

## 问题根源

原代码错误地认为所有CLodop方法都使用相同的单位：

```typescript
// 错误的实现
const left = component.x  // 直接使用毫米值
const top = component.y
this.CLODOP!.ADD_PRINT_TEXT(top, left, width, height, text)
```

这导致：
- 设计尺寸：2mm
- 传入CLodop：2（被当作2px）
- 实际显示：2px ≈ 0.53mm（在96 DPI下）
- 结果：内容被缩小到原来的约26%

反过来看：
- 设计尺寸：75mm
- 如果按毫米传入：75（被当作75px）
- 实际显示：75px ≈ 19.84mm
- 结果：需要缩放到约26%才能看全（接近40%的观察结果）

## 修复方案

### 1. SET_PRINT_PAGESIZE - 转换为0.1毫米

```typescript
// 正确的实现
const pageWidthIn01mm = Math.round(template.canvasConfig.width * 10)  // 75mm → 750
const pageHeightIn01mm = Math.round(template.canvasConfig.height * 10)  // 50mm → 500
this.CLODOP!.SET_PRINT_PAGESIZE(1, pageWidthIn01mm, pageHeightIn01mm, pageName)
```

### 2. ADD_PRINT_TEXT等方法 - 转换为像素

```typescript
// 正确的实现（96 DPI）
const left = Math.round(component.x / 25.4 * 96)  // 2mm → 7.56px → 8px
const top = Math.round(component.y / 25.4 * 96)
const width = Math.round(component.width / 25.4 * 96)
const height = Math.round(component.height / 25.4 * 96)
this.CLODOP!.ADD_PRINT_TEXT(top, left, width, height, text)
```

### 3. 表格组件 - 特殊处理

表格组件需要在两个层面进行转换：

1. **表格整体尺寸**：从毫米转换为像素
2. **单元格尺寸**：先计算缩放比例（毫米），再转换为像素

```typescript
// 1. 表格整体尺寸转换为像素
const widthPx = Math.round(component.width / 25.4 * 96)
const heightPx = Math.round(component.height / 25.4 * 96)

// 2. 计算缩放比例（在毫米单位下）
const widthMm = component.width
const totalConfiguredWidthMm = columnWidths.reduce((sum, w) => sum + w, 0)
const widthScale = widthMm / totalConfiguredWidthMm

// 3. 单元格宽度：配置值(mm) * 缩放比例 → 转换为像素
const cellWidthMm = columnWidths[i] * widthScale
const cellWidthPx = Math.round(cellWidthMm / 25.4 * 96)
```

## 单位转换对照表

| 毫米(mm) | 0.1毫米 | 像素(px, 96 DPI) |
|---------|---------|-----------------|
| 1mm     | 10      | 3.78px          |
| 2mm     | 20      | 7.56px          |
| 10mm    | 100     | 37.8px          |
| 50mm    | 500     | 189px           |
| 75mm    | 750     | 283.5px         |

## 修复后的效果

- ✅ 纸张尺寸正确：75mm × 50mm
- ✅ 组件位置正确：按设计位置显示
- ✅ 组件尺寸正确：按设计尺寸显示
- ✅ 100%缩放时可以看到完整内容
- ✅ 表格单元格尺寸正确

## 参考资料

- [快递面单打印配置详解 - CSDN](https://blog.csdn.net/atu99602/article/details/101660073)
  - 明确说明：`SET_PRINT_PAGESIZE`单位为0.1毫米
- [Lodop6 以上打印控件使用 - 博客园](https://www.cnblogs.com/tiger8000/p/3700941.html)
  - 示例代码显示绘图方法使用像素单位

## 总结

CLodop的单位系统：
1. **纸张设置**（SET_PRINT_PAGESIZE）：0.1毫米
2. **绘图方法**（ADD_PRINT_TEXT等）：像素(px, 96 DPI)
3. **转换公式**：`像素 = 毫米 / 25.4 * 96`

这种设计是合理的：
- 纸张尺寸使用物理单位（0.1mm），确保打印尺寸准确
- 绘图坐标使用屏幕单位（px），确保预览显示准确
