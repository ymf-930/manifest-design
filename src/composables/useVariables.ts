import { ref, computed } from 'vue'
import { useDesignStore } from '@/stores'

export interface Variable {
  name: string
  value: string
  type: 'text' | 'number' | 'date'
  description?: string
}

export function useVariables() {
  const designStore = useDesignStore()
  
  // 变量列表
  const variables = ref<Variable[]>([
    // 基础组件变量
    { name: 'text', value: '标签文本', type: 'text', description: '文本内容' },
    { name: 'input', value: '输入内容', type: 'text', description: '输入框内容' },
    { name: 'image', value: '图片', type: 'text', description: '图片路径' },
    { name: 'barcode', value: '1234567890', type: 'text', description: '条形码内容' },
    { name: 'qrcode', value: 'https://example.com', type: 'text', description: '二维码内容' },
    
    // 工业标签常用变量
    { name: 'productCode', value: '6901234567890', type: 'text', description: '产品编码' },
    { name: 'productName', value: '活塞4J/S32-175GT15-101', type: 'text', description: '产品描述' },
    { name: 'productDescription', value: '活塞4J/S32-175GT15-101', type: 'text', description: '产品描述' },
    { name: 'productBarcode', value: '1234567890123', type: 'text', description: '产品条形码' },
    { name: 'partNumber', value: '24112801', type: 'text', description: '零件号' },
    { name: 'supplierCode', value: '001800007S', type: 'text', description: '供应商代码' },
    { name: 'companyName', value: '宁波善旺汽车配件有限公司', type: 'text', description: '公司名称' },
    { name: 'quantity', value: '500', type: 'number', description: '数量' },
    { name: 'unit', value: '个', type: 'text', description: '单位' },
    { name: 'serialNumber', value: 'SN202412190001', type: 'text', description: '序号' },
    { name: 'location', value: 'A01-B02', type: 'text', description: '库位' },
    { name: 'printDate', value: '2024-11-28', type: 'date', description: '打印日期' },
    { name: 'batchNumber', value: 'B20241219001', type: 'text', description: '批号' },
    { name: 'supplierName', value: '宁波善旺汽车配件有限公司', type: 'text', description: '供应商名称' },
    { name: 'boxNumber', value: '2', type: 'text', description: '箱号' },
    { name: 'color', value: '黑色', type: 'text', description: '颜色' },
    
    // 模板专用变量
    { name: 'materialCode', value: 'MT001234567890', type: 'text', description: '物料编码' },
    { name: 'materialDescription', value: '高强度钢材零件', type: 'text', description: '物料描述' },
    { name: 'supplier', value: '优质供应商有限公司', type: 'text', description: '供应商' },
    { name: 'orderNumber', value: 'PO202412190001', type: 'text', description: '令号' },
    { name: 'inspectionStatus', value: '合格', type: 'text', description: '检验状态' },
    { name: 'receiveDate', value: '2024-12-19', type: 'date', description: '入库日期' },
    { name: 'barcodeContent', value: 'MT001234567890001800007SPO202412190001B20241219001500', type: 'text', description: '动态条码内容' },
    { name: 'qrcodeContent', value: 'MT001234567890001800007SPO202412190001B20241219001500', type: 'text', description: '动态二维码内容' },
    
    // 医疗相关变量
    { name: 'sampleId', value: 'SP202412190001', type: 'text', description: '样本编号' },
    { name: 'patientName', value: '张**', type: 'text', description: '患者姓名' },
    { name: 'testType', value: '血常规检查', type: 'text', description: '检查项目' },
    { name: 'sampleDate', value: '2024-12-19', type: 'date', description: '采样日期' },
    
    // 电子产品相关变量
    { name: 'modelNumber', value: 'EP-2024-001', type: 'text', description: '产品型号' },
    { name: 'manufacturer', value: '科技制造有限公司', type: 'text', description: '制造商' },
    { name: 'manufactureDate', value: '2024-12-01', type: 'date', description: '生产日期' },
    { name: 'warrantyPeriod', value: '2年', type: 'text', description: '保修期' },
    { name: 'power', value: '100W', type: 'text', description: '功率' },
    { name: 'voltage', value: '220V', type: 'text', description: '电压' },
    
    // 业务变量
    { name: 'price', value: '99.99', type: 'number', description: '商品价格' },
    { name: 'originalPrice', value: '129.99', type: 'number', description: '商品原价' },
    { name: 'salePrice', value: '79.99', type: 'number', description: '促销价格' },
    { name: 'wholesalePrice', value: '85.00', type: 'number', description: '批发价格' },
    { name: 'memberPrice', value: '89.99', type: 'number', description: '会员价格' },
    { name: 'date', value: '2024-11-28', type: 'date', description: '当前日期' },
    
    // 日期变量
    { name: 'currentDate', value: new Date().toISOString().split('T')[0], type: 'date', description: '当前日期' },
    { name: 'currentTime', value: new Date().toLocaleTimeString('zh-CN', { hour12: false }), type: 'text', description: '当前时间' },
    { name: 'currentDateTime', value: new Date().toLocaleString('zh-CN'), type: 'text', description: '当前日期时间' },
    { name: 'year', value: new Date().getFullYear().toString(), type: 'number', description: '当前年份' },
    { name: 'month', value: (new Date().getMonth() + 1).toString().padStart(2, '0'), type: 'number', description: '当前月份' },
    { name: 'day', value: new Date().getDate().toString().padStart(2, '0'), type: 'number', description: '当前日期' },
    
    // 物流变量
    { name: 'trackingNumber', value: 'SF1234567890', type: 'text', description: '物流单号' },
    { name: 'senderName', value: '张三', type: 'text', description: '发件人' },
    { name: 'senderPhone', value: '138****8888', type: 'text', description: '发件人电话' },
    { name: 'senderAddress', value: '北京市朝阳区xxx街道xxx号', type: 'text', description: '发件地址' },
    { name: 'receiverName', value: '李四', type: 'text', description: '收件人' },
    { name: 'receiverPhone', value: '139****9999', type: 'text', description: '收件人电话' },
    { name: 'receiverAddress', value: '上海市浦东新区xxx路xxx号', type: 'text', description: '收件地址' },
    { name: 'weight', value: '2.5', type: 'number', description: '包裹重量' },
    
    // 品牌和产品变量
    { name: 'brandName', value: '优质品牌', type: 'text', description: '品牌名称' },
    { name: 'productUrl', value: 'https://example.com/product/123', type: 'text', description: '产品链接' },
    { name: 'specification', value: '500ml/瓶', type: 'text', description: '产品规格' },
    { name: 'traceabilityCode', value: 'TR202412190001', type: 'text', description: '追溯码' },
    { name: 'inspector', value: '王五', type: 'text', description: '检验员' },
    { name: 'productionDate', value: '2024-12-01', type: 'date', description: '生产日期' },
    
    // 食品相关变量
    { name: 'foodName', value: '有机苹果', type: 'text', description: '食品名称' },
    { name: 'foodCode', value: '6901234567890', type: 'text', description: '食品条码' },
    { name: 'calories', value: '52', type: 'number', description: '热量' },
    { name: 'protein', value: '0.3', type: 'number', description: '蛋白质' },
    { name: 'fat', value: '0.2', type: 'number', description: '脂肪' },
    { name: 'carbs', value: '14', type: 'number', description: '碳水化合物' },
    { name: 'safetyCode', value: 'FS202412190001', type: 'text', description: '食品安全码' },
    { name: 'expiryDate', value: '2025-01-15', type: 'date', description: '保质期' },
    
    // 资产管理变量
    { name: 'assetNumber', value: 'AS202400001', type: 'text', description: '资产编号' },
    { name: 'assetName', value: '办公电脑', type: 'text', description: '资产名称' },
    { name: 'responsible', value: '张经理', type: 'text', description: '责任人' },
    { name: 'department', value: '技术部', type: 'text', description: '所属部门' },
    { name: 'purchaseDate', value: '2024-01-15', type: 'date', description: '采购日期' },
    { name: 'maintenanceDate', value: '2024-12-01', type: 'date', description: '维护日期' },
    
    // 通用商品变量
    { name: 'itemCode', value: 'IT001', type: 'text', description: '商品编码' }
  ])

  // 变量映射
  const variableMap = computed(() => {
    const map: Record<string, string> = {}
    try {
      variables.value.forEach(variable => {
        if (variable && variable.name && variable.value !== undefined) {
          map[variable.name] = String(variable.value)
        }
      })
    } catch (error) {
      console.warn('变量映射计算失败:', error)
    }
    return map
  })

  // 添加变量
  const addVariable = (variable: Variable) => {
    variables.value.push(variable)
  }

  // 删除变量
  const removeVariable = (name: string) => {
    const index = variables.value.findIndex(v => v.name === name)
    if (index > -1) {
      variables.value.splice(index, 1)
    }
  }

  // 更新变量
  const updateVariable = (name: string, updates: Partial<Variable>) => {
    const variable = variables.value.find(v => v.name === name)
    if (variable) {
      Object.assign(variable, updates)
    }
  }

  // 解析变量文本
  const parseVariableText = (text: string): string => {
    if (!text) return text
    
    return text.replace(/\$\{([^}]+)\}/g, (match, varName) => {
      // 处理表格变量格式：table_行号_列号
      if (varName.startsWith('table_')) {
        const parts = varName.split('_')
        if (parts.length === 3) {
          const row = parseInt(parts[1])
          const col = parseInt(parts[2])
          return `单元格${row}-${col}`
        }
      }
      
      // 处理普通变量
      if (variableMap.value[varName]) {
        return variableMap.value[varName]
      }
      
      // 如果变量未找到，保持原始的变量格式以便在设计器中显示
      // 这样用户可以看到需要填充的变量
      return match // 返回 ${varName} 格式
    })
  }

  // 检查文本是否包含变量
  const hasVariables = (text: string): boolean => {
    return /\$\{[^}]+\}/.test(text)
  }

  // 获取文本中的变量名
  const getVariableNames = (text: string): string[] => {
    const matches = text.match(/\$\{(\w+)\}/g)
    if (!matches) return []
    
    return matches.map(match => match.slice(2, -1))
  }

  // 预览模式：替换所有组件中的变量
  const previewWithVariables = () => {
    try {
      if (!designStore.components || !Array.isArray(designStore.components)) {
        return []
      }
      
      return designStore.components.map(component => {
        if (!component) return component
        
        const previewComponent = { ...component }
        
        // 处理文本组件
        if (component.type === 'text' && (component as any).content) {
          (previewComponent as any).content = parseVariableText((component as any).content)
        }
        
        // 处理条形码组件
        if (component.type === 'barcode' && (component as any).content) {
          (previewComponent as any).content = parseVariableText((component as any).content)
        }
        
        // 处理二维码组件
        if (component.type === 'qrcode' && (component as any).content) {
          (previewComponent as any).content = parseVariableText((component as any).content)
        }
        
        return previewComponent
      })
    } catch (error) {
      console.warn('预览变量替换失败:', error)
      return []
    }
  }

  // 导出变量配置
  const exportVariables = () => {
    return JSON.stringify(variables.value, null, 2)
  }

  // 导入变量配置
  const importVariables = (jsonString: string) => {
    try {
      const importedVariables = JSON.parse(jsonString)
      if (Array.isArray(importedVariables)) {
        variables.value = importedVariables
      }
    } catch (error) {
      console.error('导入变量失败:', error)
    }
  }

  return {
    variables,
    variableMap,
    addVariable,
    removeVariable,
    updateVariable,
    parseVariableText,
    hasVariables,
    getVariableNames,
    previewWithVariables,
    exportVariables,
    importVariables
  }
}