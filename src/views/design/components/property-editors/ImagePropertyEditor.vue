<template>
  <div class="image-property-editor">
    <a-form layout="vertical" size="small">
      <a-form-item label="图片地址">
        <a-input
          v-model:value="component.src"
          placeholder="请输入图片URL或上传图片"
          @change="handleUpdate"
        />
      </a-form-item>
      
      <a-form-item label="上传图片">
        <a-upload
          :show-upload-list="false"
          :before-upload="beforeUpload"
          accept="image/*"
        >
          <a-button>
            <UploadOutlined />
            选择图片
          </a-button>
        </a-upload>
      </a-form-item>
      
      <a-form-item label="适应方式">
        <a-select v-model:value="component.fit" @change="handleUpdate">
          <a-select-option 
            v-for="fit in IMAGE_FIT_OPTIONS" 
            :key="fit.value" 
            :value="fit.value"
            :title="fit.description"
          >
            {{ fit.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { UploadOutlined } from '@ant-design/icons-vue'
import { IMAGE_FIT_OPTIONS } from '@/constants'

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

const beforeUpload = (file: File) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    props.component.src = e.target?.result as string
    handleUpdate()
  }
  reader.readAsDataURL(file)
  return false // 阻止自动上传
}
</script>