<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { auth, clearAuth } from '../stores/auth'

const route = useRoute()
const router = useRouter()

const title = computed(() => route.meta.title || '管理端')
const menu = computed(() => route.path)

async function logout() {
  await ElMessageBox.confirm('退出后需要重新登录，确定退出吗？', '退出登录', {
    confirmButtonText: '退出',
    cancelButtonText: '取消',
    type: 'warning',
  }).catch(() => null)
  clearAuth()
  router.replace('/login')
}
</script>

<template>
  <el-container class="layout">
    <el-aside width="210px" class="aside">
      <div class="brand">
        <span class="seal">粤</span>
        <div>
          <p class="brand-name">岭南非遗数字展</p>
          <p class="brand-sub">内容管理端</p>
        </div>
      </div>

      <el-menu :default-active="menu" router class="menu" background-color="#1b211f" text-color="#c9c5b9" active-text-color="#ffffff">
        <el-menu-item index="/dashboard">数据看板</el-menu-item>
        <el-menu-item index="/exhibits">展品管理</el-menu-item>
        <el-menu-item index="/comments">评论审核</el-menu-item>
        <el-menu-item v-if="auth.user?.role === 'admin'" index="/users">用户管理</el-menu-item>
      </el-menu>

      <p class="aside-foot">Vue 3 + Element Plus<br />Express + MySQL</p>
    </el-aside>

    <el-container>
      <el-header height="60px" class="header">
        <div>
          <span class="crumb">管理端</span>
          <span class="crumb-sep">/</span>
          <span class="crumb-cur">{{ title }}</span>
        </div>
        <div class="user">
          <span class="user-name">{{ auth.user?.nickname || auth.user?.username }}</span>
          <el-tag size="small" effect="plain">{{ auth.user?.role }}</el-tag>
          <el-button link type="primary" @click="logout">退出</el-button>
        </div>
      </el-header>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout {
  min-height: 100vh;
}
.aside {
  display: flex;
  flex-direction: column;
  background: #1b211f;
  color: #c9c5b9;
}
.brand {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 20px 18px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.seal {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  background: #a81418;
  color: #fbf9f4;
  font-family: 'Noto Serif SC', serif;
  font-size: 18px;
  border-radius: 2px;
}
.brand-name {
  margin: 0;
  color: #f6f2e9;
  font-family: 'Noto Serif SC', serif;
  font-size: 14px;
  letter-spacing: 0.06em;
}
.brand-sub {
  margin: 3px 0 0;
  font-size: 11px;
  letter-spacing: 0.18em;
  color: #8d8a80;
}
.menu {
  border-right: 0;
  padding-top: 8px;
  flex: 1;
}
.menu :deep(.el-menu-item) {
  height: 46px;
  font-size: 13.5px;
  letter-spacing: 0.08em;
}
.menu :deep(.el-menu-item.is-active) {
  background: #a81418 !important;
}
.aside-foot {
  margin: 0;
  padding: 16px 18px 20px;
  color: #6f6c63;
  font-size: 11px;
  line-height: 1.8;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #e7e4dd;
}
.crumb {
  color: #8a877c;
  font-size: 12px;
  letter-spacing: 0.1em;
}
.crumb-sep {
  margin: 0 8px;
  color: #d5d0c4;
}
.crumb-cur {
  font-size: 13.5px;
}
.user {
  display: flex;
  align-items: center;
  gap: 10px;
}
.user-name {
  font-size: 13px;
}
.main {
  padding: 22px 24px 40px;
}
</style>
