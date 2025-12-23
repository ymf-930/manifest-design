/**
 * 模板 API 服务
 * 直接使用 JSON 数据模拟后端，无本地存储
 */

import type { Template, TemplateCategory } from '@/types'
import templatesData from '@/data/templates.json'

// API 响应接口
interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: number
}

// 模板查询参数
interface TemplateQuery {
  category?: TemplateCategory
  keyword?: string
  isActive?: boolean
  isSystem?: boolean
  page?: number
  pageSize?: number
}

// 分页响应
interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

class TemplateApiService {
  /**
   * 获取所有模板（直接从 JSON 文件）
   */
  private getAllTemplates(): Template[] {
    return [...templatesData.templates as Template[]]
  }

  /**
   * 模拟网络延迟
   */
  private async delay(ms: number = 100): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * 创建成功响应
   */
  private createResponse<T>(data: T, message: string = 'success'): ApiResponse<T> {
    return {
      code: 200,
      message,
      data,
      timestamp: Date.now()
    }
  }

  /**
   * 创建错误响应
   */
  private createErrorResponse<T = any>(message: string, code: number = 400): ApiResponse<T> {
    return {
      code,
      message,
      data: null as T,
      timestamp: Date.now()
    }
  }

  /**
   * 获取模板列表（分页）
   */
  async getTemplates(query: TemplateQuery = {}): Promise<ApiResponse<PaginatedResponse<Template>>> {
    await this.delay()

    try {
      let filtered = this.getAllTemplates()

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
      filtered.sort((a, b) => b.updatedAt - a.updatedAt)

      // 分页处理
      const page = query.page || 1
      const pageSize = query.pageSize || 20
      const total = filtered.length
      const totalPages = Math.ceil(total / pageSize)
      const startIndex = (page - 1) * pageSize
      const endIndex = startIndex + pageSize
      const list = filtered.slice(startIndex, endIndex)

      const paginatedData: PaginatedResponse<Template> = {
        list,
        total,
        page,
        pageSize,
        totalPages
      }

      return this.createResponse(paginatedData, '获取模板列表成功')
    } catch (error) {
      console.error('获取模板列表失败:', error)
      return this.createErrorResponse<PaginatedResponse<Template>>('获取模板列表失败')
    }
  }

  /**
   * 获取单个模板详情
   */
  async getTemplate(id: string): Promise<ApiResponse<Template | null>> {
    await this.delay()

    try {
      const templates = this.getAllTemplates()
      const template = templates.find(t => t.id === id)
      
      if (!template) {
        return this.createErrorResponse<Template | null>('模板不存在', 404)
      }

      return this.createResponse(template, '获取模板详情成功')
    } catch (error) {
      console.error('获取模板详情失败:', error)
      return this.createErrorResponse<Template | null>('获取模板详情失败')
    }
  }

  /**
   * 获取模板分类统计
   */
  async getTemplateStats(): Promise<ApiResponse<Record<string, number>>> {
    await this.delay()

    try {
      const templates = this.getAllTemplates()
      const stats: Record<string, number> = {}
      
      templates.forEach(template => {
        if (template.isActive) {
          stats[template.category] = (stats[template.category] || 0) + 1
        }
      })

      return this.createResponse(stats, '获取模板统计成功')
    } catch (error) {
      console.error('获取模板统计失败:', error)
      return this.createErrorResponse<Record<string, number>>('获取模板统计失败')
    }
  }
}

// 导出单例实例
export const templateApi = new TemplateApiService()
export default templateApi