<template>
  <div class="variable-panel">
    <div class="variable-header">
      <span>模板变量</span>
      <div class="header-actions">
        <a-button size="small" type="primary" @click="showAddDialog = true">
          <template #icon><PlusOutlined /></template>
          添加变量
        </a-button>
        <a-dropdown>
          <template #overlay>
            <a-menu @click="handleMenuClick">
              <a-menu-item key="export">
                <ExportOutlined />
                导出变量
              </a-menu-item>
              <a-menu-item key="import">
                <ImportOutlined />
                导入变量
              </a-menu-item>
            </a-menu>
          </template>
          <a-button size="small">
            <MoreOutlined />
          </a-button>
        </a-dropdown>
      </div>
    </div>
    
    <div class="variable-list">
      <div 
        v-for="variable in variables" 
        :key="variable.name"
        class="variable-item"
      >
        <div class="variable-header">
          <div class="variable-info">
            <div class="variable-name-row">
              <span class="variable-name">${{ variable.name }}</span>
              <a-tag :color="getTypeColor(variable.type)" size="small" class="type-tag">
                {{ getTypeName(variable.type) }}
              </a-tag>
            </div>
            <div class="variable-desc">{{ variable.description }}</div>
          </div>
          <div class="variable-actions">
            <a-button 
              size="small" 
              type="text" 
              danger
              class="delete-btn"
              @click="removeVariable(variable.name)"
            >
              <DeleteOutlined />
            </a-button>
          </div>
        </div>
        
        <div class="variable-value">
          <a-input
            v-if="variable.type === 'text'"
            v-model:value="variable.value"
            size="small"
            @change="onVariableChange"
          />
          <a-input
            v-else-if="variable.type === 'number'"
            v-model:value="variable.value"
            size="small"
            type="number"
            @change="onVariableChange"
          />
          <a-input
            v-else-if="variable.type === 'date'"
            v-model:value="variable.value"
            size="small"
            placeholder="YYYY-MM-DD"
            @change="onVariableChange"
          />
        </div>
      </div>
    </div>

    <!-- 添加变量对话框 -->
    <a-modal
      v-model:open="showAddDialog"
      title="添加变量"
      @ok="addNewVariable"
      ok-text="确定"
      cancel-text="取消"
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
            <a-select-option 
              v-for="type in VARIABLE_TYPE_OPTIONS" 
              :key="type.value" 
              :value="type.value"
            >
              {{ type.label }}
            </a-select-option>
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
import { VARIABLE_TYPE_OPTIONS } from '@/constants'
import { useDesignStore } from '@/stores'
import {
  PlusOutlined,
  DeleteOutlined,
  ExportOutlined,
  ImportOutlined,
  MoreOutlined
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
const newVariable = ref<Variable>({
  name: '',
  value: '',
  type: 'text',
  description: ''
})

// 防止响应式警告的初始化
const initializeNewVariable = () => {
  return {
    name: '',
    value: '',
    type: 'text' as const,
    description: ''
  }
}

// 获取类型颜色
const getTypeColor = (type: string) => {
  const colorMap = {
    text: 'blue',
    number: 'green',
    date: 'orange'
  }
  return colorMap[type as keyof typeof colorMap] || 'default'
}

// 获取类型名称
const getTypeName = (type: string) => {
  const nameMap = {
    text: '文本',
    number: '数字',
    date: '日期'
  }
  return nameMap[type as keyof typeof nameMap] || type
}

// 变量值改变
const onVariableChange = () => {
  try {
    // 变量值改变时的处理逻辑
    console.log('变量值已更新')
  } catch (error) {
    console.warn('变量更新失败:', error)
  }
}

// 更新预览
const updatePreview = () => {
  try {
    const previewComponents = previewWithVariables()
    // 这里需要临时更新组件显示，但不修改原始数据
    // 可以通过事件或者临时状态来实现
  } catch (error) {
    console.warn('预览更新失败:', error)
  }
}

// 添加新变量
const addNewVariable = () => {
  try {
    if (newVariable.value.name && newVariable.value.value) {
      addVariable({ ...newVariable.value })
      newVariable.value = initializeNewVariable()
      showAddDialog.value = false
    }
  } catch (error) {
    console.warn('添加变量失败:', error)
  }
}

// 处理菜单点击
const handleMenuClick = (info: any) => {
  const key = info.key.toString()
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
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .ant-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        
        &:not(.ant-btn-primary) {
          color: @text-color-secondary;
          border-color: @border-color-light;
          
          &:hover {
            color: @primary-color;
            border-color: @primary-color;
          }
        }
      }
    }
  }
  
  .variable-list {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding-bottom: 16px; // 确保最后一项有足够的间距
  }
  
  .variable-item {
    padding: 12px;
    margin-bottom: 12px;
    border: 1px solid @border-color-light;
    border-radius: @border-radius-base;
    background: #fafafa;
    transition: all 0.2s ease;
    
    &:hover {
      border-color: @primary-color;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      
      .variable-actions .delete-btn {
        opacity: 1;
      }
    }
    
    .variable-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
      
      .variable-info {
        flex: 1;
        
        .variable-name-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
          
          .variable-name {
            font-family: 'Courier New', monospace;
            font-weight: 600;
            color: @primary-color;
            font-size: 13px;
            line-height: 1.2;
          }
          
          .type-tag {
            font-size: 10px;
            padding: 1px 6px;
            border-radius: 10px;
            line-height: 1.2;
          }
        }
        
        .variable-desc {
          font-size: 11px;
          color: @text-color-secondary;
          line-height: 1.3;
        }
      }
      
      .variable-actions {
        flex-shrink: 0;
        margin-left: 8px;
        
        .delete-btn {
          opacity: 0.6;
          transition: all 0.2s ease;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          
          &:hover {
            opacity: 1;
            background-color: #fff2f0;
          }
        }
      }
    }
    
    .variable-value {
      :deep(.ant-input) {
        border-radius: 6px;
        border-color: #e1e5e9;
        
        &:focus, &:hover {
          border-color: @primary-color;
        }
      }
    }
  }
}
</style>