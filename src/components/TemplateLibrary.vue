<template>
  <div class="template-library">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <a-input-search
        v-model:value="searchKeyword"
        placeholder="搜索模板..."
        style="width: 350px"
        @search="handleSearch"
      />
      <a-button @click="refreshTemplates">
        <template #icon><ReloadOutlined /></template>
        刷新
      </a-button>
      <a-button @click="resetTemplates" danger>
        重置模板库
      </a-button>
    </div>

    <!-- 分类标签 -->
    <div class="category-tabs">
      <a-tabs v-model:activeKey="activeCategory" @change="handleCategoryChange" size="small">
        <a-tab-pane key="all" tab="全部模板" />
        <a-tab-pane key="industrial" tab="工业制造" />
        <a-tab-pane key="logistics" tab="物流运输" />
        <a-tab-pane key="retail" tab="零售商贸" />
        <a-tab-pane key="healthcare" tab="医疗健康" />
        <a-tab-pane key="food" tab="食品饮料" />
        <a-tab-pane key="electronics" tab="电子科技" />
        <a-tab-pane key="custom" tab="自定义" />
      </a-tabs>
    </div>

    <!-- 模板网格 -->
    <div class="template-grid" v-if="filteredTemplates.length > 0">
      <div 
        v-for="template in filteredTemplates" 
        :key="template.id"
        class="template-card"
        @click="selectTemplate(template)"
      >
        <div class="template-preview">
          <img 
            v-if="template.thumbnail" 
            :src="template.thumbnail" 
            :alt="template.name"
            class="preview-image"
          />
          <div v-else class="preview-placeholder">
            <AppstoreOutlined style="font-size: 24px; color: #d9d9d9;" />
          </div>
          
          <!-- 标签徽章 -->
          <div class="template-badge">
            <a-tag :color="template.isSystem ? 'blue' : 'green'" size="small">
              {{ template.isSystem ? '系统' : '自定义' }}
            </a-tag>
          </div>
        </div>
        
        <!-- 模板信息 -->
        <div class="template-info">
          <h4 class="template-name" :title="template.name">{{ template.name }}</h4>
          
          <div class="template-meta">
            <span class="meta-item">{{ template.components.length }} 组件</span>
            <span class="meta-item">{{ template.canvasConfig.width }}×{{ template.canvasConfig.height }}mm</span>
          </div>
          
          <!-- 操作按钮 -->
          <div class="template-actions">
            <a-tooltip title="预览模板">
              <a-button type="text" size="small" @click.stop="showPreviewDialog(template)">
                <template #icon><EyeOutlined /></template>
              </a-button>
            </a-tooltip>
            <a-tooltip title="使用模板">
              <a-button type="text" size="small" @click.stop="loadTemplate(template)" class="primary-icon">
                <template #icon><ImportOutlined /></template>
              </a-button>
            </a-tooltip>
            <a-tooltip title="复制模板">
              <a-button type="text" size="small" @click.stop="duplicateTemplate(template)">
                <template #icon><CopyOutlined /></template>
              </a-button>
            </a-tooltip>
            <a-tooltip title="导出JSON" v-if="template.isSystem">
              <a-button type="text" size="small" @click.stop="exportTemplate(template)">
                <template #icon><ExportOutlined /></template>
              </a-button>
            </a-tooltip>
            <a-tooltip title="删除模板" v-if="!template.isSystem">
              <a-button type="text" size="small" @click.stop="deleteTemplate(template)" class="danger-icon">
                <template #icon><DeleteOutlined /></template>
              </a-button>
            </a-tooltip>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <a-empty :description="getEmptyDescription()">
        <template #image>
          <AppstoreOutlined style="font-size: 64px; color: #d9d9d9;" />
        </template>
        <a-button type="primary" @click="createNewTemplate" v-if="activeCategory === 'custom'">
          创建新模板
        </a-button>
      </a-empty>
    </div>

    <!-- 模板预览对话框 -->
    <a-modal
      v-model:open="previewVisible"
      :title="`预览模板: ${selectedPreviewTemplate?.name}`"
      width="800px"
      :footer="null"
    >
      <div v-if="selectedPreviewTemplate" class="template-preview-detail">
        <div class="preview-info">
          <a-descriptions :column="2" size="small">
            <a-descriptions-item label="模板名称">{{ selectedPreviewTemplate.name }}</a-descriptions-item>
            <a-descriptions-item label="分类">{{ getCategoryName(selectedPreviewTemplate.category) }}</a-descriptions-item>
            <a-descriptions-item label="尺寸">
              {{ selectedPreviewTemplate.canvasConfig.width }}×{{ selectedPreviewTemplate.canvasConfig.height }}mm
            </a-descriptions-item>
            <a-descriptions-item label="组件数量">{{ selectedPreviewTemplate.components.length }}</a-descriptions-item>
            <a-descriptions-item label="创建时间">
              {{ new Date(selectedPreviewTemplate.createdAt).toLocaleString() }}
            </a-descriptions-item>
            <a-descriptions-item label="使用次数">{{ selectedPreviewTemplate.usageCount }}</a-descriptions-item>
          </a-descriptions>
        </div>
        
        <div class="preview-variables" v-if="selectedPreviewTemplate.variables.length > 0">
          <h4>支持的变量</h4>
          <a-table 
            :columns="variableColumns" 
            :data-source="selectedPreviewTemplate.variables" 
            :pagination="false"
            size="small"
          />
        </div>
        
        <div class="preview-actions">
          <a-space>
            <a-button type="primary" @click="loadTemplate(selectedPreviewTemplate)">
              使用此模板
            </a-button>
            <a-button @click="exportTemplate(selectedPreviewTemplate)">
              导出JSON
            </a-button>
            <a-button @click="previewVisible = false">
              关闭
            </a-button>
          </a-space>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
  AppstoreOutlined,
  ReloadOutlined,
  EyeOutlined,
  ImportOutlined,
  CopyOutlined,
  ExportOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { templateManager } from '@/utils/templateManager'
