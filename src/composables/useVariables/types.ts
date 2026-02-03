/**
 * 变量系统类型定义
 */

export interface Variable {
  name: string
  value: string
  type: 'text' | 'number' | 'date'
  description?: string
}

export interface VariableGroup {
  id: string
  name: string
  description: string
  icon?: string
  variables: Variable[]
}
