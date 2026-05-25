<template>
  <div class="text-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="文本内容">
        <a-textarea
          v-model:value="component.content"
          :rows="3"
          placeholder="请输入文本内容"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <a-row :gutter="8">
        <a-col :span="12">
          <a-form-item label="字体大小">
            <a-input-number
              v-model:value="component.fontSize"
              :min="1"
              :max="72"
              :step="0.5"
              addon-after="mm"
              style="width: 100%;"
              @change="handleUpdate"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="字体">
            <a-select v-model:value="component.fontFamily" @change="handleUpdate">
              <a-select-option value="Arial">Arial</a-select-option>
              <a-select-option value="SimSun">宋体</a-select-option>
              <a-select-option value="SimHei">黑体</a-select-option>
              <a-select-option value="Microsoft YaHei">微软雅黑</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>
      
      <a-row :gutter="8">
        <a-col :span="12">
          <a-form-item label="字重">
            <a-select v-model:value="component.fontWeight" @change="handleUpdate">
              <a-select-option value="normal">正常</a-select-option>
              <a-select-option value="bold">粗体</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="对齐">
            <a-select v-model:value="component.textAlign" @change="handleUpdate">
              <a-select-option value="left">左对齐</a-select-option>
              <a-select-option value="center">居中</a-select-option>
              <a-select-option value="right">右对齐</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>
      
      <a-form-item label="文字颜色">
        <input
          type="color"
          v-model="component.color"
          @change="handleUpdate"
          style="width: 60px; height: 32px; border: 1px solid #d9d9d9; border-radius: 6px;"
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

defineProps<Props>()
const emit = defineEmits<Emits>()

const handleUpdate = () => {
  emit('update')
}
</script>