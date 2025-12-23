/**
 * 模板管理服务
 * 直接使用 JSON 数据模拟后端，只读取不存储
 */

import type { Template, TemplateCategory } from '@/types'
import { templateApi } from '@/services/templateApi'

// 模板查询参数
interface TemplateQuery {
  category?: TemplateCategory
  keyword?: string
  isActive?: boolean
  isSystem?: boolean
  page?: number
  pageSize?: number
}

class TemplateManagerService {
  /**
   * 获取模板列表
   */
  async getTemplates(query: TemplateQuery = {}): Promise<Template[]> {
    try {
      const response = await templateApi.getTemplates(query)
      
      if (response.code === 200) {
        return response.data.list
      } else {
        console.error('获取模板列表失败:', response.message)
        return []
      }
    } catch (error) {
      console.error('获取模板列表异常:', error)
      return []
    }
  }

  /**
   * 获取单个模板
   */
  async getTemplate(id: string): Promise<Template | null> {
    try {
      const response = await templateApi.getTemplate(id)
      
      if (response.code === 200) {
        return response.data
      } else {
        console.error('获取模板失败:', response.message)
        return null
      }
    } catch (error) {
      console.error('获取模板异常:', error)
      return null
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
   * 获取模板统计信息
   */
  async getTemplateStats(): Promise<Record<string, number>> {
    try {
      const response = await templateApi.getTemplateStats()
      
      if (response.code === 200) {
        return response.data
      } else {
        console.error('获取模板统计失败:', response.message)
        return {}
      }
    } catch (error) {
      console.error('获取模板统计异常:', error)
      return {}
    }
  }

  // ========== 私有方法 ==========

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
}

// 导出单例实例
export const templateManager = new TemplateManagerService()
export default templateManager