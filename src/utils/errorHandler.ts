/**
 * 错误处理工具
 */

import { message } from 'ant-design-vue'
import { logger } from './logger'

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
  FILE_INVALID_FORMAT: 'FILE_INVALID_FORMAT',
  
  // 打印相关错误
  PRINT_FAILED: 'PRINT_FAILED',
  PRINTER_NOT_FOUND: 'PRINTER_NOT_FOUND',
  
  // 数据相关错误
  DATA_PARSE_FAILED: 'DATA_PARSE_FAILED',
  DATA_VALIDATION_FAILED: 'DATA_VALIDATION_FAILED'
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
  [ERROR_CODES.FILE_INVALID_FORMAT]: '文件格式无效',
  [ERROR_CODES.PRINT_FAILED]: '打印失败',
  [ERROR_CODES.PRINTER_NOT_FOUND]: '打印机未找到',
  [ERROR_CODES.DATA_PARSE_FAILED]: '数据解析失败',
  [ERROR_CODES.DATA_VALIDATION_FAILED]: '数据验证失败'
} as const

/**
 * 创建应用错误
 */
export const createError = (code: keyof typeof ERROR_CODES, details?: any): ComponentError => {
  const message = ERROR_MESSAGES[code] || '未知错误'
  return new ComponentError(code, message, details)
}

/**
 * 错误处理器 - 统一处理错误并显示用户友好的提示
 */
export const handleError = (error: Error | ComponentError, context?: string, showMessage = true) => {
  logger.error(`[${context || 'App'}] Error:`, error)
  
  let errorInfo: AppError
  
  if (error instanceof ComponentError) {
    errorInfo = {
      code: error.code,
      message: error.message,
      details: error.details
    }
  } else {
    errorInfo = {
      code: 'UNKNOWN_ERROR',
      message: '操作失败，请稍后重试',
      details: error.message
    }
  }
  
  // 显示用户提示
  if (showMessage) {
    message.error(errorInfo.message)
  }
  
  return errorInfo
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

/**
 * 同步错误包装器
 */
export const tryCatch = <T>(
  fn: () => T,
  fallback: T,
  context?: string,
  showMessage = true
): T => {
  try {
    return fn()
  } catch (error) {
    handleError(error as Error, context, showMessage)
    return fallback
  }
}

/**
 * 异步错误包装器（带默认值）
 */
export const tryCatchAsync = async <T>(
  fn: () => Promise<T>,
  fallback: T,
  context?: string,
  showMessage = true
): Promise<T> => {
  try {
    return await fn()
  } catch (error) {
    handleError(error as Error, context, showMessage)
    return fallback
  }
}