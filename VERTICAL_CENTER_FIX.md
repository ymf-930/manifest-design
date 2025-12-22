# 单元格垂直居中修复

## 问题描述
用户反馈单元格内容没能在垂直方向居中，在条码打印配置选择模板预览时，文本内容稍微偏上。

## 问题分析
通过代码检查发现以下问题：

### 1. 图片预览中的文本垂直居中问题
在 `src/utils/templateToImage.ts` 的 `renderCellText` 方法中：
- 设置了 `textBaseline = 'middle'` 但又手动计算了 `startY = textY - totalTextHeight / 2`
- 这导致了双重偏移，文本向上偏移
- 行高系数 `fontSize * 1.2` 可能过大，导致多行文本间距过宽
- 缺少视觉居中的微调偏移

### 2. 打印指令中的垂直居中问题
在 `src/utils/templateToPrint.ts` 中：
- 文本使用了 `actualCellHeight / 3`，不是真正的垂直居中
- 二维码只是简单加4个点偏移，没有考虑垂直居中

## 修复方案

### 1. 修复图片预览中的文本垂直居中
区分单行和多行文本的处理：

**单行文本**：
```typescript
// 使用 middle 基线，添加小幅向下偏移补偿视觉效果
this.ctx.textBaseline = 'middle'
const adjustedY = textY + fontSize * 0.05 // 向下偏移字体大小的5%
this.ctx.fillText(lines[0], textX, adjustedY)
```

**多行文本**：
```typescript
// 使用 top 基线，手动计算垂直居中，优化行高和偏移
this.ctx.textBaseline = 'top'
const lineHeight = fontSize * 1.15 // 减小行高系数，让行间距更紧凑
const startY = textY - totalTextHeight / 2 + fontSize * 0.1 // 添加向下偏移
```

### 2. 修复打印指令中的垂直居中
**文本垂直居中**：
```typescript
const textY = rowStartY[row] + Math.round(actualCellHeight / 2) // 垂直居中定位
```

**二维码垂直居中**：
```typescript
const estimatedQrHeight = sizeParam * estimatedModules
const qrCodeY = rowStartY[row] + Math.round((actualCellHeight - estimatedQrHeight) / 2)
```

## 修复结果
- ✅ 图片预览中的单行文本垂直居中，添加了视觉补偿偏移
- ✅ 图片预览中的多行文本垂直居中，优化了行高和偏移
- ✅ 打印指令中的文本现在会垂直居中显示
- ✅ 打印指令中的二维码现在会垂直居中显示  
- ✅ 条形码保持垂直居中（之前已正确）

## 技术细节
- **视觉补偿**：添加了字体大小5-10%的向下偏移，补偿字体渲染的视觉差异
- **行高优化**：将多行文本行高系数从1.2调整为1.15，使行间距更紧凑
- **基线策略**：单行文本使用middle基线，多行文本使用top基线手动计算

## 影响范围
- 图片预览生成（`templateToImage.ts`）
- 打印指令生成（`templateToPrint.ts`）
- 表格组件中的单元格内容垂直对齐
- 改善了视觉居中效果，文本不再偏上