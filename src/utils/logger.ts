/**
 * 统一日志管理工具
 * 支持日志级别控制和环境区分
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4
}

class Logger {
  private level: LogLevel
  private isDevelopment: boolean

  constructor() {
    this.isDevelopment = import.meta.env.DEV
    // 生产环境默认只显示错误，开发环境显示所有
    this.level = this.isDevelopment ? LogLevel.DEBUG : LogLevel.ERROR
  }

  /**
   * 设置日志级别
   */
  setLevel(level: LogLevel) {
    this.level = level
  }

  /**
   * 调试日志
   */
  debug(message: string, ...args: any[]) {
    if (this.level <= LogLevel.DEBUG) {
      console.log(`[DEBUG] ${message}`, ...args)
    }
  }

  /**
   * 信息日志
   */
  info(message: string, ...args: any[]) {
    if (this.level <= LogLevel.INFO) {
      console.info(`[INFO] ${message}`, ...args)
    }
  }

  /**
   * 警告日志
   */
  warn(message: string, ...args: any[]) {
    if (this.level <= LogLevel.WARN) {
      console.warn(`[WARN] ${message}`, ...args)
    }
  }

  /**
   * 错误日志
   */
  error(message: string, ...args: any[]) {
    if (this.level <= LogLevel.ERROR) {
      console.error(`[ERROR] ${message}`, ...args)
    }
  }

  /**
   * 分组日志开始
   */
  group(label: string) {
    if (this.isDevelopment) {
      console.group(label)
    }
  }

  /**
   * 分组日志结束
   */
  groupEnd() {
    if (this.isDevelopment) {
      console.groupEnd()
    }
  }

  /**
   * 性能计时开始
   */
  time(label: string) {
    if (this.isDevelopment) {
      console.time(label)
    }
  }

  /**
   * 性能计时结束
   */
  timeEnd(label: string) {
    if (this.isDevelopment) {
      console.timeEnd(label)
    }
  }
}

// 导出单例
export const logger = new Logger()

// 便捷方法
export const log = {
  debug: (message: string, ...args: any[]) => logger.debug(message, ...args),
  info: (message: string, ...args: any[]) => logger.info(message, ...args),
  warn: (message: string, ...args: any[]) => logger.warn(message, ...args),
  error: (message: string, ...args: any[]) => logger.error(message, ...args),
  group: (label: string) => logger.group(label),
  groupEnd: () => logger.groupEnd(),
  time: (label: string) => logger.time(label),
  timeEnd: (label: string) => logger.timeEnd(label)
}
