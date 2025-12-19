<template>
  <div class="input-property-editor">
    <a-form layout="vertical" size="small">
      <!-- 输入框内容 -->
      <a-form-item label="输入框内容">
        <a-input
          v-model:value="component.content"
          placeholder="输入默认内容"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <a-form-item label="占位符">
        <a-input
          v-model:value="component.placeholder"
          placeholder="输入占位符文字"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <!-- 标签设置 -->
      <a-form-item label="标签设置">
        <a-checkbox 
          v-model:checked="component.showLabel"
          @change="handleUpdate"
          style="margin-bottom: 8px;"
        >
          显示标签
        </a-checkbox>
        
        <template v-if="component.showLabel">
          <a-input
            v-model:value="component.label"
            placeholder="输入标签文字"
            @change="handleUpdate"
            style="margin-bottom: 8px;"
          />
          
          <div class="control-group">
            <label class="control-label">标签位置</label>
            <a-radio-group 
              v-model:value="component.labelPosition" 
              size="small"
              @change="handleUpdate"
            >
              <a-radio-button value="top">上方</a-radio-button>
              <a-radio-button value="left">左侧</a-radio-button>
            </a-radio-group>
          </div>
        </template>
      </a-form-item>
      
      <!-- 标签样式 -->
      <template v-if="component.showLabel">
        <a-form-item label="标签样式">
          <a-row :gutter="8" style="margin-bottom: 8px;">
            <a-col :span="12">
              <label class="control-label">字体大小</label>
              <a-input-number
                v-model:value="component.labelFontSize"
                :min="1"
                :max="50"
                :step="0.5"
                addon-after="mm"
                size="small"
                style="width: 100%;"
                @change="handleUpdate"
              />
            </a-col>
            <a-col :span="12">
              <label class="control-label">字体</label>
              <a-select
                v-model:value="component.labelFontFamily"
                size="small"
                style="width: 100%;"
                @change="handleUpdate"
              >
                <a-select-option value="Microsoft YaHei, Arial">微软雅黑</a-select-option>
                <a-select-option value="SimSun, serif">宋体</a-select-option>
                <a-select-option value="SimHei, sans-serif">黑体</a-select-option>
                <a-select-option value="KaiTi, serif">楷体</a-select-option>
                <a-select-option value="Arial, sans-serif">Arial</a-select-option>
              </a-select>
            </a-col>
          </a-row>
          
          <div class="control-group">
            <label class="control-label">颜色</label>
            <input
              type="color"
              v-model="component.labelColor"
              @change="handleUpdate"
              style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
            />
          </div>
        </a-form-item>
        
        <a-form-item :label="component.labelPosition === 'left' ? '标签间距' : '标签间距'">
          <a-slider
            v-model:value="component.labelMargin"
            :min="0"
            :max="2"
            :step="0.1"
            @change="handleUpdate"
          />
        </a-form-item>
        
        <a-form-item v-if="component.labelPosition === 'left'" label="标签宽度">
          <a-input-number
            v-model:value="component.labelWidth"
            :min="2"
            :max="15"
            :step="0.5"
            size="small"
            style="width: 100%;"
            @change="handleUpdate"
          />
        </a-form-item>
      </template>
      
      <!-- 输入框样式 -->
      <a-form-item label="输入框样式">
        <a-row :gutter="8" style="margin-bottom: 8px;">
          <a-col :span="12">
            <label class="control-label">字体大小</label>
            <a-input-number
              v-model:value="component.fontSize"
              :min="1"
              :max="50"
              :step="0.5"
              addon-after="mm"
              size="small"
              style="width: 100%;"
              @change="handleUpdate"
            />
          </a-col>
          <a-col :span="12">
            <label class="control-label">字体</label>
            <a-select
              v-model:value="component.fontFamily"
              size="small"
              style="width: 100%;"
              @change="handleUpdate"
            >
              <a-select-option value="Microsoft YaHei, Arial">微软雅黑</a-select-option>
              <a-select-option value="SimSun, serif">宋体</a-select-option>
              <a-select-option value="SimHei, sans-serif">黑体</a-select-option>
              <a-select-option value="KaiTi, serif">楷体</a-select-option>
              <a-select-option value="Arial, sans-serif">Arial</a-select-option>
            </a-select>
          </a-col>
        </a-row>
        
        <div class="control-group" style="margin-bottom: 8px;">
          <label class="control-label">文字颜色</label>
          <input
            type="color"
            v-model="component.color"
            @change="handleUpdate"
            style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
          />
        </div>
        
        <div class="control-group">
          <label class="control-label">文字对齐</label>
          <a-radio-group 
            v-model:value="component.textAlign" 
            size="small"
            @change="handleUpdate"
          >
            <a-radio-button value="left">左对齐</a-radio-button>
            <a-radio-button value="center">居中</a-radio-button>
            <a-radio-button value="right">右对齐</a-radio-button>
          </a-radio-group>
        </div>
      </a-form-item>
      
      <!-- 下划线样式 -->
      <a-form-item label="下划线样式">
        <div class="inline-controls" style="margin-bottom: 8px;">
          <div class="control-group">
            <label class="control-label">线条宽度</label>
            <a-input-number
              v-model:value="component.borderWidth"
              :min="0.1"
              :max="1"
              :step="0.1"
              size="small"
              style="width: 120px;"
              @change="handleUpdate"
            />
          </div>
          <div class="control-group">
            <label class="control-label">线条颜色</label>
            <input
              type="color"
              v-model="component.borderColor"
              @change="handleUpdate"
              style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
            />
          </div>
        </div>
      </a-form-item>
      
      <!-- 背景和内边距 -->
      <a-form-item label="背景颜色">
        <input
          type="color"
          v-model="component.backgroundColor"
          @change="handleUpdate"
          style="width: 100%; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
        />
      </a-form-item>
      
      <a-form-item label="内边距">
        <a-slider
          v-model:value="component.padding"
          :min="0"
          :max="2"
          :step="0.1"
          @change="handleUpdate"
        />
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
interface Props {
  component: any
}

interface Emits {
  (e: 'update'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const handleUpdate = () => {
  emit('update')
}
</script>

<style lang="less" scoped>
.input-property-editor {
  :deep(.ant-form-item) {
    margin-bottom: 12px;
  }
  
  :deep(.ant-form-item-label) {
    > label {
      font-size: 12px;
      font-weight: 500;
      color: @text-color-secondary;
    }
  }
  
  .inline-controls {
    display: flex;
    align-items: flex-end;
    gap: 16px;
    flex-wrap: wrap;
  }
  
  .control-group {
    display: flex;
    flex-direction: column;
    
    .control-label {
      font-size: 12px;
      font-weight: 500;
      color: @text-color-secondary;
      margin-bottom: 4px;
      line-height: 22px;
      height: 22px;
    }
  }
  
  :deep(input[type="color"]) {
    cursor: pointer;
    transition: border-color 0.2s;
    
    &:hover {
      border-color: @primary-color;
    }
  }
}
</style>