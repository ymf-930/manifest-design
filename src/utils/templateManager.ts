/**
 * 模板管理服务
 * 简洁的前端模板管理，支持本地存储
 */

import type { Template, TemplateCategory } from '@/types'

// 模板查询参数
interface TemplateQuery {
  category?: TemplateCategory
  keyword?: string
  isActive?: boolean
  isSystem?: boolean
}

class TemplateManagerService {
  private readonly STORAGE_KEY = 'template_library'
  private templates: Template[] = []

  /**
   * 初始化模板管理器
   */
  async initialize(): Promise<void> {
    console.log('初始化模板管理器...')
    
    // 从本地存储加载模板
    this.loadFromStorage()
    
    // 强制更新系统模板（确保获取最新配置）
    this.updateSystemTemplates()
    
    console.log('模板管理器初始化完成，共', this.templates.length, '个模板')
  }

  /**
   * 更新系统模板
   */
  private updateSystemTemplates(): void {
    // 删除现有的系统模板
    this.templates = this.templates.filter(t => !t.isSystem)
    
    // 重新创建系统模板
    this.createSystemTemplates()
    
    // 保存到本地存储
    this.saveToStorage()
    
    console.log('系统模板已更新')
  }

  /**
   * 获取模板列表
   */
  getTemplates(query: TemplateQuery = {}): Template[] {
    let filtered = [...this.templates]

    // 按分类过滤
    if (query.category) {
      filtered = filtered.filter(t => t.category === query.category)
    }

    // 按关键词过滤
    if (query.keyword) {
      const keyword = query.keyword.toLowerCase()
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(keyword) ||
        (t.description && t.description.toLowerCase().includes(keyword))
      )
    }

    // 按状态过滤
    if (query.isActive !== undefined) {
      filtered = filtered.filter(t => t.isActive === query.isActive)
    }

    if (query.isSystem !== undefined) {
      filtered = filtered.filter(t => t.isSystem === query.isSystem)
    }

