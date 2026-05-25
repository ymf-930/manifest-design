<template>
  <div class="date-property-editor">
    <a-form layout="vertical" size="small">
      <!-- 日期值 -->
      <a-form-item label="日期值">
        <a-input
          v-model:value="localComponent.dateValue"
          placeholder="YYYY-MM-DD 或 ${变量名}"
          @change="updateComponent"
        />
        <div class="form-help">
          支持固定日期（如：2024-12-19）或变量（如：${currentDate}）
        </div>
      </a-form-item>

      <!-- 日期格式 -->
      <a-form-item label="日期格式">
        <a-select
          v-model:value="localComponent.dateFormat"
          @change="updateComponent"
        >
          <a-select-option value="YYYY-MM-DD">2024-12-19</a-select-option>
          <a-select-option value="YYYY/MM/DD">2024/12/19</a-select-option>
          <a-select-option value="MM/DD/YYYY">12/19/2024</a-select-option>
          <a-select-option value="DD/MM/YYYY">19/12/2024</a-select-option>
          <a-select-option value="YYYY年MM月DD日">2024年12月19日</a-select-option>
          <a-select-option value="MM月DD日">12月19日</a-select-option>
          <a-select-option value="YYYY-MM-DD HH:mm">2024-12-19 14:30</a-select-option>
          <a-select-option value="YYYY-MM-DD HH:mm:ss">2024-12-19 14:30:25</a-select-option>
        </a-select>
      </a-form-item>

      <!-- 字体设置 -->
      <a-row :gutter="8">
        <a-col :span="12">
          <a-form-item label="字体大小">
            <a-input-number
              v-model:value="localComponent.fontSize"
              :min="1"
              :max="50"
              :step="0.5"
              addon-after="mm"
              @change="updateComponent"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="字体">
            <a-select
              v-model:value="localComponent.fontFamily"
              @change="updateComponent"
            >
              <a-select-option value="Microsoft YaHei, Arial">微软雅黑</a-select-option>
              <a-select-option value="SimSun, serif">宋体</a-select-option>
              <a-select-option value="SimHei, sans-serif">黑体</a-select-option>
              <a-select-option value="Arial, sans-serif">Arial</a-select-option>
              <a-select-option value="Times New Roman, serif">Times New Roman</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <!-- 文本对齐 -->
      <a-form-item label="文本对齐">
        <a-radio-group
          v-model:value="localComponent.textAlign"
          @change="updateComponent"
        >
          <a-radio-button value="left">左对齐</a-radio-button>
          <a-radio-button value="center">居中</a-radio-button>
          <a-radio-button value="right">右对齐</a-radio-button>
        </a-radio-group>
      </a-form-item>

      <!-- 颜色设置 -->
      <a-form-item label="文字颜色">
        <div class="color-input-group">
          <input
            type="color"
            v-model="localComponent.textColor"
            @change="updateComponent"
            class="color-picker"
          />
          <a-input
            v-model:value="localComponent.textColor"
            placeholder="#000000"
            @change="updateComponent"
          />
        </div>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useDesignStore } from '@/stores'

interface Props {
  component: any
}

const props = defineProps<Props>()
const designStore = useDesignStore()

// 本地组件数据
const localComponent = ref({
  dateValue: '',
  dateFormat: 'YYYY-MM-DD',
  fontSize: 6,
  fontFamily: 'Microsoft YaHei, Arial',
  fontWeight: 'normal',
  textAlign: 'left',
  textColor: '#000000',
  backgroundColor: 'transparent',
  borderWidth: 0,
  borderColor: '#000000',
  borderRadius: 0
})

// 初始化本地组件数据
const initLocalComponent = () => {
  if (props.component) {
    try {
      localComponent.value = {
        dateValue: props.component.dateValue || new Date().toISOString().split('T')[0],
        dateFormat: props.component.dateFormat || 'YYYY-MM-DD',
        fontSize: props.component.fontSize || 6,
        fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
        fontWeight: props.component.fontWeight || 'normal',
        textAlign: props.component.textAlign || 'left',
        textColor: props.component.textColor || '#000000',
        backgroundColor: props.component.backgroundColor || 'transparent',
        borderWidth: props.component.borderWidth || 0,
        borderColor: props.component.borderColor || '#000000',
        borderRadius: props.component.borderRadius || 0
      }
    } catch (error) {
      console.warn('初始化日期组件数据失败:', error)
    }
  }
}

// 监听组件变化
watch(() => props.component, (newComponent) => {
  if (newComponent) {
    initLocalComponent()
  }
}, { immediate: true })

// 更新组件
const updateComponent = () => {
  try {
    if (props.component && props.component.id) {
      designStore.updateComponent(props.component.id, { ...localComponent.value })
    }
  } catch (error) {
    console.warn('更新日期组件失败:', error)
  }
}
</script>

<style lang="less" scoped>
.date-property-editor {
  .color-input-group {
    display: flex;
    gap: 8px;
    align-items: center;
    
    .color-picker {
      width: 32px;
      height: 32px;
      border: 1px solid @border-color;
      border-radius: @border-radius-base;
      cursor: pointer;
      
      &::-webkit-color-swatch-wrapper {
        padding: 0;
      }
      
      &::-webkit-color-swatch {
        border: none;
        border-radius: calc(@border-radius-base - 1px);
      }
    }
  }
  
  .form-help {
    font-size: 11px;
    color: @text-color-secondary;
    margin-top: 4px;
    line-height: 1.3;
  }
}
</style>