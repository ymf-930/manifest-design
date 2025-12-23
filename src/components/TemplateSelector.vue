<template>
  <div class="template-selector">
    <a-input-group compact>
      <a-select
        v-model:value="selectedTemplateId"
        placeholder="请选择标签模板"
        style="flex: 1"
        size="default"
        @change="handleTemplateChange"
      >
        <a-select-option value="">不使用模板（简单打印）</a-select-option>
        <a-select-option
          v-for="template in templateOptions"
          :key="template.id"
          :value="template.id"
        >
          {{ template.name }}
          <span style="color: #999; font-size: 12px; margin-left: 8px">
            ({{ getCategoryName(template.category) }})
          </span>
        </a-select-option>
      </a-select>
      <div class="template-actions">
        <a-button size="default" @click="refreshTemplates" title="刷新模板列表">
          <template #icon><ReloadOutlined /></template>
        </a-button>
        <a-button size="default" @click="openDesigner" title="打开设计器" v-if="showActions">
          <template #icon><EditOutlined /></template>
        </a-button>
        <a-dropdown v-if="showActions">
          <a-button size="default" title="更多操作">
            <template #icon><SettingOutlined /></template>
          </a-button>
          <template #overlay>
            <a-menu>
              <a-menu-item key="save" @click="saveCurrentTemplate" :disabled="!hasCurrentDesign">
                <template #icon><SaveOutlined /></template>
                保存当前设计
              </a-menu-item>
              <a-menu-divider />
              <a-menu-item key="reset" @click="resetTemplateLibrary">
                <template #icon><ReloadOutlined /></template>
                重置模板库
              </a-menu-item>
              <a-menu-item key="export" @click="exportTemplates">
                <template #icon><ExportOutlined /></template>
                导出备份
              </a-menu-item>
              <a-menu-item key="import" @click="importTemplates">
                <template #icon><ImportOutlined /></template>
                导入备份
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </a-input-group>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
  ReloadOutlined,
  EditOutlined,
  SaveOutlined,
  SettingOutlined,
  DownOutlined,
  ExportOutlined,
  ImportOutlined,
} from '@ant-design/icons-vue'
import { templateManager } from '@/utils/templateManager'
import type { Template, TemplateCategory } from '@/types'
import { useDesignStore } from '@/stores'

// Props
interface Props {
  modelValue?: string
  category?: TemplateCategory
  showActions?: boolean // 是否显示管理操作
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  category: 'receiving',
  showActions: false,
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'template-change': [template: Template | null]
}>()

// 响应式数据
const selectedTemplateId = ref(props.modelValue)
const templateOptions = ref<Template[]>([])
const selectedTemplate = ref<Template | null>(null)

// Store
const designStore = useDesignStore()

// 计算属性
const hasCurrentDesign = computed(() => {
  return designStore.components.length > 0
})

const templateThumbnail = computed(() => {
  try {
    if (selectedTemplate.value) {
      return templateManager.generateThumbnail(selectedTemplate.value)
    }
    return null
  } catch (error) {
    console.error('生成模板缩略图失败:', error)
    return null
  }
})

// 方法
const getCategoryName = (category: TemplateCategory) => {
  const categoryNames: Record<string, string> = {
    industrial: '工业制造',
    logistics: '物流运输',
    retail: '零售商贸',
    healthcare: '医疗健康',
    food: '食品饮料',
    electronics: '电子科技',
    receiving: '收货管理',
    custom: '自定义',
  }
  return categoryNames[category] || category
}

const refreshTemplates = () => {
  // 根据分类过滤模板，但如果是receiving分类，也包含工业制造相关的模板
  let query: any = {}

  if (props.category === 'receiving') {
    // 收货场景可以使用工业制造和收货管理的模板
    const allTemplates = templateManager.getTemplates({})
    templateOptions.value = allTemplates.filter(
      template =>
        template.category === 'receiving' ||
        template.category === 'industrial' ||
        template.category === 'logistics'
    )
  } else {
    // 其他场景按分类过滤
    query.category = props.category
    templateOptions.value = templateManager.getTemplates(query)
  }

  console.log('刷新模板列表:', templateOptions.value, '分类:', props.category)
}

