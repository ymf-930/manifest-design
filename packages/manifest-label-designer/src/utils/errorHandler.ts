/**
 * 错误处理工具
 */

export interface AppError {
  code: string
  message: string
  details?: any
}

export class ComponentError extends Error {
  code: string
  details?: any

  constructor(code: string, message: string, details?: any) {
    super(message)
    this.name = 'ComponentError'
    this.code = code
    this.details = details
  }
}

/**
 * 错误代码常量
 */
export const ERROR_CODES = {
  // 组件相关错误
  COMPONENT_NOT_FOUND: 'COMPONENT_NOT_FOUND',
  COMPONENT_RENDER_FAILED: 'COMPONENT_RENDER_FAILED',
  COMPONENT_INVALID_TYPE: 'COMPONENT_INVALID_TYPE',
  
  // 画布相关错误
  CANVAS_SIZE_INVALID: 'CANVAS_SIZE_INVALID',
  CANVAS_EXPORT_FAILED: 'CANVAS_EXPORT_FAILED',
  
  // 模板相关错误
  TEMPLATE_LOAD_FAILED: 'TEMPLATE_LOAD_FAILED',
  TEMPLATE_SAVE_FAILED: 'TEMPLATE_SAVE_FAILED',
  TEMPLATE_INVALID_FORMAT: 'TEMPLATE_INVALID_FORMAT',
  
  // 文件相关错误
  FILE_READ_FAILED: 'FILE_READ_FAILED',
  FILE_WRITE_FAILED: 'FILE_WRITE_FAILED',
  FILE_INVALID_FORMAT: 'FILE_INVALID_FORMAT'
} as const

/**
 * 错误消息映射
 */
export const ERROR_MESSAGES = {
  [ERROR_CODES.COMPONENT_NOT_FOUND]: '组件未找到',
  [ERROR_CODES.COMPONENT_RENDER_FAILED]: '组件渲染失败',
  [ERROR_CODES.COMPONENT_INVALID_TYPE]: '无效的组件类型',
  [ERROR_CODES.CANVAS_SIZE_INVALID]: '画布尺寸无效',
  [ERROR_CODES.CANVAS_EXPORT_FAILED]: '画布导出失败',
  [ERROR_CODES.TEMPLATE_LOAD_FAILED]: '模板加载失败',
  [ERROR_CODES.TEMPLATE_SAVE_FAILED]: '模板保存失败',
  [ERROR_CODES.TEMPLATE_INVALID_FORMAT]: '模板格式无效',
  [ERROR_CODES.FILE_READ_FAILED]: '文件读取失败',
  [ERROR_CODES.FILE_WRITE_FAILED]: '文件写入失败',
  [ERROR_CODES.FILE_INVALID_FORMAT]: '文件格式无效'
} as const

/**
 * 创建应用错误
 */
export const createError = (code: keyof typeof ERROR_CODES, details?: any): ComponentError => {
  const message = ERROR_MESSAGES[code] || '未知错误'
  return new ComponentError(code, message, details)
}

/**
 * 错误处理器
 */
export const handleError = (error: Error | ComponentError, context?: string) => {
  console.error(`[${context || 'App'}] Error:`, error)
  
  // 这里可以添加错误上报逻辑
  // reportError(error, context)
  
  // 返回用户友好的错误信息
  if (error instanceof ComponentError) {
    return {
      code: error.code,
      message: error.message,
      details: error.details
    }
  }
  
  return {
    code: 'UNKNOWN_ERROR',
    message: '发生未知错误，请稍后重试',
    details: error.message
  }
}

/**
 * 异步错误包装器
 */
export const withErrorHandling = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  context?: string
): T => {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args)
    } catch (error) {
      throw handleError(error as Error, context)
    }
  }) as T
}