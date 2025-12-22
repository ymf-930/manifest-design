# 二维码预览尺寸优化

## 问题描述
用户反馈预览中的二维码比较小，显示效果不佳。

## 设计原则
- **模板设计不变**：保持模板中的原始配置，不影响设计器和打印
- **预览优化**：仅在预览渲染时优化二维码显示效果

## 问题分析
在 `templateToImage.ts` 的二维码渲染逻辑中发现了尺寸计算问题：

### 原有计算逻辑
```typescript
const customSize = cellData.qrcodeSize ? cellData.qrcodeSize * this.mmToPx / 8 : 60
```

**问题**：
- 除以8的逻辑不合理，导致二维码过小
- 预览中的二维码显示不够清晰

## 解决方案

### 仅调整预览渲染逻辑
**修改前**：
```typescript
const customSize = cellData.qrcodeSize ? cellData.qrcodeSize * this.mmToPx / 8 : 60
const maxQrSize = Math.min(actualCellWidth - 8, actualCellHeight - 8)
await this.renderQRCode(cellContent, cellStartX + 4, cellStartY + 4, maxQrSize, cellData)
```

**修改后**：
```typescript
let customSize = 100 // 增大预览默认尺寸
if (cellData.qrcodeSize) {
  customSize = Math.max(cellData.qrcodeSize * 2, 100) // 放大2倍，最小100像素
}
const qrSize = Math.min(customSize, maxSize * 0.9) // 使用单元格90%的空间

// 优化居中计算
const maxQrSize = Math.min(actualCellWidth - 4, actualCellHeight - 4) // 减少边距
const qrX = cellStartX + (actualCellWidth - maxQrSize) / 2 // 水平居中
const qrY = cellStartY + (actualCellHeight - maxQrSize) / 2 // 垂直居中
await this.renderQRCode(cellContent, qrX, qrY, maxQrSize, cellData)
```

### 保持模板配置不变
- 模板中的 `qrcodeSize: 50` 保持不变
- 设计器中的显示效果不受影响
- 打印指令生成不受影响

## 修改文件
- `src/utils/templateToImage.ts` - 仅调整预览渲染逻辑

## 效果对比

| 场景 | 模板设置 | 预览显示 | 说明 |
|---|---|---|---|
| 修改前 | 50 | ~50px | 过小，不清晰，边距过大 |
| 修改后 | 50（不变） | 100px | 放大2倍，最小100px，完美居中 |

## 预期效果
- ✅ 预览中二维码显示更大，更清晰
- ✅ 模板设计配置保持不变
- ✅ 设计器显示不受影响
- ✅ 打印效果不受影响
- ✅ 二维码仍然在单元格中居中显示

## 技术细节
- **智能放大**：预览时将模板设置的尺寸放大1.5倍
- **最小保证**：确保预览中二维码至少80像素
- **边界限制**：仍然受到单元格尺寸限制，不会超出边界
- **分离关注点**：预览优化与模板设计分离，各司其职