<template>
  <div class="price-property-editor">
    <a-form layout="vertical" size="small">
      <!-- 价格设置 -->
      <a-form-item label="当前价格">
        <a-input
          v-model:value="localComponent.price"
          placeholder="输入价格或变量 ${price}"
          @change="updateComponent"
        />
        <div class="form-help">
          支持数字（如：99.99）或变量（如：${price}）
        </div>
      </a-form-item>

      <!-- 原价设置 -->
      <a-form-item label="原价（可选）">
        <a-input
          v-model:value="localComponent.originalPrice"
          placeholder="输入原价或变量 ${originalPrice}"
          @change="updateComponent"
        />
        <div class="form-help">
          设置原价可显示划线价格和折扣信息
        </div>
      </a-form-item>

      <!-- 货币类型 -->
      <a-form-item label="货币类型">
        <a-select
          v-model:value="localComponent.currency"
          @change="updateComponent"
        >
          <a-select-option value="CNY">人民币 (￥)</a-select-option>
          <a-select-option value="USD">美元 ($)</a-select-option>
          <a-select-option value="EUR">欧元 (€)</a-select-option>
          <a-select-option value="JPY">日元 (¥)</a-select-option>
          <a-select-option value="GBP">英镑 (£)</a-select-option>
        </a-select>
      </a-form-item>

      <!-- 格式设置 -->
      <a-row :gutter="8">
        <a-col :span="12">
          <a-form-item label="小数位数">
            <a-input-number
              v-model:value="localComponent.decimals"
              :min="0"
              :max="4"
              :step="1"
              @change="updateComponent"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="千分位">
            <a-switch
              v-model:checked="localComponent.useThousandSeparator"
              @change="updateComponent"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <!-- 显示选项 -->
      <a-form-item label="显示选项">
        <a-space direction="vertical" style="width: 100%;">
          <a-checkbox
            v-model:checked="localComponent.showOriginalPrice"
            @change="updateComponent"
          >
            显示原价（划线价格）
          </a-checkbox>
          <a-checkbox
            v-model:checked="localComponent.showDiscount"
            @change="updateComponent"
          >
            显示折扣信息
          </a-checkbox>
        </a-space>
      </a-form-item>

      <!-- 折扣格式 -->
      <a-form-item label="折扣格式" v-if="localComponent.showDiscount">
        <a-radio-group
          v-model:value="localComponent.discountFormat"
          @change="updateComponent"
        >
          <a-radio-button value="percent">百分比 (-20%)</a-radio-button>
          <a-radio-button value="amount">金额 (省￥20)</a-radio-button>
        </a-radio-group>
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

      <a-form-item label="字体粗细">
        <a-select
          v-model:value="localComponent.fontWeight"
          @change="updateComponent"
        >
          <a-select-option value="normal">正常</a-select-option>
          <a-select-option value="bold">粗体</a-select-option>
          <a-select-option value="lighter">细体</a-select-option>
        </a-select>
      </a-form-item>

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

      <a-form-item label="背景颜色">
        <div class="color-input-group">
          <input
            type="color"
            v-model="localComponent.backgroundColor"
            @change="updateComponent"
            class="color-picker"
          />
          <a-input
            v-model:value="localComponent.backgroundColor"
            placeholder="transparent"
            @change="updateComponent"
          />
        </div>
      </a-form-item>

      <!-- 边框设置 -->
      <a-form-item label="边框宽度">
        <a-input-number
          v-model:value="localComponent.borderWidth"
          :min="0"
          :max="10"
          :step="0.5"
          addon-after="px"
          @change="updateComponent"
        />
      </a-form-item>

      <a-form-item label="边框颜色" v-if="localComponent.borderWidth > 0">
        <div class="color-input-group">
          <input
            type="color"
            v-model="localComponent.borderColor"
            @change="updateComponent"
            class="color-picker"
          />
          <a-input
            v-model:value="localComponent.borderColor"
            placeholder="#000000"
            @change="updateComponent"
          />
        </div>
      </a-form-item>

      <a-form-item label="圆角" v-if="localComponent.borderWidth > 0">
        <a-input-number
          v-model:value="localComponent.borderRadius"
          :min="0"
          :max="20"
          :step="1"
          addon-after="px"
          @change="updateComponent"
        />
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
  price: '99.99',
  originalPrice: '',
  currency: 'CNY',
  decimals: 2,
  useThousandSeparator: true,
  showOriginalPrice: true,
  showDiscount: true,
  discountFormat: 'percent',
  fontSize: 8,
  fontFamily: 'Microsoft YaHei, Arial',
  fontWeight: 'bold',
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
        price: props.component.price || '99.99',
        originalPrice: props.component.originalPrice || '',
        currency: props.component.currency || 'CNY',
        decimals: props.component.decimals ?? 2,
        useThousandSeparator: props.component.useThousandSeparator !== false,
        showOriginalPrice: props.component.showOriginalPrice !== false,
        showDiscount: props.component.showDiscount !== false,
        discountFormat: props.component.discountFormat || 'percent',
        fontSize: props.component.fontSize || 8,
        fontFamily: props.component.fontFamily || 'Microsoft YaHei, Arial',
        fontWeight: props.component.fontWeight || 'bold',
        textAlign: props.component.textAlign || 'left',
        textColor: props.component.textColor || '#000000',
        backgroundColor: props.component.backgroundColor || 'transparent',
        borderWidth: props.component.borderWidth || 0,
        borderColor: props.component.borderColor || '#000000',
        borderRadius: props.component.borderRadius || 0
      }
    } catch (error) {
      console.warn('初始化价格组件数据失败:', error)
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
    console.warn('更新价格组件失败:', error)
  }
}
</script>

<style lang="less" scoped>
.price-property-editor {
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