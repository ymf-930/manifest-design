<template>
  <div class="template-selector">
    <a-input-group compact>
      <a-select
        v-model:value="selectedTemplateId"
        placeholder="请选择标签模板"
        style="flex: 1"
        size="middle"
        @change="handleTemplateChange"
      >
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
        <a-button size="middle" @click="refreshTemplates" title="重新加载模板列表">
          <template #icon><ReloadOutlined /></template>
        </a-button>
        <a-dropdown v-if="showActions">
          <a-button size="middle" title="更多操作">
            <template #icon><SettingOutlined /></template>
          </a-button>
          <template #overlay>
            <a-menu>
              <a-menu-item key="save" @click="saveCurrentTemplate" :disabled="!hasCurrentDesign">
                <template #icon><SaveOutlined /></template>
                保存当前设计
              </a-menu-item>
              <a-menu-divider />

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
import { message } from 'ant-design-vue'
import {
  ReloadOutlined,
  EditOutlined,
  SaveOutlined,
  SettingOutlined,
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

const refreshTemplates = async () => {
  try {
    // 根据分类过滤模板，但如果是receiving分类，也包含工业制造相关的模板
    let query: any = {}

    if (props.category === 'receiving') {
      // 收货场景可以使用工业制造和收货管理的模板
      const allTemplates = await templateManager.getTemplates({})
      templateOptions.value = allTemplates.filter(
        template =>
          template.category === 'receiving' ||
          template.category === 'industrial' ||
          template.category === 'logistics'
      )
    } else {
      // 其他场景按分类过滤
      query.category = props.category
      templateOptions.value = await templateManager.getTemplates(query)
    }

    console.log('模板列表已更新:', templateOptions.value.length, '个模板，分类:', props.category)
    
    // 如果当前没有选中模板且有可用模板，自动选择第一个
    if (!selectedTemplateId.value && templateOptions.value.length > 0) {
      const firstTemplate = templateOptions.value[0]
      await handleTemplateChange(firstTemplate.id)
    }
  } catch (error) {
    console.error('更新模板列表失败:', error)
    message.error('加载模板列表失败')
  }
}

const handleTemplateChange = async (value: any) => {
  const templateId = String(value || '')
  selectedTemplateId.value = templateId
  emit('update:modelValue', templateId)

  if (templateId) {
    try {
      selectedTemplate.value = await templateManager.getTemplate(templateId)
      emit('template-change', selectedTemplate.value)
    } catch (error) {
      console.error('获取模板失败:', error)
      selectedTemplate.value = null
      emit('template-change', null)
    }
  }
}

const openDesigner = () => {
  // 跳转到设计器页面
  window.open('/design', '_blank')
  message.info('已在新窗口打开标签设计器')
}

const saveCurrentTemplate = () => {
  // 保存功能已移除，现在数据都从JSON获取，无法保存用户模板
  message.info('当前使用JSON数据源，无法保存用户自定义模板')
}

const exportTemplates = () => {
  // 导出功能已简化，现在数据都从JSON获取
  message.info('模板数据现在从JSON文件获取，可直接查看 src/data/templates.json')
}

const importTemplates = () => {
  // 导入功能已移除，现在数据都从JSON获取
  message.info('模板数据现在从JSON文件获取，请直接编辑 src/data/templates.json')
}

// 监听props变化
watch(
  () => props.modelValue,
  async newValue => {
    selectedTemplateId.value = newValue
    await handleTemplateChange(newValue)
  }
)

watch(
  () => props.category,
  async () => {
    await refreshTemplates()
  }
)

// 初始化
onMounted(async () => {
  // 加载模板列表
  await refreshTemplates()

  // 如果有初始值，加载对应模板
  if (props.modelValue) {
    await handleTemplateChange(props.modelValue)
  } else if (templateOptions.value.length > 0) {
    // 如果没有初始值但有可用模板，自动选择第一个
    const firstTemplate = templateOptions.value[0]
    await handleTemplateChange(firstTemplate.id)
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