import type { Template, TemplateCategory } from '@/types'

// Props
interface Props {
  onClose?: () => void
  onTemplateSelect?: (template: Template) => void
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'close': []
  'template-select': [template: Template]
}>()

// 响应式数据
const activeCategory = ref<string>('all')
const searchKeyword = ref('')
const templates = ref<Template[]>([])
const previewVisible = ref(false)
const selectedPreviewTemplate = ref<Template | null>(null)

// 变量表格列定义
const variableColumns = [
  { title: '变量名', dataIndex: 'key', key: 'key' },
  { title: '显示名称', dataIndex: 'name', key: 'name' },
  { title: '类型', dataIndex: 'type', key: 'type' },
  { title: '必填', dataIndex: 'required', key: 'required', 
    customRender: ({ text }: any) => text ? '是' : '否' },
  { title: '默认值', dataIndex: 'defaultValue', key: 'defaultValue' }
]

// 计算属性
const filteredTemplates = computed(() => {
  let filtered = templates.value

  // 按分类过滤
  if (activeCategory.value !== 'all') {
    filtered = filtered.filter(t => t.category === activeCategory.value)
  }

  // 按关键词过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(t => 
      t.name.toLowerCase().includes(keyword) ||
      (t.description && t.description.toLowerCase().includes(keyword))
    )
  }

  // 按系统模板优先排序
  return filtered.sort((a, b) => {
    if (a.isSystem && !b.isSystem) return -1
    if (!a.isSystem && b.isSystem) return 1
    return b.updatedAt - a.updatedAt
  })
})

// 方法
const refreshTemplates = () => {
  templates.value = templateManager.getTemplates()
}

const resetTemplates = () => {
  templateManager.resetTemplateLibrary()
  refreshTemplates()
  message.success('模板库已重置，预设模板已重新创建')
}

const handleCategoryChange = (activeKey: string | number) => {
  activeCategory.value = String(activeKey)
}

const handleSearch = () => {
  // 搜索逻辑已在计算属性中处理
}

// 选择模板
const selectTemplate = (template: Template) => {
  // 直接加载模板到画布
  loadTemplate(template)
}

const loadTemplate = (template: Template) => {
  // 记录使用次数
  templateManager.recordUsage(template.id)
  
  // 只使用 emit 事件，避免重复调用
  emit('template-select', template)
  
  // 关闭预览对话框
  previewVisible.value = false
  // 不在这里显示提示，由父组件统一处理
}

const showPreviewDialog = (template: Template) => {
  selectedPreviewTemplate.value = template
  previewVisible.value = true
}

const duplicateTemplate = (template: Template) => {
  const newTemplate = templateManager.duplicateTemplate(template.id, `${template.name} - 副本`)
  if (newTemplate) {
    refreshTemplates()
    message.success(`模板 "${newTemplate.name}" 复制成功`)
  } else {
    message.error('复制模板失败')
  }
}

