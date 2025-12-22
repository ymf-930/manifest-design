# 统一模板库使用指南

## 🎯 架构优化

**统一模板管理**：
- ✅ **模板库**：唯一的模板存储和管理中心
- ✅ **预设模板**：系统首次启动时自动创建
- ✅ **用户模板**：通过设计器创建和保存
- ✅ **统一界面**：所有模板操作都在一个组件中完成
- ❌ **功能重叠**：消除了多个模板管理入口

## 📚 统一模板管理

### 🎨 设计器中的模板管理
- **模板管理按钮**：整合了所有模板相关功能
- **功能包括**：
  - 浏览和选择模板
  - 加载模板到设计器
  - 保存当前设计为模板
  - 模板库管理（重置、导入、导出）

### 📋 收货管理中的模板选择
- **简化界面**：只显示模板选择和刷新功能
- **专注打印**：针对打印场景优化的模板选择器

### 🔧 功能对比

| 使用场景 | 显示功能 | 说明 |
|----------|----------|------|
| **设计器** | 完整管理功能 | 浏览、选择、保存、管理 |
| **收货管理** | 简化选择功能 | 选择模板用于打印 |

## 📚 模板库管理

### 🏪 模板库特点
- **统一存储**：所有模板都存储在浏览器 LocalStorage
- **自动初始化**：首次启动时自动创建预设模板
- **完全可管理**：支持增删改查、导入导出、重置等操作
- **分类管理**：按用途分类（receiving、shipping、inventory、custom）

### 🔧 预设模板
系统会自动创建以下预设模板：

1. **收货标签模板**
   - 7行4列复杂表格布局
   - 包含动态条码和二维码
   - 完整的收货信息展示

2. **条码测试模板**
   - 4行2列简化布局
   - 专注测试动态条码生成
   - 便于验证条码规则

3. **简单标签模板**
   - 3行2列基础布局
   - 包含基本信息和条形码
   - 适合简单场景使用

### 🛠️ 模板管理功能

#### 基础操作
- **刷新模板**：重新加载模板列表
- **设计模板**：打开标签设计器
- **保存当前设计**：将设计器内容保存为模板

#### 高级管理
- **重置模板库**：清除所有模板并重新创建预设模板
- **导出备份**：将整个模板库导出为 JSON 文件
- **导入备份**：从 JSON 文件恢复模板库

## 🔄 工作流程

```mermaid
graph TD
    A[系统启动] --> B[检查模板库]
    B -->|为空| C[创建预设模板]
    B -->|不为空| D[使用现有模板]
    C --> E[模板库 LocalStorage]
    D --> E
    
    F[用户设计模板] --> G[保存到模板库]
    G --> E
    
    E --> H[模板选择器]
    H --> I[打印使用]
    
    J[管理操作] --> K[重置/导入/导出]
    K --> E
```

## 📝 完整工作流程

### 1. 设计标签模板

#### 步骤1：打开设计器
- 访问：`http://localhost:5173/design`
- 点击"模板管理"按钮浏览现有模板

#### 步骤2：设计标签
- 使用表格组件创建布局
- 添加文本、条形码、二维码等组件
- 在组件内容中使用变量（如 `${materialCode}`）
- 调整标签尺寸和样式

#### 步骤3：保存模板
- 点击工具栏"保存模板"按钮
- 模板会自动保存到模板库

### 2. 使用模板打印

#### 步骤1：打开打印配置
- 在收货需求表格中点击"生成条码"按钮

#### 步骤2：选择模板
- 在"标签模板"下拉框中选择你设计的模板
- 可以看到模板预览和详细信息
- 也可以选择"不使用模板"进行简单打印

#### 步骤3：填写数据并打印
- 填写或确认标签信息
- 连接蓝牙打印机
- 点击"打印"按钮

## 🔧 支持的变量

在模板中可以使用以下变量：

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `${orderNumber}` | 令号 | RO202412200001 |
| `${supplier}` | 供应商 | 上海供应商A |
| `${supplierCode}` | 供应商编号 | SUP001 |
| `${materialCode}` | 物料编号 | MAT001 |
| `${materialDescription}` | 物料描述 | 高强度钢材 |
| `${batchNumber}` | 批次号 | BATCH20241220001 |
| `${quantity}` | 数量 | 100 |
| `${unit}` | 单位 | 个 |
| `${boxNumber}` | 箱号 | 1 |
| `${color}` | 颜色 | 黑色 |
| `${barcodeContent}` | **动态条码内容** | 物料编号+供应商编号+令号+批次号+数量 |
| `${qrcodeContent}` | **动态二维码内容** | 包含所有信息的JSON格式 |

### 🏷️ 特殊变量说明

#### `${barcodeContent}` - 动态条码
按照规则自动组合：**物料编号+供应商编号+令号+批次号+数量**
- 格式：`MAT001-SUP001-RO202412200001-BATCH20241220001-100`
- 空值会被自动过滤
- 使用 `-` 作为分隔符

