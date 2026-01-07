/**
 * CLodop 加载器
 * 用于动态加载CLodop相关脚本
 */

// CLodop相关URL配置
const CLODOP_URLS = {
  // 本地CLodop服务地址
  local: 'http://localhost:8000/CLodopfuncs.js',
  // 备用地址
  backup: 'http://127.0.0.1:8000/CLodopfuncs.js',
  // 在线地址（如果有的话）
  online: 'https://www.lodop.net/CLodopfuncs.js'
}

/**
 * 检查CLodop是否已加载
 */
export function isClodopLoaded(): boolean {
  return !!(window.getCLodop || window.CLODOP)
}

/**
 * 动态加载CLodop脚本
 */
export function loadClodop(): Promise<boolean> {
  return new Promise((resolve) => {
    // 如果已经加载，直接返回成功
    if (isClodopLoaded()) {
      resolve(true)
      return
    }

    // 创建script标签
    const script = document.createElement('script')
    script.type = 'text/javascript'
    
    // 加载成功回调
    script.onload = () => {
      console.log('CLodop脚本加载成功')
      resolve(true)
    }
    
    // 加载失败回调
    script.onerror = () => {
      console.error('CLodop脚本加载失败')
      resolve(false)
    }
    
    // 设置脚本源
    script.src = CLODOP_URLS.local
    
    // 添加到页面
    document.head.appendChild(script)
  })
}

/**
 * 尝试多个URL加载CLodop
 */
export async function loadClodopWithFallback(): Promise<boolean> {
  // 如果已经加载，直接返回成功
  if (isClodopLoaded()) {
    return true
  }

  const urls = [CLODOP_URLS.local, CLODOP_URLS.backup]
  
  for (const url of urls) {
    try {
      console.log(`尝试从 ${url} 加载CLodop`)
      
      const success = await new Promise<boolean>((resolve) => {
        const script = document.createElement('script')
        script.type = 'text/javascript'
        script.src = url
        
        const timeout = setTimeout(() => {
          resolve(false)
        }, 5000) // 5秒超时
        
        script.onload = () => {
          clearTimeout(timeout)
          resolve(true)
        }
        
        script.onerror = () => {
          clearTimeout(timeout)
          resolve(false)
        }
        
        document.head.appendChild(script)
      })
      
      if (success && isClodopLoaded()) {
        console.log(`CLodop从 ${url} 加载成功`)
        return true
      }
    } catch (error) {
      console.error(`从 ${url} 加载CLodop失败:`, error)
    }
  }
  
  console.error('所有CLodop加载尝试都失败了')
  return false
}

/**
 * 获取CLodop对象
 */
export function getClodop(): any {
  if (window.getCLodop) {
    return window.getCLodop()
  } else if (window.CLODOP) {
    return window.CLODOP
  }
  return null
}

/**
 * 检查CLodop服务是否可用
 */
export async function checkClodopService(): Promise<boolean> {
  try {
    // 尝试加载CLodop
    const loaded = await loadClodopWithFallback()
    if (!loaded) {
      return false
    }
    
    // 获取CLodop对象
    const CLODOP = getClodop()
    if (!CLODOP) {
      return false
    }
    
    // 检查版本信息
    if (CLODOP.LODOP_VERSION) {
      console.log('CLodop服务可用，版本:', CLODOP.LODOP_VERSION)
      return true
    }
    
    return false
  } catch (error) {
    console.error('检查CLodop服务失败:', error)
    return false
  }
}

/**
 * 显示CLodop安装提示
 */
export function showClodopInstallTip(): void {
  const message = `
检测到CLodop打印控件未安装或未启动。

请按以下步骤操作：
1. 下载并安装CLodop打印控件
2. 启动CLodop服务（通常会自动启动）
3. 确保服务运行在 http://localhost:8000

如果已安装，请检查：
- 防火墙是否阻止了CLodop服务
- 浏览器是否允许访问本地服务
- CLodop服务是否正常运行
  `
  
  console.warn(message)
  
  // 可以在这里显示用户友好的提示框
  if (typeof window !== 'undefined' && window.alert) {
    window.alert('CLodop打印控件未安装或未启动，请检查安装状态。')
  }
}