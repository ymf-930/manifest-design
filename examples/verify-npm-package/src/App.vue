<script setup lang="ts">
import { ManifestLabelDesigner } from 'manifest-label-designer'
</script>

<template>
  <div class="page">
    <div class="designer-shell">
      <ManifestLabelDesigner />
    </div>
  </div>
</template>

<style scoped>
.page {
  width: 100%;
  height: 100%;
  font-family: system-ui, -apple-system, sans-serif;
  color: #1a1a1a;
}

.designer-shell {
  height: 100%;
}

code {
  padding: 0.1em 0.35em;
  background: #f0f0f0;
  border-radius: 4px;
  font-size: 0.85em;
}
</style>
