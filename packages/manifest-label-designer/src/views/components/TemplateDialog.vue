<template>
  <a-modal
    v-model:open="visible"
    title="模板管理"
    width="800px"
    :footer="null"
  >
    <a-tabs v-model:activeKey="activeTab">
      <a-tab-pane key="load" tab="加载模板">
        <div class="template-list">
          <a-empty v-if="templates.length === 0" description="暂无保存的模板" />
          <a-row v-else :gutter="16">
            <a-col 
              v-for="template in templates" 
              :key="template.id"
              :span="8"
            >
              <a-card
                hoverable
                class="template-card"
                @click="loadTemplate(template)"
              >
                <template #cover>
                  <div class="template-preview">
                    <div class="preview-canvas">
                      <!-- 简单的预览图 -->
                      <div 
                        v-for="component in template.components.slice(0, 5)"
                        :key="component.id"
                        class="preview-component"
                        :style="getPreviewStyle(component, template.canvasConfig)"
                      />
                    </div>
                  </div>
                </template>
                <a-card-meta
                  :title="template.name"
                  :description="`${template.components.length} 个组件`"
                />
                <template #actions>
                  <a-button 
                    type="text" 
                    size="small"
                    @click.stop="deleteTemplate(template.id)"
                    danger
                  >
                    删除
                  </a-button>
                </template>
              </a-card>
            </a-col>
          </a-row>
        </div>
      </a-tab-pane>
      
      <a-tab-pane key="save" tab="保存模板">
        <a-form layout="vertical">
          <a-form-item label="模板名称" required>
            <a-input 
              v-model:value="templateName" 
              placeholder="请输入模板名称"
            />
          </a-form-item>
          <a-form-item label="模板描述">
            <a-textarea 
              v-model:value="templateDescription" 
              placeholder="请输入模板描述"
              :rows="3"
            />
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="saveCurrentTemplate">
                保存模板
              </a-button>
              <a-button @click="visible = false">
                取消
              </a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </a-tab-pane>
    </a-tabs>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type CSSProperties } from 'vue'
import { useDesignStore } from '@/stores'
import { message } from 'ant-design-vue'
import type { Template, Component, CanvasConfig } from '@/types'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const designStore = useDesignStore()
const activeTab = ref('load')
const templates = ref<Template[]>([])
const templateName = ref('')
const templateDescription = ref('')
const storageKey = 'design-templates'
const legacyStorageKey = 'design_templates'

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 加载模板列表
const loadTemplates = () => {
  const saved = localStorage.getItem(storageKey) ?? localStorage.getItem(legacyStorageKey)
  const parsed = saved ? JSON.parse(saved) : []
  templates.value = Array.isArray(parsed)
    ? parsed.map((item: any) => ({
        ...item,
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now()
      }))
    : []
  // 统一迁移到新 key
  localStorage.setItem(storageKey, JSON.stringify(templates.value))
}

// 保存当前模板
const saveCurrentTemplate = () => {
  if (!templateName.value.trim()) {
    message.error('请输入模板名称')
    return
  }

  const template: Template = {
    id: `template_${Date.now()}`,
    name: templateName.value,
    description: templateDescription.value,
    components: JSON.parse(JSON.stringify(designStore.components)),
    canvasConfig: JSON.parse(JSON.stringify(designStore.canvasConfig)),
    createdAt: Date.now(),
    updatedAt: Date.now()
  }

  templates.value.push(template)
  localStorage.setItem(storageKey, JSON.stringify(templates.value))
  
  message.success('模板保存成功')
  templateName.value = ''
  templateDescription.value = ''
  activeTab.value = 'load'
}

// 加载模板
const loadTemplate = (template: Template) => {
  designStore.loadTemplate(template)
  message.success('模板加载成功')
  visible.value = false
}

// 删除模板
const deleteTemplate = (id: string) => {
  templates.value = templates.value.filter(t => t.id !== id)
  localStorage.setItem(storageKey, JSON.stringify(templates.value))
  message.success('模板删除成功')
}

// 获取预览样式
const getPreviewStyle = (component: Component, canvasConfig: CanvasConfig): CSSProperties => {
  return {
    position: 'absolute',
    left: `${(component.x / canvasConfig.width) * 100}%`,
    top: `${(component.y / canvasConfig.height) * 100}%`,
    width: `${(component.width / canvasConfig.width) * 100}%`,
    height: `${(component.height / canvasConfig.height) * 100}%`,
    backgroundColor: getComponentColor(component.type),
    border: '1px solid #ddd',
    borderRadius: '2px'
  }
}

// 获取组件颜色
const getComponentColor = (type: string) => {
  const colors: Record<string, string> = {
    text: '#1890ff',
    image: '#52c41a',
    barcode: '#fa8c16',
    qrcode: '#722ed1',
    table: '#eb2f96',
    line: '#13c2c2',
    rectangle: '#f5222d',
    circle: '#faad14'
  }
  return colors[type] || '#d9d9d9'
}

onMounted(() => {
  loadTemplates()
})
</script>

<style lang="less" scoped>
.template-list {
  max-height: 400px;
  overflow-y: auto;
}

.template-card {
  margin-bottom: 16px;
  
  .template-preview {
    height: 120px;
    background: #f5f5f5;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .preview-canvas {
      width: 80px;
      height: 100px;
      background: white;
      border: 1px solid #ddd;
      position: relative;
      
      .preview-component {
        border-radius: 2px;
      }
    }
  }
}
</style>
