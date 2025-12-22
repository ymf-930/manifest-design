import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/design'
  },
  {
    path: '/design',
    name: 'Design',
    component: () => import('@/views/design/index.vue'),
    meta: {
      title: '设计器',
      keepAlive: true
    }
  },
  {
    path: '/templates',
    name: 'Templates',
    component: () => import('@/views/templates/index.vue'),
    meta: {
      title: '模板管理'
    }
  },
  {
    path: '/preview-page',
    name: 'PreviewPage',
    component: () => import('@/views/preview/index.vue'),
    meta: {
      title: '预览模式'
    }
  },
  {
    path: '/receiving',
    name: 'Receiving',
    component: () => import('@/views/receiving/index.vue'),
    meta: {
      title: '收货管理'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/design'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - 标签设计器`
  }
  
  next()
})

export default router