const exportTemplate = (template: Template) => {
  try {
    const exportData = {
      template,
      exportedAt: Date.now(),
      version: '1.0.0'
    }
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${template.name.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    message.success(`模板 "${template.name}" 导出成功`)
  } catch (error) {
    message.error('导出模板失败: ' + (error as Error).message)
  }
}

const deleteTemplate = (template: Template) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除模板 "${template.name}" 吗？此操作不可撤销。`,
    okText: '确认删除',
    okType: 'danger',
    cancelText: '取消',
    onOk() {
      templateManager.deleteTemplate(template.id)
      refreshTemplates()
      message.success(`模板 "${template.name}" 已删除`)
    }
  })
}

const createNewTemplate = () => {
  emit('close')
  props.onClose?.()
  message.info('请在设计器中创建新模板，然后保存到模板库')
}

const getCategoryName = (category: TemplateCategory): string => {
  const nameMap: Record<TemplateCategory, string> = {
    industrial: '工业标签',
    logistics: '物流标签',
    retail: '零售标签',
    healthcare: '医疗标签',
    food: '食品标签',
    electronics: '电子标签',
    receiving: '收货标签',
    shipping: '发货标签',
    inventory: '库存标签',
    product: '产品标签',
    asset: '资产标签',
    custom: '自定义'
  }
  return nameMap[category] || category
}

const getEmptyDescription = (): string => {
  if (activeCategory.value === 'all') {
    return '暂无模板，请先创建一些模板'
  } else if (activeCategory.value === 'custom') {
    return '暂无自定义模板，开始创建你的第一个模板吧'
  } else {
    return `暂无${getCategoryName(activeCategory.value as TemplateCategory)}模板`
  }
}

// 初始化
onMounted(() => {
  refreshTemplates()
  
  // 生成缩略图
  templates.value.forEach(template => {
    if (!template.thumbnail) {
      template.thumbnail = templateManager.generateThumbnail(template)
    }
  })
})
</script>

<style scoped lang="less">
.template-library {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;

  .search-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .category-tabs {
    margin-bottom: 16px;
    
    :deep(.ant-tabs) {
      margin-bottom: 0;
      
      .ant-tabs-nav {
        margin-bottom: 0;
      }
    }
  }

  .template-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px; // 从12px减少到8px
    overflow-y: auto;
    flex: 1;
    padding: 2px; // 为悬浮效果预留空间

    .template-card {
      background: #fff;
      border-radius: 6px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      border: 1px solid #f0f0f0;
      position: relative; // 确保z-index生效
      height: 220px; // 设置固定高度为220px
      display: flex;
      flex-direction: column;

      &:hover {
        transform: translateY(-2px); // 增加向上移动距离
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        border-color: #1890ff;
        z-index: 10; // 提升层级，避免被其他卡片遮挡
      }

      .template-preview {
        position: relative;
        height: 130px; // 预览区域高度调整 (130/220 ≈ 59%)
        background: #fafafa;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        flex-shrink: 0; // 防止被压缩

        .preview-image {
          max-width: 90%;
          max-height: 90%;
          object-fit: contain;
        }

        .preview-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          color: #d9d9d9;
        }

        .template-badge {
          position: absolute;
          top: 6px;
          right: 6px;
          z-index: 2;
        }
      }

      .template-info {
        padding: 8px 10px; // 增加内边距
        height: 90px; // 信息区域高度调整 (90/220 ≈ 41%)
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        flex-shrink: 0;

        .template-name {
          margin: 0 0 6px 0; // 增加底部边距
          font-size: 14px; // 增加字体大小
          font-weight: 600;
          color: #262626;
          line-height: 1.4; // 增加行高
          height: 20px; // 设置固定高度
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .template-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px; // 增加底部边距

          .meta-item {
            font-size: 11px;
            color: #8c8c8c;
          }
        }

        .template-actions {
          display: flex;
          justify-content: flex-end; // 按钮靠右对齐
          gap: 6px;

          .ant-btn {
            &.ant-btn-sm {
              width: 24px; // 恢复合适的按钮尺寸
              height: 24px;
              min-width: 24px;
              padding: 0;
              display: flex;
              align-items: center;
              justify-content: center;
              border: none;
              background: transparent;
              box-shadow: none;
              
              &:hover {
                background: rgba(0, 0, 0, 0.04);
              }
              
              .anticon {
                font-size: 14px; // 稍微增大图标尺寸
                color: #666;
              }
            }
            
            &.primary-icon {
              .anticon {
                color: #1890ff;
              }
              
              &:hover {
                background: rgba(24, 144, 255, 0.1);
              }
            }
            
            &.danger-icon {
              .anticon {
                color: #ff4d4f;
              }
              
              &:hover {
                background: rgba(255, 77, 79, 0.1);
              }
            }
          }
        }
      }
    }
  }

  .empty-state {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 200px;
  }

  .template-preview-detail {
    .preview-info {
      margin-bottom: 16px;
    }

    .preview-variables {
      margin-bottom: 16px;

      h4 {
        margin-bottom: 8px;
        font-size: 14px;
        font-weight: 600;
      }
    }

    .preview-actions {
      text-align: center;
      padding-top: 16px;
      border-top: 1px solid #f0f0f0;
    }
  }
}

:deep(.danger-item) {
  color: #ff4d4f !important;
  
  &:hover {
    background-color: #fff2f0 !important;
  }
}
</style>