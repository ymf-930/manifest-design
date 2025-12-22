# 模板数据结构设计

## 🎯 设计目标

设计一个简洁、统一的模板数据结构，既支持设计器回显，又支持打印转换，为后续对接后端做准备。

## 📋 数据结构

### 核心模板结构

```typescript
interface Template {
  // 基本信息
  id: string                    // 模板唯一标识
  name: string                  // 模板名称
  description?: string          // 模板描述
  category: TemplateCategory    // 模板分类
  
  // 设计数据（用于设计器回显和打印转换）
  components: Component[]       // 组件列表
  canvasConfig: CanvasConfig    // 画布配置
  variables: TemplateVariable[] // 模板变量定义
  
  // 元数据
  thumbnail?: string           // 缩略图
  isSystem: boolean            // 是否系统预设模板
  isActive: boolean            // 是否启用
  
  // 时间信息
  createdAt: number            // 创建时间戳
  updatedAt: number            // 更新时间戳
  
  // 使用统计
  usageCount: number           // 使用次数
  lastUsedAt?: number          // 最后使用时间
}
```

### 模板分类

```typescript
type TemplateCategory = 'receiving' | 'shipping' | 'inventory' | 'product' | 'asset' | 'custom'
```

- **receiving**: 收货标签
- **shipping**: 发货标签
- **inventory**: 库存标签
- **product**: 产品标签
- **asset**: 资产标签
- **custom**: 自定义标签

### 模板变量

```typescript
interface TemplateVariable {
  key: string                   // 变量名，如 materialCode
  name: string                  // 显示名称，如 "物料编码"
  type: 'text' | 'number' | 'date' | 'barcode' | 'qrcode'
  required: boolean             // 是否必填
  defaultValue?: string         // 默认值
  description?: string          // 变量说明
}
```

## 🏗️ 架构特点

### 1. 统一数据格式
- **设计器回显**: 直接使用 `components` 和 `canvasConfig`
- **打印转换**: 通过 `templateToPrint` 服务转换为 TSC 指令
- **变量管理**: 通过 `variables` 定义模板支持的变量

### 2. 简洁存储
- **本地存储**: 使用 `localStorage` 存储模板数组
- **单一数据源**: 所有模板信息都在一个数组中
- **无冗余**: 不维护额外的索引或元数据文件

### 3. 扩展性设计
- **分类管理**: 支持多种业务场景的模板分类
- **变量系统**: 支持动态数据绑定
- **版本兼容**: 为后续功能扩展预留空间

## 📊 预设模板

### 标准收货标签
- **ID**: `system_receiving_standard`
- **尺寸**: 100mm × 50mm
- **布局**: 7行4列表格
- **功能**: 完整收货信息 + 动态条码 + 二维码

### 简化收货标签
- **ID**: `system_receiving_simple`
- **尺寸**: 60mm × 30mm
- **布局**: 3行2列表格
- **功能**: 基本信息 + 条形码

### 条码测试模板
- **ID**: `system_barcode_test`
- **尺寸**: 100mm × 50mm
- **布局**: 4行2列表格
- **功能**: 专门测试动态条码生成

## 🔄 数据流程

### 设计器 → 模板库
```typescript
// 1. 从设计器导出
const designData = designStore.exportTemplate()

// 2. 创建模板对象
const template: Template = {
  id: generateId(),
  name: '用户模板',
  category: 'custom',
  components: designData.components,
  canvasConfig: designData.canvasConfig,
  variables: extractVariables(designData.components),
  isSystem: false,
  isActive: true,
  // ...其他字段
}

// 3. 保存到模板库
templateManager.saveTemplate(template)
```

### 模板库 → 打印机
```typescript
// 1. 获取模板
const template = templateManager.getTemplate(templateId)

// 2. 准备打印数据
const printData = {
  materialCode: 'MAT001',
  supplier: '供应商A',
  // ...其他数据
}

// 3. 转换为打印指令
const tscCommands = templateToPrint.generatePrintCommands(template, printData)

// 4. 发送到打印机
bluetoothPrinter.sendCommands(tscCommands)
```

## 💾 存储格式

### LocalStorage 结构
```json
{
  "template_library": [
    {
      "id": "system_receiving_standard",
      "name": "标准收货标签",
      "description": "包含完整收货信息的标准标签模板",
      "category": "receiving",
      "components": [...],
      "canvasConfig": {...},
      "variables": [...],
      "isSystem": true,
      "isActive": true,
      "createdAt": 1703001600000,
      "updatedAt": 1703001600000,
      "usageCount": 0
    }
  ]
}
```

### 导出格式
```json
{
  "templates": [...],
  "exportedAt": 1703001600000
}
```

## 🚀 优势

### 1. 开发效率
- **统一接口**: 所有模板操作都通过 `templateManager`
- **类型安全**: 完整的 TypeScript 类型定义
- **简单易用**: 直观的 API 设计

### 2. 用户体验
- **即时生效**: 保存后立即可用
- **分类管理**: 按业务场景组织模板
- **搜索过滤**: 支持关键词和分类过滤

### 3. 系统性能
- **内存缓存**: 模板数据缓存在内存中
- **按需加载**: 只加载需要的模板数据
- **批量操作**: 支持批量导入导出

### 4. 扩展性
- **后端对接**: 数据结构为 API 对接做好准备
- **功能扩展**: 预留字段支持未来功能
- **版本兼容**: 支持数据格式升级

## 🔮 未来扩展

### 后端对接准备
- **API 接口**: 可直接映射为 REST API
- **数据同步**: 支持本地缓存 + 远程同步
- **权限控制**: 预留用户和权限字段

### 功能增强
- **模板标签**: 支持标签分类和搜索
- **版本管理**: 支持模板版本控制
- **协作功能**: 支持模板分享和协作

现在拥有了一个**简洁、统一、可扩展**的模板数据结构！🎉