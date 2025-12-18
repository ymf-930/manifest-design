<template>
  <div class="image-renderer">
    <img 
      v-if="component.src"
      :src="component.src"
      :style="imageStyle"
      @error="handleError"
    />
    <div v-else class="placeholder">
      <PictureOutlined />
      <span>图片</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { PictureOutlined } from '@ant-design/icons-vue'

interface Props {
  component: any
}

const props = defineProps<Props>()

const imageStyle = computed(() => ({
  width: '100%',
  height: '100%',
  objectFit: props.component.fit || 'contain',
  display: 'block'
}))

const handleError = () => {
  console.warn('图片加载失败:', props.component.src)
}
</script>

<style lang="less" scoped>
.image-renderer {
  width: 100%;
  height: 100%;
  
  .placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: @background-color-light;
    border: 1px dashed @border-color;
    color: @text-color-secondary;
    font-size: 12px;
    
    .anticon {
      font-size: 24px;
      margin-bottom: 4px;
    }
  }
}
</style>