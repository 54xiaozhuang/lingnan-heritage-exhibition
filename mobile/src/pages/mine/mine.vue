<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '../../api'
import { session, setSession, clearSession } from '../../stores/session'

const form = ref({ username: 'demo', password: 'feiyi2026' })
const loading = ref(false)
const favorites = ref([])
const favTotal = ref(0)
const favLoading = ref(false)

async function login() {
  if (!form.value.username || !form.value.password) {
    uni.showToast({ title: '请输入账号与密码', icon: 'none' })
    return
  }
  loading.value = true
  try {
    const data = await api.login({ username: form.value.username.trim(), password: form.value.password })
    setSession(data.token, data.user)
    uni.showToast({ title: `欢迎，${data.user.nickname || data.user.username}`, icon: 'none' })
    await loadFav()
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

async function loadFav() {
  if (!session.token) return
  favLoading.value = true
  try {
    const data = await api.favorites({ pageSize: 20 })
    favorites.value = data.list
    favTotal.value = data.total
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  } finally {
    favLoading.value = false
  }
}

function logout() {
  clearSession()
  favorites.value = []
  favTotal.value = 0
  uni.showToast({ title: '已退出', icon: 'none' })
}

function go(slug) {
  uni.navigateTo({ url: `/pages/detail/detail?slug=${slug}` })
}

function goRegister() {
  uni.navigateTo({ url: '/pages/register/register' })
}

onShow(() => {
  if (session.token) loadFav()
})
</script>

<template>
  <view class="page">
    <view v-if="!session.token" class="login-card">
      <text class="login-title">登录</text>
      <text class="login-sub">收藏与留言需要登录；演示账号已预填</text>
      <view class="field">
        <text class="label">账号</text>
        <input v-model="form.username" class="input" placeholder="用户名" />
      </view>
      <view class="field">
        <text class="label">密码</text>
        <input v-model="form.password" class="input" password placeholder="密码" />
      </view>
      <view class="login-btn" :class="{ busy: loading }" @click="login">{{ loading ? '登录中…' : '登录' }}</view>
      <view class="register-link" @click="goRegister">没有账号？注册观展账户 →</view>
      <view class="demo">
        <text class="demo-title">演示账号</text>
        <text class="demo-line">demo / feiyi2026　内容编辑</text>
        <text class="demo-line">admin / feiyi2026　管理员</text>
        <text class="demo-line">viewer / feiyi2026　普通用户</text>
      </view>
    </view>

    <template v-else>
      <view class="user-card">
        <view class="avatar">{{ (session.user?.nickname || session.user?.username || '观').slice(0, 1) }}</view>
        <view class="user-info">
          <text class="user-name">{{ session.user?.nickname || session.user?.username }}</text>
          <text class="user-role">{{ session.user?.role === 'admin' ? '管理员' : session.user?.role === 'editor' ? '内容编辑' : '普通用户' }}</text>
        </view>
        <view class="logout" @click="logout">退出</view>
      </view>

      <view class="section">
        <view class="section-head">
          <text class="section-title">我的收藏（{{ favTotal }}）</text>
          <text class="refresh" @click="loadFav">刷新</text>
        </view>
        <view v-if="favLoading" class="hint">加载中…</view>
        <view v-else-if="!favorites.length" class="hint">还没有收藏，去展品里点点「收藏」</view>
        <view v-for="e in favorites" :key="e.id" class="fav" @click="go(e.slug)">
          <image class="fav-img" :src="e.cover" mode="aspectFill" />
          <view class="fav-body">
            <text class="fav-title">{{ e.title }}</text>
            <text class="fav-meta">{{ e.category }} · {{ e.regionText }}</text>
          </view>
          <text class="fav-arrow">›</text>
        </view>
      </view>
    </template>

    <view class="foot">
      <text>岭南非遗数字展 · 移动端</text>
      <text class="foot-sub">uni-app · H5 编译 · 与 PC 端共用接口</text>
    </view>
  </view>
</template>

<style scoped>
.page {
  padding: 16px 14px 40px;
}
.login-card {
  background: #fff;
  border-radius: 4px;
  padding: 22px 18px;
  box-shadow: 0 1px 3px rgba(35, 36, 31, 0.05);
}
.login-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 24px;
  letter-spacing: 3px;
  color: #23241f;
}
.login-sub {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #8d8a80;
}
.field {
  margin-top: 16px;
}
.label {
  display: block;
  font-size: 12px;
  color: #6e6b61;
  margin-bottom: 6px;
}
.input {
  height: 42px;
  background: #f4f1e9;
  border-radius: 4px;
  padding: 0 12px;
  font-size: 14px;
  color: #23241f;
}
.login-btn {
  margin-top: 20px;
  height: 44px;
  line-height: 44px;
  text-align: center;
  background: #a81418;
  color: #fff;
  font-size: 14px;
  letter-spacing: 4px;
  border-radius: 4px;
}
.login-btn.busy {
  opacity: 0.7;
}
.register-link {
  margin-top: 14px;
  text-align: center;
  color: #a81418;
  font-size: 12px;
  letter-spacing: 0.5px;
}
.demo {
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px dashed #e4dccb;
}
.demo-title {
  display: block;
  font-size: 12px;
  color: #23241f;
  letter-spacing: 1px;
}
.demo-line {
  display: block;
  margin-top: 4px;
  font-size: 11.5px;
  color: #8d8a80;
}
.user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #1b211f;
  border-radius: 4px;
  padding: 18px;
}
.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #a81418;
  color: #f6f2e9;
  font-family: 'Noto Serif SC', serif;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.user-name {
  color: #f6f2e9;
  font-size: 15px;
}
.user-role {
  margin-top: 2px;
  color: #a9a598;
  font-size: 11px;
}
.logout {
  color: #d8d3c6;
  font-size: 12px;
  border: 1px solid #4a4f47;
  border-radius: 14px;
  padding: 4px 12px;
}
.section {
  margin-top: 18px;
  background: #fff;
  border-radius: 4px;
  padding: 16px;
}
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.section-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 16px;
  letter-spacing: 2px;
  color: #23241f;
  border-left: 3px solid #a81418;
  padding-left: 9px;
}
.refresh {
  color: #a81418;
  font-size: 12px;
}
.hint {
  padding: 14px 0;
  text-align: center;
  color: #8d8a80;
  font-size: 12px;
}
.fav {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-top: 1px dashed #f0ece2;
}
.fav-img {
  width: 56px;
  height: 70px;
  background: #e9e4d8;
}
.fav-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.fav-title {
  font-size: 14px;
  color: #23241f;
}
.fav-meta {
  margin-top: 3px;
  font-size: 11px;
  color: #8d8a80;
}
.fav-arrow {
  color: #b3afa2;
  font-size: 18px;
}
.foot {
  margin-top: 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #8d8a80;
  font-size: 11px;
}
.foot-sub {
  margin-top: 4px;
  color: #b3afa2;
}
</style>
