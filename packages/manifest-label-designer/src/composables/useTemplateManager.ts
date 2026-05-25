import { ref } from 'vue'
import { useDesignStore } from '@/stores'
import { message } from 'ant-design-vue'
import type { Template, CanvasConfig, Component } from '@/types'

interface LegacyTemplate {
  id: string
  name: string
  data: Component[]
  options: {
    width: number
    height: number
  }
  createTime: number
  updateTime: number
}

export function useTemplateManager() {
  const designStore = useDesignStore()
  const templates = ref<Template[]>([])
  const storageKey = 'design-templates'
  const legacyStorageKey = 'design_templates'

  const normalizeCanvasConfig = (raw: any): CanvasConfig => {
    const width = typeof raw?.width === 'number' ? raw.width : 60
    const height = typeof raw?.height === 'number' ? raw.height : 40

    return {
      width,
      height,
      unit: raw?.unit === 'px' ? 'px' : 'mm',
      zoom: typeof raw?.zoom === 'number' ? raw.zoom : 1,
      showGrid: typeof raw?.showGrid === 'boolean' ? raw.showGrid : true,
      showRuler: typeof raw?.showRuler === 'boolean' ? raw.showRuler : true,
      showGuides: typeof raw?.showGuides === 'boolean' ? raw.showGuides : true
    }
  }

  const normalizeTemplate = (raw: any): Template | null => {
    if (!raw || typeof raw !== 'object' || !raw.name) {
      return null
    }

    const now = Date.now()

    // 兼容旧结构：data + options + createTime/updateTime
    if (Array.isArray(raw.data)) {
      const legacy = raw as LegacyTemplate
      return {
        id: legacy.id || `template_${now}`,
        name: String(legacy.name),
        description: raw.description,
        components: legacy.data,
        canvasConfig: normalizeCanvasConfig({
          width: legacy.options?.width,
          height: legacy.options?.height
        }),
        createdAt: typeof legacy.createTime === 'number' ? legacy.createTime : now,
        updatedAt: typeof legacy.updateTime === 'number' ? legacy.updateTime : now
      }
    }

    // 新结构：Template
    if (Array.isArray(raw.components)) {
      return {
        id: raw.id || `template_${now}`,
        name: String(raw.name),
        description: raw.description,
        thumbnail: raw.thumbnail,
        components: raw.components,
        canvasConfig: normalizeCanvasConfig(raw.canvasConfig),
        createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : now,
        updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : now
      }
    }

    return null
  }

  // 加载模板列表
  const loadTemplates = () => {
    try {
      const stored = localStorage.getItem(storageKey) ?? localStorage.getItem(legacyStorageKey)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          templates.value = parsed
            .map(item => normalizeTemplate(item))
            .filter((item): item is Template => item !== null)
          // 读取到旧 key 时，统一迁移并持久化到新 key
          saveTemplatesToStorage()
        } else {
          templates.value = []
        }
      } else {
        // 初始化默认模板
        templates.value = getDefaultTemplates()
        saveTemplatesToStorage()
      }
    } catch (error) {
      console.error('加载模板失败:', error)
      templates.value = getDefaultTemplates()
    }
  }

  // 保存模板到本地存储
  const saveTemplatesToStorage = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(templates.value))
    } catch (error) {
      console.error('保存模板失败:', error)
    }
  }

  // 保存当前设计为模板
  const saveCurrentAsTemplate = (name: string) => {
    if (!name.trim()) {
      message.error('请输入模板名称')
      return false
    }

    const template: Template = {
      id: `template_${Date.now()}`,
      name: name.trim(),
      components: JSON.parse(JSON.stringify(designStore.components)),
      canvasConfig: JSON.parse(JSON.stringify(designStore.canvasConfig)),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    templates.value.push(template)
    saveTemplatesToStorage()
    message.success('模板保存成功')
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
      designStore.loadTemplate(template)
      message.success('模板加载成功')
      return true
    } catch (error) {
      console.error('加载模板失败:', error)
      message.error('加载模板失败')
      return false
    }
  }

  // 删除模板
  const deleteTemplate = (templateId: string) => {
    const index = templates.value.findIndex(t => t.id === templateId)
    if (index > -1) {
      templates.value.splice(index, 1)
      saveTemplatesToStorage()
      message.success('模板删除成功')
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
            lineHeight: 1.2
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
            lineHeight: 1.2
          }
        ],
        canvasConfig: normalizeCanvasConfig({
          width: 300,
          height: 200
        }),
        createdAt: Date.now(),
        updatedAt: Date.now()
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
    } catch (error) {
      console.error('导出模板失败:', error)
      message.error('导出模板失败')
    }
  }

  // 导入模板
  const importTemplate = (file: File) => {
    return new Promise<boolean>((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string)
          const normalizedTemplate = normalizeTemplate(parsed)
          
          // 验证模板格式
          if (!normalizedTemplate) {
            message.error('模板格式不正确')
            resolve(false)
            return
          }

          // 生成新的ID避免冲突
          normalizedTemplate.id = `imported_${Date.now()}`
          normalizedTemplate.createdAt = Date.now()
          normalizedTemplate.updatedAt = Date.now()

          templates.value.push(normalizedTemplate)
          saveTemplatesToStorage()
          message.success('模板导入成功')
          resolve(true)
        } catch (error) {
          console.error('导入模板失败:', error)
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
