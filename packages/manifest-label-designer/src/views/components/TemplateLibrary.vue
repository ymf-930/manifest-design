<template>
  <div class="template-library">
    <div class="library-header">
      <a-tabs v-model:activeKey="activeCategory" @change="handleCategoryChange">
        <a-tab-pane v-for="category in categories" :key="category" :tab="category" />
      </a-tabs>
    </div>

    <div class="template-grid">
      <div 
        v-for="template in currentTemplates" 
        :key="template.id"
        class="template-card"
        @click="loadTemplate(template.id)"
      >
        <div class="template-preview">
          <div class="preview-placeholder">
            <AppstoreOutlined />
          </div>
        </div>
        <div class="template-info">
          <h4 class="template-name">{{ template.name }}</h4>
          <p class="template-description">{{ template.description }}</p>
          <div class="template-actions">
            <a-button type="primary" size="small" @click.stop="loadTemplate(template.id)">
              使用模板
            </a-button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="currentTemplates.length === 0" class="empty-state">
      <a-empty description="该分类下暂无模板" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { AppstoreOutlined } from '@ant-design/icons-vue'
import { useTemplatePresets } from '@/composables/useTemplatePresets'
import { message } from 'ant-design-vue'

interface Emits {
  (e: 'close'): void
}

const emit = defineEmits<Emits>()
const { presets, loadPreset, getCategories, getPresetsByCategory } = useTemplatePresets()

const activeCategory = ref('')
const categories = computed(() => getCategories())
const currentTemplates = computed(() => {
  if (!activeCategory.value) return []
  return getPresetsByCategory(activeCategory.value)
})

const handleCategoryChange = (activeKey: string | number) => {
  activeCategory.value = String(activeKey)
}

const loadTemplate = (templateId: string) => {
  const success = loadPreset(templateId)
  if (success) {
    emit('close')
  }
}

onMounted(() => {
  // 默认选择第一个分类
  if (categories.value.length > 0) {
    activeCategory.value = categories.value[0]
  }
})
</script>

<style lang="less" scoped>
.template-library {
  .library-header {
    margin-bottom: 16px;
    border-bottom: 1px solid @border-color-light;
  }

  .template-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
    max-height: 400px;
    overflow-y: auto;
  }

  .template-card {
    border: 1px solid @border-color-light;
    border-radius: @border-radius-base;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      border-color: @primary-color;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .template-preview {
      height: 120px;
      background: @background-color-light;
      display: flex;
      align-items: center;
      justify-content: center;

      .preview-placeholder {
        font-size: 32px;
        color: @text-color-secondary;
      }
    }

    .template-info {
      padding: 12px;

      .template-name {
        margin: 0 0 8px 0;
        font-size: 14px;
        font-weight: 500;
        color: @text-color;
      }

      .template-description {
        margin: 0 0 12px 0;
        font-size: 12px;
        color: @text-color-secondary;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .template-actions {
        display: flex;
        justify-content: flex-end;
      }
    }
  }

  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 200px;
  }
}
</style>