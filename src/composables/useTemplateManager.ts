import { ref } from 'vue'
import { useDesignStore } from '@/stores'
import { message } from 'ant-design-vue'
import type { Template, Component } from '@/types'
import { logger } from '@/utils/logger'

export function useTemplateManager() {
  const designStore = useDesignStore()
  const templates = ref<Template[]>([])

  // 加载模板列表
  const loadTemplates = () => {
    try {
      const stored = localStorage.getItem('design-templates')
      if (stored) {
        templates.value = JSON.parse(stored)
      } else {
        // 初始化默认模板
        templates.value = getDefaultTemplates()
        saveTemplatesToStorage()
      }
      logger.info(`加载模板列表: ${templates.value.length} 个模板`)
    } catch (error) {
      logger.error('加载模板失败:', error)
      templates.value = getDefaultTemplates()
    }
  }

  // 保存模板到本地存储
  const saveTemplatesToStorage = () => {
    try {
      localStorage.setItem('design-templates', JSON.stringify(templates.value))
      logger.debug('模板已保存到本地存储')
    } catch (error) {
      logger.error('保存模板失败:', error)
    }
  }

  // 保存当前设计为模板
  const saveCurrentAsTemplate = (name: string, description?: string) => {
    if (!name.trim()) {
      message.error('请输入模板名称')
      return false
    }

    const template: Template = {
      id: `template_${Date.now()}`,
      name: name.trim(),
      description: description || '',
      category: 'custom',
      components: JSON.parse(JSON.stringify(designStore.components)),
      canvasConfig: JSON.parse(JSON.stringify(designStore.canvasConfig)),
      variables: [],
      isSystem: false,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0
    }

    templates.value.push(template)
    saveTemplatesToStorage()
    message.success('模板保存成功')
    logger.info(`保存模板: ${name}`)
    return true
  }

  // 加载模板
  const loadTemplate = (templateId: string) => {
    const template = templates.value.find(t => t.id === templateId)
    if (!template) {
      message.error('模板不存在')
      return false
    }

    try {
      // 使用 store 的 loadTemplate 方法
      designStore.loadTemplate(template)
      
      // 更新使用次数
      template.usageCount = (template.usageCount || 0) + 1
      template.lastUsedAt = Date.now()
      saveTemplatesToStorage()

      message.success('模板加载成功')
      logger.info(`加载模板: ${template.name}`)
      return true
    } catch (error) {
      logger.error('加载模板失败:', error)
      message.error('加载模板失败')
      return false
    }
  }

  // 删除模板
  const deleteTemplate = (templateId: string) => {
    const index = templates.value.findIndex(t => t.id === templateId)
    if (index > -1) {
      const templateName = templates.value[index].name
      templates.value.splice(index, 1)
      saveTemplatesToStorage()
      message.success('模板删除成功')
      logger.info(`删除模板: ${templateName}`)
      return true
    }
    return false
  }

  // 更新模板
  const updateTemplate = (templateId: string, updates: Partial<Template>) => {
    const template = templates.value.find(t => t.id === templateId)
    if (template) {
      Object.assign(template, updates, { updatedAt: Date.now() })
      saveTemplatesToStorage()
      message.success('模板更新成功')
      logger.info(`更新模板: ${template.name}`)
      return true
    }
    return false
  }

  // 获取默认模板
  const getDefaultTemplates = (): Template[] => {
    return [
      {
        id: 'default_template',
        name: '使用手册',
        description: '快速入门指南',
        category: 'custom',
        components: [
          {
            id: 'title_text',
            type: 'text',
            name: '标题文本',
            x: 50,
            y: 30,
            width: 200,
            height: 40,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            zIndex: 1,
            content: '使用手册',
            fontSize: 24,
            fontFamily: 'Arial',
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'center',
            lineHeight: 1.5
          },
          {
            id: 'desc_text',
            type: 'text',
            name: '描述文本',
            x: 20,
            y: 80,
            width: 260,
            height: 60,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            zIndex: 2,
            content: '1. 从右侧组件面板拖拽组件到画布\n2. 点击组件进行编辑\n3. 在右侧属性面板调整属性',
            fontSize: 14,
            fontFamily: 'Arial',
            fontWeight: 'normal',
            color: '#333333',
            textAlign: 'left',
            lineHeight: 1.5
          }
        ],
        canvasConfig: {
          width: 300,
          height: 200,
          unit: 'mm',
          zoom: 1,
          showGrid: true,
          showRuler: true,
          showGuides: true
        },
        variables: [],
        isSystem: true,
        isActive: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        usageCount: 0
      }
    ]
  }

  // 导出模板为JSON
  const exportTemplate = (templateId: string) => {
    const template = templates.value.find(t => t.id === templateId)
    if (!template) {
      message.error('模板不存在')
      return
    }

    try {
      const dataStr = JSON.stringify(template, null, 2)
      const blob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      
      const a = document.createElement('a')
      a.href = url
      a.download = `${template.name}_${Date.now()}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      message.success('模板导出成功')
      logger.info(`导出模板: ${template.name}`)
    } catch (error) {
      logger.error('导出模板失败:', error)
      message.error('导出模板失败')
    }
  }

  // 导入模板
  const importTemplate = (file: File) => {
    return new Promise<boolean>((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const template = JSON.parse(e.target?.result as string) as Template
          
          // 验证模板格式
          if (!template.name || !template.components || !Array.isArray(template.components)) {
            message.error('模板格式不正确')
            resolve(false)
            return
          }

          // 生成新的ID避免冲突
          template.id = `imported_${Date.now()}`
          template.createdAt = Date.now()
          template.updatedAt = Date.now()
          template.isSystem = false
          template.usageCount = 0

          templates.value.push(template)
          saveTemplatesToStorage()
          message.success('模板导入成功')
          logger.info(`导入模板: ${template.name}`)
          resolve(true)
        } catch (error) {
          logger.error('导入模板失败:', error)
          message.error('模板文件格式错误')
          resolve(false)
        }
      }
      reader.readAsText(file)
    })
  }

  return {
    templates,
    loadTemplates,
    saveCurrentAsTemplate,
    loadTemplate,
    deleteTemplate,
    updateTemplate,
    exportTemplate,
    importTemplate
  }
}