import { onMounted, onUnmounted } from 'vue'
import { useDesignStore } from '@/stores'

export function useKeyboard() {
  const designStore = useDesignStore()

  const handleKeyDown = (event: KeyboardEvent) => {
    // 检查是否在输入框中
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      return
    }

    const { ctrlKey, metaKey, key, shiftKey } = event
    const isCtrl = ctrlKey || metaKey

    // 阻止默认行为
    const preventDefault = () => {
      event.preventDefault()
      event.stopPropagation()
    }

    switch (key) {
      // 撤销/重做
      case 'z':
        if (isCtrl && !shiftKey) {
          preventDefault()
          designStore.undo()
        } else if (isCtrl && shiftKey) {
          preventDefault()
          designStore.redo()
        }
        break

      case 'y':
        if (isCtrl) {
          preventDefault()
          designStore.redo()
        }
        break

      // 复制/粘贴
      case 'c':
        if (isCtrl && designStore.selectedComponent) {
          preventDefault()
          copyComponent()
        }
        break

      case 'v':
        if (isCtrl) {
          preventDefault()
          pasteComponent()
        }
        break

      // 删除
      case 'Delete':
      case 'Backspace':
        if (designStore.selectedComponent) {
          preventDefault()
          designStore.removeComponent(designStore.selectedComponent.id)
        }
        break

      // 全选
      case 'a':
        if (isCtrl) {
          preventDefault()
          // 选择所有组件
        }
        break

      // 保存
      case 's':
        if (isCtrl) {
          preventDefault()
          // 触发保存
        }
        break

      // 新建
      case 'n':
        if (isCtrl) {
          preventDefault()
          designStore.clearCanvas()
        }
        break

      // ESC 取消选择
      case 'Escape':
        designStore.selectComponent(null)
        break

      // 缩放快捷键
      case '=':
      case '+':
        if (isCtrl) {
          preventDefault()
          // 放大
          const currentZoom = designStore.canvasConfig.zoom
          const newZoom = currentZoom >= 1 ? currentZoom + 0.5 : currentZoom * 1.5
          designStore.updateCanvasConfig({ zoom: Math.min(8, newZoom) })
        }
        break

      case '-':
        if (isCtrl) {
          preventDefault()
          // 缩小
          const currentZoom = designStore.canvasConfig.zoom
          const newZoom = currentZoom > 1 ? currentZoom - 0.5 : currentZoom / 1.5
          designStore.updateCanvasConfig({ zoom: Math.max(0.25, newZoom) })
        }
        break

      case '0':
        if (isCtrl) {
          preventDefault()
          // 适合窗口
          const canvasArea = document.querySelector('.canvas-area') as HTMLElement
          if (canvasArea) {
            const containerWidth = canvasArea.clientWidth
            const containerHeight = canvasArea.clientHeight
            const optimalZoom = designStore.calculateOptimalZoom(containerWidth, containerHeight)
            designStore.updateCanvasConfig({ zoom: optimalZoom })
          }
        }
        break

      case '1':
        if (isCtrl) {
          preventDefault()
          // 实际尺寸
          designStore.updateCanvasConfig({ zoom: 1 })
        }
        break

      // 方向键移动
      case 'ArrowUp':
        if (designStore.selectedComponent) {
          preventDefault()
          moveComponent(0, -1)
        }
        break

      case 'ArrowDown':
        if (designStore.selectedComponent) {
          preventDefault()
          moveComponent(0, 1)
        }
        break

      case 'ArrowLeft':
        if (designStore.selectedComponent) {
          preventDefault()
          moveComponent(-1, 0)
        }
        break

      case 'ArrowRight':
        if (designStore.selectedComponent) {
          preventDefault()
          moveComponent(1, 0)
        }
        break
    }
  }

  // 复制组件
  const copyComponent = () => {
    if (designStore.selectedComponent) {
      const componentData = JSON.stringify(designStore.selectedComponent)
      localStorage.setItem('clipboard_component', componentData)
      console.log('组件已复制到剪贴板')
    }
  }

  // 粘贴组件
  const pasteComponent = () => {
    const clipboardData = localStorage.getItem('clipboard_component')
    if (clipboardData) {
      try {
        const component = JSON.parse(clipboardData)
        const newComponent = {
          ...component,
          id: `${component.type}_${Date.now()}`,
          name: `${component.name} 副本`, // 添加"副本"后缀区分
          x: component.x + 10,
          y: component.y + 10
        }
        designStore.addComponent(newComponent)
        designStore.selectComponent(newComponent)
      } catch (error) {
        console.error('粘贴组件失败:', error)
      }
    }
  }

  // 移动组件
  const moveComponent = (deltaX: number, deltaY: number) => {
    if (designStore.selectedComponent) {
      const step = 1 // 1mm 步长
      const newX = Math.max(0, designStore.selectedComponent.x + deltaX * step)
      const newY = Math.max(0, designStore.selectedComponent.y + deltaY * step)
      
      // 键盘移动直接记录历史（因为是单次操作）
      designStore.updateComponent(designStore.selectedComponent.id, {
        x: newX,
        y: newY
      })
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeyDown)
  })

  return {
    copyComponent,
    pasteComponent,
    moveComponent
  }
}