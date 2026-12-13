import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '岭南非遗数字展 · 物以载道' },
  },
  {
    path: '/exhibits',
    name: 'exhibits',
    component: () => import('@/views/ExhibitsView.vue'),
    meta: { title: '展品展区 · 岭南非遗数字展' },
  },
  {
    path: '/exhibits/:slug',
    name: 'exhibit-detail',
    component: () => import('@/views/ExhibitDetailView.vue'),
    meta: { title: '展品详情 · 岭南非遗数字展' },
  },
  {
    path: '/favorites',
    name: 'favorites',
    component: () => import('@/views/FavoritesView.vue'),
    meta: { title: '我的收藏 · 岭南非遗数字展' },
  },
  {
    path: '/context',
    name: 'context',
    component: () => import('@/views/ContextView.vue'),
    meta: { title: '展陈脉络 · 岭南非遗数字展' },
  },
  {
    path: '/map',
    name: 'map',
    component: () => import('@/views/MapView.vue'),
    meta: { title: '地域地图 · 岭南非遗数字展' },
  },
  {
    path: '/hall-3d',
    name: 'hall3d',
    component: () => import('@/views/Hall3DView.vue'),
    meta: { title: '3D 展馆 · 岭南非遗数字展' },
  },
  {
    path: '/stitch',
    name: 'stitch',
    component: () => import('@/views/GameView.vue'),
    meta: { title: '粤绣绣坊 · 岭南非遗数字展' },
  },
  {
    path: '/tea',
    name: 'tea',
    component: () => import('@/views/TeaGameView.vue'),
    meta: { title: '潮州茶席 · 岭南非遗数字展' },
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/views/AboutView.vue'),
    meta: { title: '关于非遗 · 岭南非遗数字展' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面未找到 · 岭南非遗数字展' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // 页面切换后回到顶部；带 # 的入口等目标板块挂载后再滚过去；返回时恢复离开位置
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) {
      return new Promise((resolve) => {
        let tries = 0
        const tick = () => {
          const el = document.querySelector(to.hash)
          if (el) {
            resolve({ el: to.hash, top: 64, behavior: 'smooth' })
            return
          }
          tries += 1
          if (tries < 30) setTimeout(tick, 60)
          else resolve({ top: 0 })
        }
        tick()
      })
    }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = to.meta.title || '岭南非遗数字展'
})

export default router
