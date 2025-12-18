<template>
  <div class="variable-panel">
    <div class="variable-header">
      <span>模板变量</span>
      <a-button size="small" type="primary" @click="showAddDialog = true">
        <template #icon><PlusOutlined /></template>
        添加
      </a-button>
    </div>
    
    <div class="variable-list">
      <div 
        v-for="variable in variables" 
        :key="variable.name"
        class="variable-item"
      >
        <div class="variable-info">
          <div class="variable-name">${{ variable.name }}</div>
          <div class="variable-desc">{{ variable.description }}</div>
        </div>
        
        <div class="variable-value">
          <a-input
            v-if="variable.type === 'text'"
            v-model:value="variable.value"
            size="small"
            @change="onVariableChange"
          />
          <a-input-number
            v-else-if="variable.type === 'number'"
            v-model:value="variable.value"
            size="small"
            @change="onVariableChange"
          />
          <a-date-picker
            v-else-if="variable.type === 'date'"
            v-model:value="variable.value"
            size="small"
            format="YYYY-MM-DD"
            @change="onVariableChange"
          />
        </div>
        
        <div class="variable-actions">
          <a-button 
            size="small" 
            type="text" 
            danger
            @click="removeVariable(variable.name)"
          >
            <DeleteOutlined />
          </a-button>
        </div>
      </div>
    </div>
    
    <div class="variable-footer">
      <a-space>
        <a-button size="small" @click="togglePreview">
          <template #icon><EyeOutlined /></template>
          {{ isPreview ? '编辑模式' : '预览模式' }}
        </a-button>
        <a-dropdown>
          <template #overlay>
            <a-menu @click="handleMenuClick">
              <a-menu-item key="export">导出变量</a-menu-item>
              <a-menu-item key="import">导入变量</a-menu-item>
            </a-menu>
          </template>
          <a-button size="small">
            更多 <DownOutlined />
          </a-button>
        </a-dropdown>
      </a-space>
    </div>

    <!-- 添加变量对话框 -->
    <a-modal
      v-model:open="showAddDialog"
      title="添加变量"
      @ok="addNewVariable"
    >
      <a-form layout="vertical">
        <a-form-item label="变量名" required>
          <a-input 
            v-model:value="newVariable.name" 
            placeholder="请输入变量名（英文）"
          />
        </a-form-item>
        <a-form-item label="变量类型" required>
          <a-select v-model:value="newVariable.type">
            <a-select-option value="text">文本</a-select-option>
            <a-select-option value="number">数字</a-select-option>
            <a-select-option value="date">日期</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="默认值" required>
          <a-input 
            v-model:value="newVariable.value" 
            placeholder="请输入默认值"
          />
        </a-form-item>
        <a-form-item label="描述">
          <a-input 
            v-model:value="newVariable.description" 
            placeholder="请输入变量描述"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useVariables, type Variable } from '@/composables/useVariables'
import { useDesignStore } from '@/stores'
import {
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  DownOutlined
} from '@ant-design/icons-vue'

const designStore = useDesignStore()
const {
  variables,
  addVariable,
  removeVariable,
  previewWithVariables,
  exportVariables,
  importVariables
} = useVariables()

const showAddDialog = ref(false)
const isPreview = ref(false)
const newVariable = ref<Variable>({
  name: '',
  value: '',
  type: 'text',
  description: ''
})

// 变量值改变
const onVariableChange = () => {
  if (isPreview.value) {
    // 在预览模式下，实时更新组件显示
    updatePreview()
  }
}

// 切换预览模式
const togglePreview = () => {
  isPreview.value = !isPreview.value
  if (isPreview.value) {
    updatePreview()
  } else {
    // 恢复原始组件
    // 这里可以保存原始状态并恢复
  }
}

// 更新预览
const updatePreview = () => {
  const previewComponents = previewWithVariables()
  // 这里需要临时更新组件显示，但不修改原始数据
  // 可以通过事件或者临时状态来实现
}

// 添加新变量
const addNewVariable = () => {
  if (newVariable.value.name && newVariable.value.value) {
    addVariable({ ...newVariable.value })
    newVariable.value = {
      name: '',
      value: '',
      type: 'text',
      description: ''
    }
    showAddDialog.value = false
  }
}

// 处理菜单点击
const handleMenuClick = ({ key }: { key: string }) => {
  switch (key) {
    case 'export':
      exportVariableConfig()
      break
    case 'import':
      importVariableConfig()
      break
  }
}

// 导出变量配置
const exportVariableConfig = () => {
  const config = exportVariables()
  const blob = new Blob([config], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `variables_${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

// 导入变量配置
const importVariableConfig = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        importVariables(content)
      }
      reader.readAsText(file)
    }
  }
  input.click()
}
</script>

<style lang="less" scoped>
.variable-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  
  .variable-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid @border-color-light;
    margin-bottom: 8px;
    font-weight: 500;
  }
  
  .variable-list {
    flex: 1;
    overflow-y: auto;
  }
  
  .variable-item {
    padding: 8px;
    margin-bottom: 8px;
    border: 1px solid @border-color-light;
    border-radius: @border-radius-base;
    
    .variable-info {
      margin-bottom: 8px;
      
      .variable-name {
        font-family: 'Courier New', monospace;
        font-weight: 500;
        color: @primary-color;
        font-size: 12px;
      }
      
      .variable-desc {
        font-size: 11px;
        color: @text-color-secondary;
        margin-top: 2px;
      }
    }
    
    .variable-value {
      margin-bottom: 8px;
    }
    
    .variable-actions {
      text-align: right;
    }
  }
  
  .variable-footer {
    padding: 8px 0;
    border-top: 1px solid @border-color-light;
  }
}
</style>