#### `${qrcodeContent}` - 动态二维码  
包含完整标签信息的JSON格式，便于扫码后解析所有数据：
```json
{
  "materialCode": "MAT001",
  "materialDescription": "高强度钢材",
  "supplier": "上海供应商A", 
  "supplierCode": "SUP001",
  "orderNumber": "RO202412200001",
  "batchNumber": "BATCH20241220001",
  "quantity": "100",
  "unit": "个",
  "boxNumber": "1",
  "color": "黑色"
}
```

## 📚 模板管理

### 查看模板列表
- 在打印配置弹窗中点击"刷新模板"
- 查看所有已保存的模板

### 保存新模板
1. 在设计器中设计标签
2. 点击"保存当前设计"按钮
3. 模板自动保存到"收货"分类

### 删除模板
- 通过浏览器开发者工具清除localStorage
- 或在代码中调用 `templateManager.deleteTemplate(id)`

## 🎨 模板设计技巧

### 1. 使用表格组件
表格组件最适合创建复杂的标签布局：
```json
{
  "type": "table",
  "rows": 7,
  "cols": 4,
  "tableData": [
    [
      {"content": "编码", "type": "text"},
      {"content": "${materialCode}", "type": "text"}
    ]
  ]
}
```

### 2. 添加条形码
在表格单元格中设置条形码：
```json
{
  "content": "${materialCode}",
  "type": "barcode",
  "barcodeFormat": "128",
  "displayValue": true
}
```

### 3. 添加二维码
在表格单元格中设置二维码：
```json
{
  "content": "${materialCode}",
  "type": "qrcode",
  "qrcodeErrorLevel": "M"
}
```

### 4. 单元格合并
使用rowspan和colspan合并单元格：
```json
{
  "content": "内容",
  "type": "text",
  "rowspan": 3,  // 合并3行
  "colspan": 2   // 合并2列
}
```

## 🔄 模板存储

### 存储位置
- **LocalStorage:** `label_templates` - 模板数据
- **LocalStorage:** `template_info` - 模板信息

### 数据结构
```typescript
interface Template {
  id: string
  name: string
  description?: string
  components: Component[]
  canvasConfig: CanvasConfig
  createdAt: number
  updatedAt: number
}

interface TemplateInfo {
  id: string
  name: string
  description?: string
  thumbnail?: string
  category: 'receiving' | 'shipping' | 'inventory' | 'custom'
  createdAt: number
  updatedAt: number
}
```

### 备份和恢复
```typescript
// 导出备份
const backup = templateManager.exportTemplateLibrary()

// 导入备份
templateManager.importTemplateLibrary(backup)

// 重置模板库
templateManager.resetTemplateLibrary()
```

## 💡 高级功能

### 1. 从设计引擎获取当前模板
```typescript
import { templateManager } from '@/utils/templateManager'

const currentTemplate = templateManager.getCurrentTemplateFromDesign()
```

### 2. 程序化保存模板
```typescript
templateManager.saveTemplate(template, 'receiving')
```

### 3. 获取模板列表
```typescript
const templates = templateManager.getTemplateInfos('receiving')
```

### 4. 导入预设模板
```typescript
templateManager.importPresetTemplate(templateData, 'receiving')
```

## 🚀 优势

1. **统一管理：** 所有模板都在一个地方管理，不再维护两套系统
2. **完全动态：** 无需手动编辑JSON文件或修改源码
3. **可视化设计：** 使用设计器直观设计标签
4. **即时预览：** 选择模板时可以看到预览
5. **灵活扩展：** 轻松添加新字段和变量
6. **模板复用：** 一次设计，多次使用
7. **分类管理：** 按用途分类管理模板
8. **备份恢复：** 支持导出导入，防止数据丢失
9. **重置功能：** 可以随时恢复到初始状态

## 📖 示例场景

### 场景1：首次使用系统
1. 系统自动创建预设模板
2. 在收货管理中选择"收货标签模板"
3. 填写收货数据并打印

### 场景2：设计新的收货标签
1. 打开设计器
2. 创建100mm×50mm的画布
3. 添加表格组件（7行4列）
4. 在单元格中填入标签和变量
5. 添加条形码和二维码
6. 保存模板为"收货标签v2"

### 场景3：备份和恢复模板
1. 在模板选择器中点击"管理" → "导出备份"
2. 保存备份文件到安全位置
3. 需要时通过"导入备份"恢复模板

### 场景4：重置模板库
1. 在模板选择器中点击"管理" → "重置模板库"
2. 确认操作后清除所有模板
3. 系统自动重新创建预设模板

## ⚠️ 注意事项

1. **备份重要模板：** 定期导出模板库备份，防止浏览器数据丢失
2. **变量命名：** 确保模板中的变量名与数据字段匹配
3. **尺寸适配：** 根据实际标签纸调整画布尺寸
4. **测试打印：** 新模板设计完成后先测试打印确认效果
5. **团队协作：** 可以通过导出导入功能在团队间共享模板

现在你拥有了一个完全统一的模板管理系统，所有模板都在模板库中统一管理，无需维护两套系统！