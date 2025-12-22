# 条形码显示文字设置

## 问题描述
小尺寸模板中条形码显示文字会占用过多空间，影响整体布局效果。

## 解决方案
根据模板配置决定条形码是否显示文字，逻辑简单明确：

### 1. 配置优先逻辑
```javascript
// 根据配置决定是否显示条形码文字
// 配置了 displayValue: true 就显示，没配置或为 false 就不显示
const displayValue = cellData.displayValue === true ? 1 : 0
```

### 2. 判断标准
- **显示文字**：明确配置 `displayValue: true`
- **不显示文字**：没有配置 `displayValue` 或配置为 `false`

### 3. 优势
- **简单明确**：不需要复杂的尺寸判断逻辑
- **完全可控**：设计者可以精确控制每个条形码是否显示文字
- **默认节省空间**：默认不显示文字，适合大多数小尺寸标签

## 模板配置示例

### 显示条形码文字
```javascript
{
  content: '${barcodeContent}',
  type: 'barcode',
  barcodeFormat: 'CODE128',
  displayValue: true,  // 明确配置显示文字
  colspan: 3
}
```

### 不显示条形码文字（默认）
```javascript
{
  content: '${barcodeContent}',
  type: 'barcode',
  barcodeFormat: 'CODE128',
  // 没有 displayValue 配置，默认不显示文字
  colspan: 3
}
```

或者

```javascript
{
  content: '${barcodeContent}',
  type: 'barcode',
  barcodeFormat: 'CODE128',
  displayValue: false,  // 明确配置不显示文字
  colspan: 3
}
```

## 修改的文件
1. `src/utils/templateToPrint.ts` - 简化条形码显示逻辑
2. `src/utils/templateManager.ts` - 小尺寸模板默认不配置 `displayValue`

## 当前模板状态
- **小尺寸完整收货标签**：已设置 `displayValue: false`，不显示文字
- **通用收货标签**：保持 `displayValue: true`，显示文字
- **其他模板**：根据需要配置

## 测试建议
1. 验证配置了 `displayValue: true` 的条形码显示文字
2. 验证没有配置或配置为 `false` 的条形码不显示文字
3. 确认条形码仍然可以正常扫描（不显示文字不影响扫描功能）