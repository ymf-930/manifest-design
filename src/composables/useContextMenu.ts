import { ref, nextTick } from 'vue'
import { useDesignStore } from '@/stores'

export interface ContextMenuItem {
  key: string
  label: string
  icon?: string
  disabled?: boolean
  danger?: boolean
  divider?: boolean
}

export function useContextMenu() {
  const designStore = useDesignStore()
  const visible = ref(false)
  const x = ref(0)
  const y = ref(0)
  const targetComponent = ref<any>(null)

  // 显示右键菜单
  const showContextMenu = (event: MouseEvent, component?: any) => {
    event.preventDefault()
    event.stopPropagation()
    
    console.log('显示右键菜单:', component ? '组件菜单' : '画布菜单', component)
    
    targetComponent.value = component
    x.value = event.clientX
    y.value = event.clientY
    visible.value = true

    // 点击其他地方关闭菜单
    nextTick(() => {
      document.addEventListener('click', hideContextMenu, { once: true })
    })
  }

  // 隐藏右键菜单
  const hideContextMenu = () => {
    visible.value = false
    targetComponent.value = null
  }

  // 获取菜单项
  const getMenuItems = (): ContextMenuItem[] => {
    if (!targetComponent.value) {
      // 画布右键菜单
      return [
        { key: 'paste', label: '粘贴', icon: 'SnippetsOutlined', disabled: !hasClipboard() },
        { key: 'selectAll', label: '全选', icon: 'SelectOutlined' },
        { divider: true, key: 'divider1', label: '' },
        { key: 'clearCanvas', label: '清空画布', icon: 'ClearOutlined', danger: true }
      ]
    } else {
      // 组件右键菜单
      return [
        { key: 'copy', label: '复制', icon: 'CopyOutlined' },
        { key: 'paste', label: '粘贴', icon: 'SnippetsOutlined', disabled: !hasClipboard() },
        { key: 'duplicate', label: '复制组件', icon: 'CopyOutlined' },
        { divider: true, key: 'divider1', label: '' },
        { key: 'bringToFront', label: '置于顶层', icon: 'VerticalAlignTopOutlined' },
        { key: 'sendToBack', label: '置于底层', icon: 'VerticalAlignBottomOutlined' },
        { divider: true, key: 'divider2', label: '' },
        { key: 'lock', label: targetComponent.value.locked ? '解锁' : '锁定', icon: targetComponent.value.locked ? 'UnlockOutlined' : 'LockOutlined' },
        { key: 'hide', label: targetComponent.value.visible ? '隐藏' : '显示', icon: targetComponent.value.visible ? 'EyeInvisibleOutlined' : 'EyeOutlined' },
        { divider: true, key: 'divider3', label: '' },
        { key: 'delete', label: '删除', icon: 'DeleteOutlined', danger: true }
      ]
    }
  }

  // 处理菜单点击
  const handleMenuClick = (info: { key: string }) => {
    const key = info.key
    console.log('菜单点击:', key, targetComponent.value)
    hideContextMenu()
    
    switch (key) {
      case 'copy':
        copyComponent()
        break
      case 'paste':
        pasteComponent()
        break
      case 'duplicate':
        duplicateComponent()
        break
      case 'delete':
        deleteComponent()
        break
      case 'lock':
        toggleLock()
        break
      case 'hide':
        toggleVisibility()
        break
      case 'bringToFront':
        bringToFront()
        break
      case 'sendToBack':
        sendToBack()
        break
      case 'selectAll':
        selectAllComponents()
        break
      case 'clearCanvas':
        clearCanvas()
        break
    }
  }

  // 检查是否有剪贴板内容
  const hasClipboard = () => {
    return !!localStorage.getItem('design-clipboard')
  }

  // 复制组件
  const copyComponent = () => {
    if (targetComponent.value) {
      localStorage.setItem('design-clipboard', JSON.stringify(targetComponent.value))
    }
  }

  // 粘贴组件
  const pasteComponent = () => {
    const clipboardData = localStorage.getItem('design-clipboard')
    if (clipboardData) {
      try {
        const component = JSON.parse(clipboardData)
        const newComponent = {
          ...component,
          id: `${component.type}_${Date.now()}`,
          x: component.x + 10,
          y: component.y + 10
        }
        designStore.addComponent(newComponent)
        designStore.selectComponent(newComponent)
      } catch (error) {
        console.error('粘贴失败:', error)
      }
    }
  }

  // 复制组件
  const duplicateComponent = () => {
    if (targetComponent.value) {
      const newComponent = {
        ...targetComponent.value,
        id: `${targetComponent.value.type}_${Date.now()}`,
        x: targetComponent.value.x + 10,
        y: targetComponent.value.y + 10
      }
      designStore.addComponent(newComponent)
      designStore.selectComponent(newComponent)
    }
  }

  // 删除组件
  const deleteComponent = () => {
    if (targetComponent.value) {
      designStore.removeComponent(targetComponent.value.id)
    }
  }

  // 切换锁定状态
  const toggleLock = () => {
    if (targetComponent.value) {
      designStore.updateComponent(targetComponent.value.id, {
        locked: !targetComponent.value.locked
      })
    }
  }

  // 切换可见性
  const toggleVisibility = () => {
    if (targetComponent.value) {
      designStore.updateComponent(targetComponent.value.id, {
        visible: !targetComponent.value.visible
      })
    }
  }

  // 置于顶层
  const bringToFront = () => {
    if (targetComponent.value) {
      const maxZIndex = Math.max(...designStore.components.map(c => c.zIndex || 0))
      designStore.updateComponent(targetComponent.value.id, {
        zIndex: maxZIndex + 1
      })
    }
  }

  // 置于底层
  const sendToBack = () => {
    if (targetComponent.value) {
      const minZIndex = Math.min(...designStore.components.map(c => c.zIndex || 0))
      designStore.updateComponent(targetComponent.value.id, {
        zIndex: Math.max(1, minZIndex - 1)
      })
    }
  }

  // 全选组件
  const selectAllComponents = () => {
    // TODO: 实现多选功能
    console.log('全选功能待实现')
  }

  // 清空画布
  const clearCanvas = () => {
    designStore.clearComponents()
  }

  return {
    visible,
    x,
    y,
    targetComponent,
    showContextMenu,
    hideContextMenu,
    getMenuItems,
    handleMenuClick
  }
}