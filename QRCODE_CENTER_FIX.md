# 二维码居中修复

## 问题描述
用户反馈二维码在合并单元格内没有完全居中，特别是在跨行单元格中位置不正确。

## 问题分析
原来的居中计算逻辑有缺陷：

### 原有逻辑问题
1. **预计算居中位置**：在调用 `renderQRCode` 之前就计算居中位置
2. **尺寸不匹配**：用于计算位置的 `maxQrSize` 与实际绘制的二维码尺寸可能不一致
3. **复杂的传参**：需要在外部计算好位置再传入

```typescript
// 有问题的逻辑
const maxQrSize = Math.min(actualCellWidth - 4, actualCellHeight - 4)
const qrX = cellStartX + (actualCellWidth - maxQrSize) / 2  // 基于maxQrSize计算
const qrY = cellStartY + (actualCellHeight - maxQrSize) / 2
await this.renderQRCode(cellContent, qrX, qrY, maxQrSize, cellData)
```

## 解决方案

### 1. 简化调用接口
直接传递单元格的完整信息，让 `renderQRCode` 内部处理所有逻辑：

```typescript
// 新的调用方式
await this.renderQRCode(cellContent, cellStartX, cellStartY, actualCellWidth, actualCellHeight, cellData)
```

### 2. 内部完美居中
在 `renderQRCode` 方法内部进行精确的居中计算：

```typescript
// 计算可用空间（留出边距）
const availableWidth = cellWidth - 8   // 左右各留4像素边距
const availableHeight = cellHeight - 8  // 上下各留4像素边距
const maxAvailableSize = Math.min(availableWidth, availableHeight)

// 最终二维码尺寸
const qrSize = Math.min(customSize, maxAvailableSize)

// 在单元格中完美居中
const drawX = x + (cellWidth - qrSize) / 2
const drawY = y + (cellHeight - qrSize) / 2
```

### 3. 统一处理逻辑
- **表格单元格**：传递单元格完整尺寸
- **独立组件**：传递组件完整尺寸
- **内部居中**：统一的居中算法

## 修改文件
- `src/utils/templateToImage.ts` - 重构二维码渲染和居中逻辑

## 技术改进

### 1. 方法签名优化
**修改前**：
```typescript
renderQRCode(content, x, y, maxSize, cellData)
```

**修改后**：
```typescript
renderQRCode(content, x, y, cellWidth, cellHeight, cellData)
```

### 2. 居中算法改进
- **精确计算**：基于实际绘制尺寸计算居中位置
- **边距控制**：统一的边距处理（上下左右各4像素）
- **尺寸适配**：自动适应单元格尺寸，保持二维码正方形

### 3. 调试信息增强
```typescript
console.log(`绘制二维码: qrSize=${qrSize}, drawX=${drawX}, drawY=${drawY}, 单元格中心=(${x + cellWidth/2}, ${y + cellHeight/2})`)
```

## 预期效果
- ✅ 二维码在合并单元格中完美居中
- ✅ 支持任意尺寸的跨行跨列单元格
- ✅ 保持二维码正方形
- ✅ 统一的边距处理
- ✅ 更清晰的调试信息

## 兼容性
- ✅ 表格单元格二维码：完全重构，居中效果大幅改善
- ✅ 独立二维码组件：调整调用方式，保持功能不变
- ✅ 现有模板：无需修改，自动获得更好的居中效果