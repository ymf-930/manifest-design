import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'

// 样式导入
import 'ant-design-vue/dist/reset.css'
import './styles/index.less'

// 国际化
import { createI18n } from 'vue-i18n'
import zhCN from './locales/zh-CN'

// 蓝牙打印机服务
import { bluetoothPrinter } from './utils/bluetoothPrinter'

// 创建 i18n 实例
const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'zh-CN',
  messages: {
    'zh-CN': zhCN
  }
})

// 创建应用实例
const app = createApp(App)

// 使用插件
app.use(createPinia())
app.use(router)
app.use(i18n)

// 全局属性
app.config.globalProperties.$eventBus = app

// 初始化蓝牙打印机服务（异步，不阻塞应用启动）
bluetoothPrinter.initialize().catch(error => {
  console.log('蓝牙打印机服务初始化失败（正常情况）:', error.message)
})

// 挂载应用
app.mount('#app')