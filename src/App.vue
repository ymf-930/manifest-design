<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted, nextTick } from 'vue'

onMounted(() => {
  nextTick(() => {
    // 兼容性处理：为旧版本浏览器添加 path 属性
    if (!Event.prototype.hasOwnProperty('path')) {
      Object.defineProperty(Event.prototype, 'path', {
        get() {
          return this.composedPath()
        }
      })
    }
  })
})
</script>

<style lang="less">
// 全局样式已在 main.ts 中导入
</style>
