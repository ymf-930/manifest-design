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
              <a-select-option 
                v-for="font in FONT_FAMILY_OPTIONS" 
                :key="font.value" 
                :value="font.value"
              >
                {{ font.label }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>
      
      <a-row :gutter="8">
        <a-col :span="12">
          <a-form-item label="字重">
            <a-select v-model:value="component.fontWeight" @change="handleUpdate">
              <a-select-option 
                v-for="weight in FONT_WEIGHT_OPTIONS" 
                :key="weight.value" 
                :value="weight.value"
              >
                {{ weight.label }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="对齐">
            <a-select v-model:value="component.textAlign" @change="handleUpdate">
              <a-select-option 
                v-for="align in TEXT_ALIGN_OPTIONS" 
                :key="align.value" 
                :value="align.value"
              >
                {{ align.label }}
              </a-select-option>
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
import { FONT_FAMILY_OPTIONS, FONT_WEIGHT_OPTIONS, TEXT_ALIGN_OPTIONS } from '@/constants'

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