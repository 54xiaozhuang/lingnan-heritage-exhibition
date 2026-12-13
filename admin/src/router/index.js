import { createRouter, createWebHashHistory } from 'vue-router'
import { auth } from '../stores/auth'

const routes = [
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('../layouts/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'dashboard', component: () => import('../views/DashboardView.vue'), meta: { title: '数据看板' } },
      { path: 'exhibits', name: 'exhibits', component: () => import('../views/ExhibitListView.vue'), meta: { title: '展品管理' } },
      { path: 'comments', name: 'comments', component: () => import('../views/CommentAuditView.vue'), meta: { title: '评论审核' } },
      { path: 'users', name: 'users', component: () => import('../views/UserListView.vue'), meta: { title: '用户管理' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
]

const router = createRouter({ history: createWebHashHistory(), routes })

router.beforeEach((to) => {
  if (to.meta.public) {
    if (to.path === '/login' && auth.token) return '/dashboard'
    return true
  }
  if (!auth.token) return '/login'
  return true
})

export default router
