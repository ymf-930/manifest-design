import { ref, nextTick } from 'vue'
import { Modal } from 'ant-design-vue'
import { useDesignStore } from '@/stores'
import { hasClipboardData, readClipboardSingle, writeClipboardSingle } from '@/utils/clipboard'
import type { Component } from '@/types'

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
  const targetComponent = ref<Component | null>(null)

  // 显示右键菜单
  const showContextMenu = (event: MouseEvent, component?: Component) => {
    event.preventDefault()
    event.stopPropagation()
    
    console.log('显示右键菜单:', component ? '组件菜单' : '画布菜单', component)
    
    targetComponent.value = component ?? null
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
      const menuItems: ContextMenuItem[] = [
        { key: 'copy', label: '复制', icon: 'CopyOutlined' },
        { key: 'paste', label: '粘贴', icon: 'SnippetsOutlined', disabled: !hasClipboard() },
        { key: 'duplicate', label: '复制组件', icon: 'CopyOutlined' },
        { divider: true, key: 'divider1', label: '' },
        { key: 'bringToFront', label: '置于顶层', icon: 'VerticalAlignTopOutlined' },
        { key: 'sendToBack', label: '置于底层', icon: 'VerticalAlignBottomOutlined' },
        { divider: true, key: 'divider2', label: '' },
        { key: 'lock', label: targetComponent.value.locked ? '解锁' : '锁定', icon: targetComponent.value.locked ? 'UnlockOutlined' : 'LockOutlined' },
        { key: 'hide', label: targetComponent.value.visible ? '隐藏' : '显示', icon: targetComponent.value.visible ? 'EyeInvisibleOutlined' : 'EyeOutlined' },
        { divider: true, key: 'divider3', label: '' }
      ]
      
      
      menuItems.push({ key: 'delete', label: '删除', icon: 'DeleteOutlined', danger: true })
      
      return menuItems
    }
  }

  // 处理菜单点击
  const handleMenuClick = (info: { key: string }) => {
    const key = info.key
    console.log('菜单点击:', key, targetComponent.value)
    
    // 先保存 targetComponent，因为 hideContextMenu 会清空它
    const component = targetComponent.value
    
    // 先执行操作，再隐藏菜单
    switch (key) {
      case 'copy':
        copyComponent(component)
        break
      case 'paste':
        pasteComponent()
        break
      case 'duplicate':
        duplicateComponent(component)
        break
      case 'delete':
        deleteComponent(component)
        break
      case 'lock':
        toggleLock(component)
        break
      case 'hide':
        toggleVisibility(component)
        break
      case 'bringToFront':
        bringToFront(component)
        break
      case 'sendToBack':
        sendToBack(component)
        break
      case 'selectAll':
        selectAllComponents()
        break
      case 'clearCanvas':
        clearCanvas()
        break
    }
    
    // 操作执行完成后再隐藏菜单
    hideContextMenu()
  }

  // 检查是否有剪贴板内容
  const hasClipboard = () => {
    return hasClipboardData()
  }

  // 复制组件
  const copyComponent = (component?: Component | null) => {
    const comp = component || targetComponent.value
    if (comp) {
      writeClipboardSingle(comp)
    }
  }

  // 粘贴组件
  const pasteComponent = () => {
    const component = readClipboardSingle<Component>()
    if (component) {
      const newComponent = {
        ...component,
        id: `${component.type}_${Date.now()}`,
        x: component.x + 10,
        y: component.y + 10
      }
      designStore.addComponent(newComponent)
      designStore.selectComponent(newComponent)
    }
  }

  // 复制组件
  const duplicateComponent = (component?: Component | null) => {
    const comp = component || targetComponent.value
    if (comp) {
      const newComponent = {
        ...comp,
        id: `${comp.type}_${Date.now()}`,
        x: comp.x + 10,
        y: comp.y + 10
      }
      designStore.addComponent(newComponent)
      designStore.selectComponent(newComponent)
    }
  }

  // 删除组件
  const deleteComponent = (component?: Component | null) => {
    const comp = component || targetComponent.value
    if (comp) {
      console.log('执行删除组件:', comp.id)
      designStore.removeComponent(comp.id)
      // 删除后清除选中状态
      designStore.selectComponent(null)
    } else {
      console.warn('删除组件失败: component 为空')
    }
  }

  // 切换锁定状态
  const toggleLock = (component?: Component | null) => {
    const comp = component || targetComponent.value
    if (comp) {
      designStore.updateComponent(comp.id, {
        locked: !comp.locked
      })
    }
  }

  // 切换可见性
  const toggleVisibility = (component?: Component | null) => {
    const comp = component || targetComponent.value
    if (comp) {
      designStore.updateComponent(comp.id, {
        visible: !comp.visible
      })
    }
  }

  // 置于顶层
  const bringToFront = (component?: Component | null) => {
    const comp = component || targetComponent.value
    if (comp) {
      const maxZIndex = Math.max(...designStore.components.map(c => c.zIndex || 0))
      designStore.updateComponent(comp.id, {
        zIndex: maxZIndex + 1
      })
    }
  }

  // 置于底层
  const sendToBack = (component?: Component | null) => {
    const comp = component || targetComponent.value
    if (comp) {
      const minZIndex = Math.min(...designStore.components.map(c => c.zIndex || 0))
      designStore.updateComponent(comp.id, {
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
    Modal.confirm({
      title: '确定要清空画布吗？',
      content: '此操作将删除画布上的所有组件，且无法撤销。',
      okText: '确定',
      cancelText: '取消',
      okType: 'danger',
      onOk() {
        designStore.clearComponents()
      }
    })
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