const handleTemplateChange = (value: any) => {
  const templateId = String(value || '')
  selectedTemplateId.value = templateId
  emit('update:modelValue', templateId)

  if (templateId) {
    selectedTemplate.value = templateManager.getTemplate(templateId)
    emit('template-change', selectedTemplate.value)
  } else {
    selectedTemplate.value = null
    emit('template-change', null)
  }
}

const openDesigner = () => {
  // 跳转到设计器页面
  window.open('/design', '_blank')
  message.info('已在新窗口打开标签设计器')
}

const saveCurrentTemplate = async () => {
  try {
    if (!hasCurrentDesign.value) {
      message.warning('当前没有设计内容可保存')
      return
    }

    // 从设计引擎导出当前模板
    const currentTemplate = designStore.exportTemplate()

    // 创建新的模板对象
    const newTemplate: Template = {
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: `收货标签_${new Date().toLocaleString()}`,
      description: '从设计器保存的收货标签模板',
      category: props.category,
      components: currentTemplate.components,
      canvasConfig: currentTemplate.canvasConfig,
      variables: [], // TODO: 从组件中提取变量
      isSystem: false,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0,
    }

    // 保存模板
    templateManager.saveTemplate(newTemplate)

    // 刷新模板列表
    refreshTemplates()

    // 自动选择新保存的模板
    selectedTemplateId.value = newTemplate.id
    handleTemplateChange(newTemplate.id)

    message.success(`模板 "${newTemplate.name}" 保存成功`)
  } catch (error) {
    console.error('保存模板失败:', error)
    message.error('保存模板失败: ' + (error as Error).message)
  }
}

const resetTemplateLibrary = () => {
  Modal.confirm({
    title: '确认重置模板库',
    content: '这将删除所有现有模板并重新创建预设模板，此操作不可撤销。',
    okText: '确认重置',
    okType: 'danger',
    cancelText: '取消',
    onOk() {
      try {
        templateManager.resetTemplateLibrary()
        refreshTemplates()
        selectedTemplateId.value = ''
        selectedTemplate.value = null
        emit('update:modelValue', '')
        emit('template-change', null)
        message.success('模板库已重置')
      } catch (error) {
        message.error('重置失败: ' + (error as Error).message)
      }
    },
  })
}

const exportTemplates = () => {
  try {
    const data = templateManager.exportTemplateLibrary()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `template-library-backup-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    message.success('模板库备份已导出')
  } catch (error) {
    message.error('导出失败: ' + (error as Error).message)
  }
}

const importTemplates = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = e => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target?.result as string)
        templateManager.importTemplateLibrary(data)
        refreshTemplates()
        message.success('模板库备份已导入')
      } catch (error) {
        message.error('导入失败，请检查文件格式: ' + (error as Error).message)
      }
    }
    reader.readAsText(file)
  }
  input.click()
}

// 监听props变化
watch(
  () => props.modelValue,
  newValue => {
    selectedTemplateId.value = newValue
    handleTemplateChange(newValue)
  }
)

watch(
  () => props.category,
  () => {
    refreshTemplates()
  }
)

// 初始化
onMounted(() => {
  // 刷新模板列表
  refreshTemplates()

  // 如果有初始值，加载对应模板
  if (props.modelValue) {
    handleTemplateChange(props.modelValue)
  }
})
</script>

<style scoped lang="less">
.template-selector {
  .ant-input-group {
    display: flex;
    align-items: center;
    
    .ant-select {
      flex: 1;
      min-width: 0;
    }
    
    .template-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 0 8px;
      background: #fafafa;
      border: 1px solid #d9d9d9;
      border-left: none;
      border-radius: 0 6px 6px 0;
      
      .ant-btn {
        border: none;
        background: transparent;
        box-shadow: none;
        color: #666;
        
        &:hover {
          color: #1890ff;
          background: rgba(24, 144, 255, 0.1);
        }
        
        &:focus {
          color: #1890ff;
          background: rgba(24, 144, 255, 0.1);
        }
      }
    }
  }
}

// 响应式优化
@media (max-width: 768px) {
  .template-selector {
    .ant-input-group {
      .template-actions {
        padding: 0 6px;
        gap: 2px;
        
        .ant-btn {
          padding: 4px 6px;
        }
      }
    }
  }
}
</style>