    // 按更新时间排序
    return filtered.sort((a, b) => b.updatedAt - a.updatedAt)
  }

  /**
   * 获取单个模板
   */
  getTemplate(id: string): Template | null {
    return this.templates.find(t => t.id === id) || null
  }

  /**
   * 保存模板
   */
  saveTemplate(template: Template): void {
    const existingIndex = this.templates.findIndex(t => t.id === template.id)
    
    // 更新时间戳
    template.updatedAt = Date.now()
    
    if (existingIndex >= 0) {
      // 更新现有模板
      this.templates[existingIndex] = template
    } else {
      // 添加新模板
      template.createdAt = Date.now()
      template.usageCount = 0
      this.templates.push(template)
    }
    
    this.saveToStorage()
  }

  /**
   * 删除模板
   */
  deleteTemplate(id: string): void {
    const index = this.templates.findIndex(t => t.id === id)
    if (index >= 0) {
      const template = this.templates[index]
      this.templates.splice(index, 1)
      this.saveToStorage()
      console.log('模板删除成功:', template.name)
    }
  }

  /**
   * 复制模板
   */
  duplicateTemplate(id: string, newName?: string): Template | null {
    const originalTemplate = this.getTemplate(id)
    if (!originalTemplate) {
      return null
    }

    const newTemplate: Template = {
      ...JSON.parse(JSON.stringify(originalTemplate)),
      id: `template_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
      name: newName || `${originalTemplate.name} - 副本`,
      isSystem: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(newTemplate)
    return newTemplate
  }

  /**
   * 记录模板使用
   */
  recordUsage(id: string): void {
    const template = this.getTemplate(id)
    if (template) {
      template.usageCount++
      template.lastUsedAt = Date.now()
      this.saveTemplate(template)
    }
  }

  /**
   * 生成模板缩略图
   */
  generateThumbnail(template: Template): string {
    try {
      const svgContent = `
        <svg width="200" height="120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <style>
              .title { font-family: Arial, sans-serif; font-size: 12px; fill: #666; }
              .subtitle { font-family: Arial, sans-serif; font-size: 10px; fill: #999; }
            </style>
          </defs>
          <rect width="200" height="120" fill="#f8f9fa" stroke="#dee2e6" stroke-width="1"/>
          <rect x="10" y="10" width="180" height="80" fill="white" stroke="#e9ecef" stroke-width="1" rx="4"/>
          <text x="100" y="35" text-anchor="middle" class="title">
            ${this.escapeXml(template.name.substring(0, 15))}
          </text>
          <text x="100" y="55" text-anchor="middle" class="subtitle">
            ${template.components.length} 个组件
          </text>
          <text x="100" y="70" text-anchor="middle" class="subtitle">
            ${template.canvasConfig.width}×${template.canvasConfig.height}mm
          </text>
          <circle cx="20" cy="100" r="3" fill="${template.isSystem ? '#1890ff' : '#52c41a'}"/>
          <text x="30" y="105" class="subtitle">${template.isSystem ? '系统' : '用户'}</text>
        </svg>
      `.trim()
      
      return `data:image/svg+xml,${encodeURIComponent(svgContent)}`
    } catch (error) {
      console.error('生成缩略图失败:', error)
      return `data:image/svg+xml,${encodeURIComponent('<svg width="200" height="120" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="120" fill="#f8f9fa"/><text x="100" y="60" text-anchor="middle" font-family="Arial" font-size="12" fill="#666">预览失败</text></svg>')}`
    }
  }

  /**
   * 重置模板库
   */
  resetTemplateLibrary(): void {
    this.templates = []
    localStorage.removeItem(this.STORAGE_KEY) // 清除本地存储
    this.createSystemTemplates()
    this.saveToStorage()
    console.log('模板库已重置')
  }

  /**
   * 导出模板库
   */
  exportTemplateLibrary(): { templates: Template[], exportedAt: number } {
    return {
      templates: this.templates,
      exportedAt: Date.now()
    }
  }

  /**
   * 导入模板库
   */
  importTemplateLibrary(data: { templates: Template[] }): void {
    for (const template of data.templates) {
      // 确保模板ID唯一
      const existingTemplate = this.getTemplate(template.id)
      if (existingTemplate) {
        template.id = `${template.id}_imported_${Date.now()}`
        template.name = `${template.name} (导入)`
      }
      
      this.saveTemplate(template)
    }
    console.log('模板库导入成功，导入', data.templates.length, '个模板')
  }

  // ========== 私有方法 ==========

  /**
   * 从本地存储加载模板
   */
  private loadFromStorage(): void {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY)
      if (data) {
        this.templates = JSON.parse(data)
      }
    } catch (error) {
      console.error('从本地存储加载模板失败:', error)
      this.templates = []
    }
  }

  /**
   * 保存模板到本地存储
   */
  private saveToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.templates))
    } catch (error) {
      console.error('保存模板到本地存储失败:', error)
    }
  }

  /**
   * XML转义
   */
  private escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  /**
   * 创建系统预设模板
   */
  private async createSystemTemplates(): Promise<void> {
    console.log('创建系统预设模板...')
    
    // 收货管理标签模板
    this.createReceivingTemplates()
    
    // 工业制造标签模板
    this.createIndustrialTemplates()
    
    // 物流运输标签模板
    this.createLogisticsTemplates()
    
    // 零售商贸标签模板
    this.createRetailTemplates()
    
    // 医疗健康标签模板
    this.createHealthcareTemplates()
    
    // 食品饮料标签模板
    this.createFoodTemplates()
    
    // 电子科技标签模板
    this.createElectronicsTemplates()
    
    console.log('系统预设模板创建完成')
  }

  /**
   * 创建收货管理标签模板
   */
  private createReceivingTemplates(): void {
    // 通用收货标签 - 使用110×70mm标准尺寸
    const receivingTemplate: Template = {
      id: 'system_receiving_general',
      name: '通用收货标签',
      description: '适用于各种收货场景的通用标签，包含完整的收货信息和动态条码，适配110mm×70mm标签纸',
      category: 'receiving',
      components: [
        {
          id: 'receiving_table',
          type: 'table',
          name: '收货信息表格',
          x: 3,
          y: 3,
          width: 104, // 110-6=104mm 可用宽度
          height: 64, // 70-6=64mm 可用高度
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 6,
          cols: 4,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 8, // 调整字体大小 8/8=1倍
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 2,
          tableData: [
            [
              { content: '物料编码', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${materialCode}', type: 'text', fontSize: 8, textAlign: 'center', colspan: 2 },
              { content: '${qrcodeContent}', type: 'qrcode', qrcodeErrorLevel: 'M', rowspan: 3 }
            ],
            [
              { content: '供应商', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${supplier}', type: 'text', fontSize: 8, textAlign: 'center', colspan: 2 }
            ],
            [
              { content: '令号', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${orderNumber}', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '批次号', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${batchNumber}', type: 'text', fontSize: 8, textAlign: 'center' }
            ],
            [
              { content: '数量', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${quantity}', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '单位', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${unit}', type: 'text', fontSize: 8, textAlign: 'center' }
            ],
            [
              { content: '物料描述', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${materialDescription}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 3 }
            ],
            [
              { content: '条形码', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${barcodeContent}', type: 'barcode', barcodeFormat: 'CODE128', displayValue: true, colspan: 3 }
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 110,  // 110mm标签纸宽度
        height: 70,  // 70mm标签纸高度
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'materialCode', name: '物料编码', type: 'text', required: true },
        { key: 'supplier', name: '供应商', type: 'text', required: true },
        { key: 'supplierCode', name: '供应商代码', type: 'text', required: false },
        { key: 'orderNumber', name: '令号', type: 'text', required: true },
        { key: 'batchNumber', name: '批次号', type: 'text', required: false },
        { key: 'quantity', name: '数量', type: 'number', required: true },
        { key: 'unit', name: '单位', type: 'text', required: false, defaultValue: '个' },
        { key: 'materialDescription', name: '物料描述', type: 'text', required: false },
        { key: 'boxNumber', name: '箱号', type: 'text', required: false },
        { key: 'color', name: '颜色', type: 'text', required: false },
        { key: 'labelCount', name: '标签个数', type: 'number', required: false, defaultValue: '1' },
        { key: 'barcodeContent', name: '动态条码', type: 'barcode', required: false },
        { key: 'qrcodeContent', name: '动态二维码', type: 'qrcode', required: false }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(receivingTemplate)

    // 小尺寸完整收货标签模板 - 75mm×50mm，参考图1布局
    const compactReceivingTemplate: Template = {
      id: 'system_receiving_compact',
      name: '小尺寸完整收货标签',
      description: '参考图1布局的紧凑版本，包含完整收货信息，适配75mm×50mm标签纸，无条形码',
      category: 'receiving',
      components: [
        {
          id: 'compact_receiving_table',
          type: 'table',
          name: '紧凑收货信息表格',
          // 保持表格在画布中的标准边距，便于设计器显示
          x: 2,  // 左边距 2mm
          y: 2,  // 上边距 2mm  
          width: 71, // 75-4=71mm 可用宽度（左右各2mm边距）
          height: 46, // 50-4=46mm 可用高度（上下各2mm边距）
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 6, // 保持6行
          cols: 4,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 6, // 小尺寸模板的基础字体
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 1, // 小内边距
          // 自定义列宽配置（百分比）- 第一列和第三列保持一致
          columnWidths: [20, 35, 20, 25], // 标签列、主内容列、次标签列（与标签列一致）、二维码列
          // 自定义行高配置（单位：mm），适配46mm总高度
          rowHeights: [7.67, 7.67, 7.67, 7.67, 7.67, 7.65], // 46mm ÷ 6行 ≈ 7.67mm，最后一行稍微调整
          tableData: [
            // 第一行：物料编码标签 + 物料编码值（跨2列） + 二维码（跨2行）
            [
              { content: '物料编码', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${materialCode}', type: 'text', fontSize: 6, textAlign: 'center', colspan: 2 },
              // 再略微放大二维码尺寸，让其在两行高度内更居中饱满
              { content: '${qrcodeContent}', type: 'qrcode', qrcodeErrorLevel: 'M', qrcodeSize: 50, rowspan: 2 }
            ],
            // 第二行：供应商标签 + 供应商值（跨2列） + 二维码继续（被rowspan占用）
            [
              { content: '供应商', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${supplier}', type: 'text', fontSize: 6, textAlign: 'center', colspan: 2 }
            ],
            // 第三行：令号（跨4列）
            [
              { content: '令号', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${orderNumber}', type: 'text', fontSize: 6, textAlign: 'center', colspan: 3 },
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }, // 被colspan占用
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }  // 被colspan占用
            ],
            // 第四行：批次号（跨4列）
            [
              { content: '批次号', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${batchNumber}', type: 'text', fontSize: 6, textAlign: 'center', colspan: 3 },
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }, // 被colspan占用
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }  // 被colspan占用
            ],
            // 第五行：数量和单位
            [
              { content: '数量', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${quantity}', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '单位', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${unit}', type: 'text', fontSize: 6, textAlign: 'center' }
            ],
            // 第六行：物料描述（跨4列）
            [
              { content: '物料描述', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${materialDescription}', type: 'text', fontSize: 6, textAlign: 'center', colspan: 3 },
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }, // 被colspan占用
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }  // 被colspan占用
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 75,  // 75mm标签纸宽度
        height: 50,  // 50mm标签纸高度
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'materialCode', name: '物料编码', type: 'text', required: true, description: '物料的唯一编码' },
        { key: 'supplier', name: '供应商', type: 'text', required: true, description: '供应商名称' },
        { key: 'supplierCode', name: '供应商代码', type: 'text', required: false, description: '供应商编码' },
        { key: 'orderNumber', name: '令号', type: 'text', required: true, description: '订单号或令号' },
        { key: 'batchNumber', name: '批次号', type: 'text', required: false, description: '生产批次号' },
        { key: 'quantity', name: '数量', type: 'number', required: true, description: '物料数量' },
        { key: 'unit', name: '单位', type: 'text', required: false, defaultValue: '个', description: '计量单位' },
        { key: 'materialDescription', name: '物料描述', type: 'text', required: false, description: '物料的详细描述' },
        { key: 'boxNumber', name: '箱号', type: 'text', required: false, description: '包装箱编号' },
        { key: 'color', name: '颜色', type: 'text', required: false, description: '物料颜色或变量标识' },
        { key: 'labelCount', name: '标签个数', type: 'number', required: false, defaultValue: '1', description: '打印标签数量' },
        { key: 'barcodeContent', name: '动态条码', type: 'barcode', required: false, description: '条形码内容，通常是物料编码组合' },
        { key: 'qrcodeContent', name: '动态二维码', type: 'qrcode', required: false, description: '二维码内容，包含完整物料信息' }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(compactReceivingTemplate)

    // 单元格合并演示模板 - 75mm×50mm，模拟图中的合并效果
    const cellMergeDemo: Template = {
      id: 'system_receiving_merge_demo',
      name: '单元格合并演示模板',
      description: '简单的单元格合并测试模板，75mm×50mm，仅文本内容',
      category: 'receiving',
      components: [
        {
          id: 'merge_demo_table',
          type: 'table',
          name: '合并演示表格',
          x: 2,  // 2mm边距
          y: 2,  // 2mm边距
          width: 71, // 75-4=71mm 可用宽度
          height: 46, // 50-4=46mm 可用高度
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 5, // 5行
          cols: 4, // 4列
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 8,
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 1,
          // 列宽配置（百分比）
          columnWidths: [25, 25, 25, 25], // 4列均分
          tableData: [
            // 第1行：标题跨4列
            [
              { content: '单元格合并测试标签', type: 'text', fontSize: 10, textAlign: 'center', colspan: 4 },
              { content: '', type: 'text', fontSize: 8, textAlign: 'center' }, // 被colspan占用
              { content: '', type: 'text', fontSize: 8, textAlign: 'center' }, // 被colspan占用
              { content: '', type: 'text', fontSize: 8, textAlign: 'center' }  // 被colspan占用
            ],
            // 第2行：物料编码 + 物料编码值（跨2列） + 状态（跨1行）
            [
              { content: '物料编码', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: 'MT00123456789', type: 'text', fontSize: 8, textAlign: 'center', colspan: 2 },
              { content: '状态', type: 'text', fontSize: 8, textAlign: 'center', rowspan: 2 }
            ],
            // 第3行：供应商 + 供应商值（跨2列） + 状态继续
            [
              { content: '供应商', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '优质供应商有限公司', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 }
            ],
            // 第4行：令号 + 令号值 + 批次号 + 批次号值
            [
              { content: '令号', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: 'PO20241219001', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '批次号', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: 'B20241219001', type: 'text', fontSize: 7, textAlign: 'center' }
            ],
            // 第5行：备注标签 + 备注内容（跨3列）
            [
              { content: '备注', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '这是一个单元格合并测试标签，用于验证打印效果', type: 'text', fontSize: 6, textAlign: 'center', colspan: 3 },
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }, // 被colspan占用
              { content: '', type: 'text', fontSize: 6, textAlign: 'center' }  // 被colspan占用
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 75,  // 75mm标签纸宽度
        height: 50,  // 50mm标签纸高度
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'materialCode', name: '物料编码', type: 'text', required: true, description: '物料的唯一编码' },
        { key: 'supplier', name: '供应商', type: 'text', required: true, description: '供应商名称' },
        { key: 'orderNumber', name: '令号', type: 'text', required: true, description: '订单号或令号' },
        { key: 'batchNumber', name: '批次号', type: 'text', required: false, description: '生产批次号' },
        { key: 'quantity', name: '数量', type: 'number', required: false, description: '物料数量' },
        { key: 'unit', name: '单位', type: 'text', required: false, defaultValue: '个', description: '计量单位' },
        { key: 'materialDescription', name: '物料描述', type: 'text', required: false, description: '物料的详细描述' }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(cellMergeDemo)
  }

  /**
   * 创建工业制造标签模板
   */
  private createIndustrialTemplates(): void {
    // 工业制造收货标签 - 使用100×70mm标准尺寸
    const industrialReceivingTemplate: Template = {
      id: 'system_industrial_receiving',
      name: '工业收货标签',
      description: '适用于工业制造企业的收货标签，包含完整的物料信息和动态条码',
      category: 'industrial',
      components: [
        {
          id: 'main_table',
          type: 'table',
          name: '主信息表格',
          x: 2,
          y: 2,
          width: 96,
          height: 66,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 6,
          cols: 4,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 7, // 调整字体大小 7/8≈1倍
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 1,
          tableData: [
            [
              { content: '物料编码', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${materialCode}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 },
              { content: '${qrcodeContent}', type: 'qrcode', qrcodeErrorLevel: 'M', rowspan: 3 }
            ],
            [
              { content: '物料描述', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${materialDescription}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 }
            ],
            [
              { content: '条形码', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${barcodeContent}', type: 'barcode', barcodeFormat: 'CODE128', displayValue: true, colspan: 2 }
            ],
            [
              { content: '供应商', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${supplierCode}', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${supplier}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 }
            ],
            [
              { content: '数量', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${quantity}', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '单位', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${unit}', type: 'text', fontSize: 7, textAlign: 'center' }
            ],
            [
              { content: '检验状态', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${inspectionStatus}', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '入库日期', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${receiveDate}', type: 'text', fontSize: 7, textAlign: 'center' }
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 100,
        height: 70,
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'materialCode', name: '物料编码', type: 'text', required: true },
        { key: 'materialDescription', name: '物料描述', type: 'text', required: true },
        { key: 'supplier', name: '供应商', type: 'text', required: true },
        { key: 'supplierCode', name: '供应商编码', type: 'text', required: false },
        { key: 'orderNumber', name: '令号', type: 'text', required: true },
        { key: 'batchNumber', name: '批次号', type: 'text', required: false },
        { key: 'quantity', name: '数量', type: 'number', required: true },
        { key: 'unit', name: '单位', type: 'text', required: false, defaultValue: '个' },
        { key: 'inspectionStatus', name: '检验状态', type: 'text', required: false, defaultValue: '待检' },
        { key: 'receiveDate', name: '入库日期', type: 'date', required: false },
        { key: 'barcodeContent', name: '动态条码', type: 'barcode', required: false },
        { key: 'qrcodeContent', name: '动态二维码', type: 'qrcode', required: false }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(industrialReceivingTemplate)
  }

  /**
   * 创建物流运输标签模板
   */
  private createLogisticsTemplates(): void {
    // 物流发货标签 - 使用100×80mm标准尺寸
    const logisticsShippingTemplate: Template = {
      id: 'system_logistics_shipping',
      name: '物流发货标签',
      description: '适用于物流运输的发货标签，包含完整的发货信息和追踪码',
      category: 'logistics',
      components: [
        {
          id: 'shipping_table',
          type: 'table',
          name: '发货信息表格',
          x: 2,
          y: 2,
          width: 96,
          height: 76,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 6,
          cols: 4,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 8,
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 2,
          tableData: [
            [
              { content: '运单号', type: 'text', fontSize: 8, textAlign: 'center', colspan: 4 }
            ],
            [
              { content: '${trackingNumber}', type: 'text', fontSize: 10, textAlign: 'center', colspan: 4 }
            ],
            [
              { content: '发件人', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${senderName}', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '收件人', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${receiverName}', type: 'text', fontSize: 8, textAlign: 'center' }
            ],
            [
              { content: '发件地址', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${senderAddress}', type: 'text', fontSize: 8, textAlign: 'center', colspan: 3 }
            ],
            [
              { content: '收件地址', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${receiverAddress}', type: 'text', fontSize: 8, textAlign: 'center', colspan: 3 }
            ],
            [
              { content: '追踪码', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${trackingNumber}', type: 'barcode', barcodeFormat: 'CODE128', displayValue: true, colspan: 3 }
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 100,
        height: 80,
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'trackingNumber', name: '运单号', type: 'text', required: true },
        { key: 'senderName', name: '发件人', type: 'text', required: true },
        { key: 'senderAddress', name: '发件地址', type: 'text', required: true },
        { key: 'receiverName', name: '收件人', type: 'text', required: true },
        { key: 'receiverAddress', name: '收件地址', type: 'text', required: true }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(logisticsShippingTemplate)
  }

  /**
   * 创建零售商贸标签模板
   */
  private createRetailTemplates(): void {
    // 商品价格标签 - 使用70×50mm标准尺寸
    const retailPriceTemplate: Template = {
      id: 'system_retail_price',
      name: '商品价格标签',
      description: '适用于零售商贸的商品价格标签，包含商品信息和价格',
      category: 'retail',
      components: [
        {
          id: 'price_table',
          type: 'table',
          name: '价格信息表格',
          x: 2,
          y: 2,
          width: 66,
          height: 46,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 5,
          cols: 4,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 8,
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 2,
          tableData: [
            [
              { content: '商品名称', type: 'text', fontSize: 8, textAlign: 'center', colspan: 4 }
            ],
            [
              { content: '${productName}', type: 'text', fontSize: 9, textAlign: 'center', colspan: 4 }
            ],
            [
              { content: '商品编码', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${productCode}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 },
              { content: '${productCode}', type: 'qrcode', qrcodeErrorLevel: 'M', rowspan: 2 }
            ],
            [
              { content: '规格', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${specification}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 }
            ],
            [
              { content: '价格', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '￥${price}', type: 'text', fontSize: 12, textAlign: 'center', colspan: 3 }
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 70,
        height: 50,
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'productName', name: '商品名称', type: 'text', required: true },
        { key: 'productCode', name: '商品编码', type: 'text', required: true },
        { key: 'specification', name: '规格', type: 'text', required: false },
        { key: 'price', name: '价格', type: 'number', required: true }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(retailPriceTemplate)
  }

  /**
   * 创建医疗健康标签模板
   */
  private createHealthcareTemplates(): void {
    // 医疗样本标签 - 使用60×40mm标准尺寸
    const healthcareSampleTemplate: Template = {
      id: 'system_healthcare_sample',
      name: '医疗样本标签',
      description: '适用于医疗健康的样本标签，包含患者信息和样本编号',
      category: 'healthcare',
      components: [
        {
          id: 'sample_table',
          type: 'table',
          name: '样本信息表格',
          x: 2,
          y: 2,
          width: 56,
          height: 36,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 4,
          cols: 3,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 7,
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 1,
          tableData: [
            [
              { content: '样本编号', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${sampleId}', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${sampleId}', type: 'qrcode', qrcodeErrorLevel: 'M', rowspan: 2 }
            ],
            [
              { content: '患者姓名', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${patientName}', type: 'text', fontSize: 7, textAlign: 'center' }
            ],
            [
              { content: '检查项目', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${testType}', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '采样日期', type: 'text', fontSize: 7, textAlign: 'center' }
            ],
            [
              { content: '条形码', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${sampleId}', type: 'barcode', barcodeFormat: 'CODE128', displayValue: false, colspan: 2 }
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 60,
        height: 40,
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'sampleId', name: '样本编号', type: 'text', required: true },
        { key: 'patientName', name: '患者姓名', type: 'text', required: true },
        { key: 'testType', name: '检查项目', type: 'text', required: true },
        { key: 'sampleDate', name: '采样日期', type: 'date', required: true }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(healthcareSampleTemplate)
  }

  /**
   * 创建食品饮料标签模板
   */
  private createFoodTemplates(): void {
    // 食品标签 - 使用90×60mm标准尺寸
    const foodLabelTemplate: Template = {
      id: 'system_food_label',
      name: '食品标签',
      description: '适用于食品饮料的产品标签，包含生产信息和保质期',
      category: 'food',
      components: [
        {
          id: 'food_table',
          type: 'table',
          name: '食品信息表格',
          x: 2,
          y: 2,
          width: 86,
          height: 56,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 5,
          cols: 4,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 8,
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 2,
          tableData: [
            [
              { content: '产品名称', type: 'text', fontSize: 9, textAlign: 'center', colspan: 4 }
            ],
            [
              { content: '${productName}', type: 'text', fontSize: 10, textAlign: 'center', colspan: 4 }
            ],
            [
              { content: '生产日期', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${productionDate}', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '保质期', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${expiryDate}', type: 'text', fontSize: 8, textAlign: 'center' }
            ],
            [
              { content: '批次号', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${batchNumber}', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '净含量', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${weight}', type: 'text', fontSize: 8, textAlign: 'center' }
            ],
            [
              { content: '条形码', type: 'text', fontSize: 8, textAlign: 'center' },
              { content: '${productCode}', type: 'barcode', barcodeFormat: 'CODE128', displayValue: true, colspan: 3 }
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 90,
        height: 60,
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'productName', name: '产品名称', type: 'text', required: true },
        { key: 'productCode', name: '产品编码', type: 'text', required: true },
        { key: 'productionDate', name: '生产日期', type: 'date', required: true },
        { key: 'expiryDate', name: '保质期', type: 'date', required: true },
        { key: 'batchNumber', name: '批次号', type: 'text', required: true },
        { key: 'weight', name: '净含量', type: 'text', required: false },
        { key: 'manufacturer', name: '生产商', type: 'text', required: true }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(foodLabelTemplate)
  }

  /**
   * 创建电子科技标签模板
   */
  private createElectronicsTemplates(): void {
    // 电子产品标签 - 使用80×50mm标准尺寸，优化条形码高度
    const electronicsTemplate: Template = {
      id: 'system_electronics_product',
      name: '电子产品标签',
      description: '适用于电子科技产品的标签，包含产品信息和序列号',
      category: 'electronics',
      components: [
        {
          id: 'electronics_table',
          type: 'table',
          name: '电子产品信息表格',
          x: 2,
          y: 2,
          width: 76,
          height: 46,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          zIndex: 1,
          rows: 5,
          cols: 4,
          borderWidth: 1,
          borderColor: '#000000',
          fontSize: 7,
          fontFamily: 'Microsoft YaHei, Arial',
          textColor: '#000000',
          cellPadding: 1,
          tableData: [
            [
              { content: '产品型号', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${modelNumber}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 },
              { content: '${serialNumber}', type: 'qrcode', qrcodeErrorLevel: 'M', rowspan: 3 }
            ],
            [
              { content: '序列号', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${serialNumber}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 }
            ],
            [
              { content: '制造商', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${manufacturer}', type: 'text', fontSize: 7, textAlign: 'center', colspan: 2 }
            ],
            [
              { content: '功率', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${power}', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '电压', type: 'text', fontSize: 7, textAlign: 'center' },
              { content: '${voltage}', type: 'text', fontSize: 7, textAlign: 'center' }
            ],
            [
              { content: '条形码', type: 'text', fontSize: 6, textAlign: 'center' },
              { content: '${serialNumber}', type: 'barcode', barcodeFormat: 'CODE128', displayValue: true, colspan: 3 }
            ]
          ]
        }
      ],
      canvasConfig: {
        width: 80,
        height: 50,
        unit: 'mm',
        zoom: 1,
        showGrid: true,
        showRuler: true,
        showGuides: true
      },
      variables: [
        { key: 'modelNumber', name: '产品型号', type: 'text', required: true },
        { key: 'serialNumber', name: '序列号', type: 'text', required: true },
        { key: 'manufacturer', name: '制造商', type: 'text', required: true },
        { key: 'manufactureDate', name: '生产日期', type: 'date', required: true },
        { key: 'warrantyPeriod', name: '保修期', type: 'text', required: false },
        { key: 'power', name: '功率', type: 'text', required: false },
        { key: 'voltage', name: '电压', type: 'text', required: false }
      ],
      isSystem: true,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    this.saveTemplate(electronicsTemplate)
  }
}

// 导出单例实例
export const templateManager = new TemplateManagerService()

// 初始化模板管理器
templateManager.initialize()

export default templateManager