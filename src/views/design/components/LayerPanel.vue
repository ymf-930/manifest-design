<template>
  <div class="layer-panel">
    <div class="layer-header">
      <span>图层</span>
      <a-space>
        <a-tooltip title="锁定所有">
          <a-button size="small" type="text" @click="lockAll">
            <LockOutlined />
          </a-button>
        </a-tooltip>
        <a-tooltip title="解锁所有">
          <a-button size="small" type="text" @click="unlockAll">
            <UnlockOutlined />
          </a-button>
        </a-tooltip>
      </a-space>
    </div>
    
    <div class="layer-list">
      <div 
        v-for="component in components" 
        :key="component.id"
        class="layer-item"
        :class="{ 
          active: selectedComponent?.id === component.id,
          locked: component.locked 
        }"
        @click="selectComponent(component)"
      >
        <div class="layer-info">
          <div class="layer-icon" :class="{ 'vertical-line-icon': component.type === 'vertical-line' }">
            <component :is="getComponentIcon(component.type)" />
          </div>
          <div class="layer-name">{{ component.name }}</div>
        </div>
        
        <div class="layer-actions">
          <a-tooltip :title="component.visible ? '隐藏' : '显示'">
            <a-button 
              size="small" 
              type="text" 
              @click.stop="toggleVisible(component)"
            >
              <EyeOutlined v-if="component.visible" />
              <EyeInvisibleOutlined v-else />
            </a-button>
          </a-tooltip>
          
          <a-tooltip :title="component.locked ? '解锁' : '锁定'">
            <a-button 
              size="small" 
              type="text" 
              @click.stop="toggleLock(component)"
            >
              <LockOutlined v-if="component.locked" />
              <UnlockOutlined v-else />
            </a-button>
          </a-tooltip>
          
          <a-tooltip title="删除">
            <a-button 
              size="small" 
              type="text" 
              danger
              @click.stop="deleteComponent(component)"
            >
              <DeleteOutlined />
            </a-button>
          </a-tooltip>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDesignStore } from '@/stores'
import {
  LockOutlined,
  UnlockOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  DeleteOutlined,
  FontSizeOutlined,
  CalendarOutlined,
  DollarOutlined,
  FormOutlined,
  PictureOutlined,
  BarcodeOutlined,
  QrcodeOutlined,
  TableOutlined,
  MinusOutlined,
  BorderOutlined,
  RadiusSettingOutlined
} from '@ant-design/icons-vue'

const designStore = useDesignStore()

// 计算属性
const components = computed(() => designStore.components)
const selectedComponent = computed(() => designStore.selectedComponent)

// 组件图标映射
const iconMap: Record<string, any> = {
  text: FontSizeOutlined,
  date: CalendarOutlined,
  price: DollarOutlined,
  input: FormOutlined,
  image: PictureOutlined,
  barcode: BarcodeOutlined,
  qrcode: QrcodeOutlined,
  table: TableOutlined,
  'horizontal-line': MinusOutlined,
  'vertical-line': MinusOutlined,
  rectangle: BorderOutlined,
  circle: RadiusSettingOutlined
}

// 获取组件图标
const getComponentIcon = (type: string) => {
  return iconMap[type] || BorderOutlined
}

// 选择组件
const selectComponent = (component: any) => {
  designStore.selectComponent(component)
}

// 切换可见性
const toggleVisible = (component: any) => {
  designStore.updateComponent(component.id, { 
    visible: !component.visible 
  })
}

// 切换锁定状态
const toggleLock = (component: any) => {
  designStore.updateComponent(component.id, { 
    locked: !component.locked 
  })
}

// 删除组件
const deleteComponent = (component: any) => {
  designStore.removeComponent(component.id)
}

// 锁定所有
const lockAll = () => {
  components.value.forEach(component => {
    if (!component.locked) {
      designStore.updateComponent(component.id, { locked: true })
    }
  })
}

// 解锁所有
const unlockAll = () => {
  components.value.forEach(component => {
    if (component.locked) {
      designStore.updateComponent(component.id, { locked: false })
    }
  })
}
</script>

<style lang="less" scoped>
.layer-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  
  .layer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid @border-color-light;
    margin-bottom: 8px;
    font-weight: 500;
  }
  
  .layer-list {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding-bottom: 16px; // 确保最后一项有足够的间距
  }
  
  .layer-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px;
    margin-bottom: 4px;
    border-radius: @border-radius-base;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      background-color: @background-color-light;
    }
    
    &.active {
      background-color: @primary-color-light;
      border: 1px solid @primary-color;
    }
    
    &.locked {
      opacity: 0.6;
    }
    
    .layer-info {
      display: flex;
      align-items: center;
      flex: 1;
      
      .layer-icon {
        margin-right: 8px;
        color: @text-color-secondary;
        
        // 竖线图标：通过旋转横线图标得到
        &.vertical-line-icon {
          transform: rotate(90deg);
          display: inline-block;
        }
      }
      
      .layer-name {
        font-size: 12px;
        color: @text-color;
      }
    }
    
    .layer-actions {
      display: flex;
      align-items: center;
      opacity: 0;
      transition: opacity 0.2s;
    }
    
    &:hover .layer-actions {
      opacity: 1;
    }
  }
}
</style>