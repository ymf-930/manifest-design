import { ref, onMounted, onUnmounted } from 'vue'

/**
 * 性能监控 composable
 */
export function usePerformance() {
  const renderTime = ref(0)
  const memoryUsage = ref(0)
  
  let startTime = 0
  let observer: PerformanceObserver | null = null

  const startMeasure = (name: string) => {
    startTime = performance.now()
    performance.mark(`${name}-start`)
  }

  const endMeasure = (name: string) => {
    const endTime = performance.now()
    performance.mark(`${name}-end`)
    performance.measure(name, `${name}-start`, `${name}-end`)
    
    renderTime.value = endTime - startTime
    return renderTime.value
  }

  const measureMemory = () => {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      memoryUsage.value = memory.usedJSHeapSize / 1024 / 1024 // MB
    }
  }

  const setupPerformanceObserver = () => {
    if ('PerformanceObserver' in window) {
      observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach((entry) => {
          console.log(`Performance: ${entry.name} took ${entry.duration}ms`)
        })
      })
      
      observer.observe({ entryTypes: ['measure'] })
    }
  }

  onMounted(() => {
    setupPerformanceObserver()
  })

  onUnmounted(() => {
    if (observer) {
      observer.disconnect()
    }
  })

  return {
    renderTime,
    memoryUsage,
    startMeasure,
    endMeasure,
    measureMemory
  }
}

/**
 * 虚拟滚动 composable
 */
export function useVirtualScroll<T>(
  items: T[],
  itemHeight: number,
  containerHeight: number
) {
  const scrollTop = ref(0)
  const visibleStart = ref(0)
  const visibleEnd = ref(0)
  const visibleItems = ref<T[]>([])

  const updateVisibleItems = () => {
    const start = Math.floor(scrollTop.value / itemHeight)
    const end = Math.min(
      start + Math.ceil(containerHeight / itemHeight) + 1,
      items.length
    )
    
    visibleStart.value = start
    visibleEnd.value = end
    visibleItems.value = items.slice(start, end)
  }

  const onScroll = (event: Event) => {
    const target = event.target as HTMLElement
    scrollTop.value = target.scrollTop
    updateVisibleItems()
  }

  return {
    visibleItems,
    visibleStart,
    visibleEnd,
    onScroll,
    updateVisibleItems
  }
}