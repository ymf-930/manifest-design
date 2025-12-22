# 标签纸边距设置

## 问题说明
为了避免打印内容超出标签纸边缘，需要在标签纸上下左右各留出一定的边距。

## 边距设置

### 当前边距配置
```typescript
// 标签纸边距设置（单位：mm）
// 在标签纸上下左右各留2mm边距，避免内容打印到边缘
private readonly MARGIN_LEFT = 2    // 左边距 2mm
private readonly MARGIN_TOP = 2     // 上边距 2mm
private readonly MARGIN_RIGHT = 2   // 右边距 2mm  
private readonly MARGIN_BOTTOM = 2  // 下边距 2mm
```

### 坐标转换逻辑

#### 1. 位置坐标（X, Y）
位置坐标需要添加边距偏移：
```typescript
// X坐标添加左边距
const x = this.mmToDotsWithMargin(component.x, true)

// Y坐标添加上边距
const y = this.mmToDotsWithMargin(component.y, false)
```

#### 2. 尺寸（宽度、高度）
尺寸不需要添加边距，保持原始大小：
```typescript
// 宽度和高度不添加边距
const width = this.mmToDotsSize(component.width)
const height = this.mmToDotsSize(component.height)
```

## 工作原理

### mmToDots 的作用
`mmToDots` 是一个转换系数，用于将毫米单位转换为打印机的点（dots）单位：
- **打印机DPI**：佳博 GP-M322 打印机的DPI约为203
- **转换公式**：`mmToDots = DPI / 25.4 ≈ 8`
- **当前设置**：`mmToDots = 7.2`（经过实测调整）

### 为什么需要转换
- **设计器单位**：模板设计器使用毫米（mm）作为单位
- **打印机单位**：打印机使用点（dots）作为单位
- **转换必要性**：需要将设计器的毫米坐标转换为打印机的点坐标

### 边距的实现
```typescript
/**
 * 将毫米坐标转换为打印机点坐标，并添加边距
 */
private mmToDotsWithMargin(mmValue: number, isX: boolean = true): number {
  const margin = isX ? this.MARGIN_LEFT : this.MARGIN_TOP
  return Math.round((mmValue + margin) * this.mmToDots)
}

/**
 * 将毫米尺寸转换为打印机点尺寸（不添加边距）
 */
private mmToDotsSize(mmValue: number): number {
  return Math.round(mmValue * this.mmToDots)
}
```

## 示例说明

### 示例1：75mm × 50mm 标签
- **标签纸尺寸**：75mm × 50mm
- **可用打印区域**：71mm × 46mm（减去上下左右各2mm边距）
- **设计器中的组件位置**：(3mm, 3mm)
- **实际打印位置**：(5mm, 5mm)（加上2mm边距）

### 示例2：110mm × 70mm 标签
- **标签纸尺寸**：110mm × 70mm
- **可用打印区域**：106mm × 66mm（减去上下左右各2mm边距）
- **设计器中的组件位置**：(5mm, 5mm)
- **实际打印位置**：(7mm, 7mm)（加上2mm边距）

## 影响的组件
所有组件的位置坐标都会添加边距：
- 文本组件
- 表格组件
- 条形码组件
- 二维码组件
- 形状组件（线条、矩形等）

## 预览和打印一致性
为了确保预览效果与实际打印效果一致，边距设置同时应用于：

### 1. 打印指令转换（templateToPrint.ts）
```typescript
private readonly MARGIN_LEFT = 2    // 左边距 2mm
private readonly MARGIN_TOP = 2     // 上边距 2mm
```

### 2. 图片预览转换（templateToImage.ts）
```typescript
private readonly MARGIN_LEFT = 2    // 左边距 2mm
private readonly MARGIN_TOP = 2     // 上边距 2mm
```

**结果**：打印预览和实际打印的四周边距完全一致，都是2mm。

## 注意事项
1. **设计器预览**：设计器中看到的位置是相对于画布的位置
2. **实际打印**：实际打印时会在此基础上添加2mm边距
3. **边距调整**：如果需要调整边距，修改 `MARGIN_LEFT`、`MARGIN_TOP` 等常量即可
4. **右边距和下边距**：目前主要使用左边距和上边距，右边距和下边距预留用于未来扩展

## 测试建议
1. 打印测试标签，检查内容是否在标签纸边缘内
2. 测量实际打印位置与设计位置的偏移量
3. 根据实际效果调整边距值
4. 验证不同尺寸标签的边距效果