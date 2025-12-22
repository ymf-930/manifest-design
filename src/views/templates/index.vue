<template>
  <div class="templates-page">
    <a-card title="模板管理">
      <template #extra>
        <a-space>
          <a-upload
            :show-upload-list="false"
            :before-upload="handleImportTemplate"
            accept=".json"
          >
            <a-button>
              <UploadOutlined />
              导入模板
            </a-button>
          </a-upload>
          <a-button type="primary" @click="showSaveDialog">
            <PlusOutlined />
            保存当前为模板
          </a-button>
        </a-space>
      </template>

      <div class="template-grid">
        <div
          v-for="template in templates"
          :key="template.id"
          class="template-card"
        >
          <div class="template-preview">
            <div class="preview-content">
              <div class="template-info">
                <h4>{{ template.name }}</h4>
                <p>{{ formatDate(template.updateTime) }}</p>
                <p>{{ template.data.length }} 个组件</p>
              </div>
            </div>
          </div>
          <div class="template-actions">
            <a-button size="small" @click="loadTemplate(template.id)">
              加载
            </a-button>
            <a-button size="small" @click="exportTemplate(template.id)">
              导出
            </a-button>
            <a-button 
              size="small" 
              danger 
              @click="deleteTemplate(template.id)"
              :disabled="template.id === 'default_template'"
            >
              删除
            </a-button>
          </div>
        </div>
      </div>
    </a-card>

    <!-- 保存模板对话框 -->
    <a-modal
      v-model:open="saveDialogVisible"
      title="保存为模板"
      @ok="handleSaveTemplate"
      ok-text="确定"
      cancel-text="取消"
    >
      <a-form layout="vertical">
        <a-form-item label="模板名称" required>
          <a-input
            v-model:value="templateName"
            placeholder="请输入模板名称"
            @press-enter="handleSaveTemplate"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTemplateManager } from '@/composables/useTemplateManager'
import { PlusOutlined, UploadOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const router = useRouter()
const {
  templates,
  loadTemplates,
  saveCurrentAsTemplate,
  loadTemplate: loadTemplateById,
  deleteTemplate: deleteTemplateById,
  exportTemplate,
  importTemplate
} = useTemplateManager()

const saveDialogVisible = ref(false)
const templateName = ref('')

onMounted(() => {
  loadTemplates()
})

// 显示保存对话框
const showSaveDialog = () => {
  templateName.value = ''
  saveDialogVisible.value = true
}

// 保存模板
const handleSaveTemplate = () => {
  if (saveCurrentAsTemplate(templateName.value)) {
    saveDialogVisible.value = false
    templateName.value = ''
  }
}

// 加载模板
const loadTemplate = (templateId: string) => {
  if (loadTemplateById(templateId)) {
    router.push('/design')
  }
}

// 删除模板
const deleteTemplate = (templateId: string) => {
  deleteTemplateById(templateId)
}

// 导入模板
const handleImportTemplate = (file: File) => {
  importTemplate(file)
  return false // 阻止自动上传
}

// 格式化日期
const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleDateString()
}
</script>

<style lang="less" scoped>
.templates-page {
  padding: 24px;
  
  .template-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    margin-top: 16px;
  }
  
  .template-card {
    border: 1px solid @border-color;
    border-radius: @border-radius-base;
    overflow: hidden;
    transition: all 0.2s;
    
    &:hover {
      box-shadow: @box-shadow-card;
    }
    
    .template-preview {
      height: 160px;
      background: @background-color-light;
      display: flex;
      align-items: center;
      justify-content: center;
      
      .preview-content {
        text-align: center;
        
        .template-info {
          h4 {
            margin: 0 0 8px 0;
            font-size: 16px;
            font-weight: 500;
          }
          
          p {
            margin: 4px 0;
            color: @text-color-secondary;
            font-size: 12px;
          }
        }
      }
    }
    
    .template-actions {
      padding: 12px;
      display: flex;
      gap: 8px;
      justify-content: center;
    }
  }
}
</style>