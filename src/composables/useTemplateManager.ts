import { ref } from 'vue'
import { useDesignStore } from '@/stores'
import { message } from 'ant-design-vue'

export interface Template {
  id: string
  name: string
  data: any[]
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
    } catch (error) {
      console.error('加载模板失败:', error)
      templates.value = getDefaultTemplates()
    }
  }

  // 保存模板到本地存储
  const saveTemplatesToStorage = () => {
    try {
      localStorage.setItem('design-templates', JSON.stringify(templates.value))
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
      data: JSON.parse(JSON.stringify(designStore.components)),
      options: {
        width: designStore.canvasConfig.width,
        height: designStore.canvasConfig.height
      },
      createTime: Date.now(),
      updateTime: Date.now()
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
      // 清空当前设计
      designStore.clearComponents()
      
      // 加载模板数据
      template.data.forEach(component => {
        designStore.addComponent({ ...component })
      })

      // 更新画布配置
      designStore.updateCanvasConfig({
        width: template.options.width,
        height: template.options.height
      })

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
      Object.assign(template, updates, { updateTime: Date.now() })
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
        data: [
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
            textAlign: 'center'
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
            textAlign: 'left'
          }
        ],
        options: {
          width: 300,
          height: 200
        },
        createTime: Date.now(),
        updateTime: Date.now()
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
          const template = JSON.parse(e.target?.result as string)
          
          // 验证模板格式
          if (!template.name || !template.data || !Array.isArray(template.data)) {
            message.error('模板格式不正确')
            resolve(false)
            return
          }

          // 生成新的ID避免冲突
          template.id = `imported_${Date.now()}`
          template.createTime = Date.now()
          template.updateTime = Date.now()

          templates.value.push(template)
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