# 表格布局修复

## 问题描述
用户反馈小尺寸收货模板存在两个问题：
1. 行高不一致，第5行明显比其他行高
2. 第一列最后一个单元格（物料描述）的右边框缺失

## 问题分析

### 1. 行高不一致问题
**原因**：行高配置不够精确
- 原配置：`[8, 8, 8, 8, 7, 7]` 总计46mm
- 但表格实际高度是50mm，导致行高分配不均匀

### 2. 边框缺失问题
**原因**：浮点数精度问题
- 在Canvas绘制时，坐标计算可能产生浮点数
- 浮点数坐标可能导致边框绘制不完整或模糊

## 解决方案

### 1. 调整行高配置
将行高调整为完全均匀分配：
```typescript
// 原配置
rowHeights: [8, 8, 8, 8, 7, 7] // 总计46mm

// 新配置  
rowHeights: [8.33, 8.33, 8.33, 8.33, 8.33, 8.35] // 总计50mm，完全均匀
```

**计算逻辑**：
- 50mm ÷ 6行 = 8.333...mm
- 前5行：8.33mm
- 最后1行：8.35mm（补偿小数点误差）

### 2. 修复边框绘制精度
在边框绘制时添加 `Math.round()` 确保像素对齐：
```typescript
// 原代码
const x1 = startX + this.mmToPxSize(seg.xMm)
const y = startY + this.mmToPxSize(seg.yMm)

// 修复后
const x1 = Math.round(startX + this.mmToPxSize(seg.xMm))
const y = Math.round(startY + this.mmToPxSize(seg.yMm))
```

## 修改文件
1. `src/utils/templateManager.ts` - 调整小尺寸模板行高配置
2. `src/utils/templateToImage.ts` - 修复边框绘制精度问题

## 预期效果
- ✅ 所有行高度完全一致
- ✅ 表格边框完整显示，无缺失
- ✅ 边框线条清晰，无模糊
- ✅ 整体布局更加规整

## 技术细节
- **行高精度**：使用小数点后两位精度确保总和准确
- **像素对齐**：使用 `Math.round()` 确保边框绘制在整数像素位置
- **兼容性**：修改不影响其他模板和功能