<script setup>
import { ref } from 'vue'
import { api } from '../../api'
import { setSession } from '../../stores/session'

const form = ref({ username: '', nickname: '', password: '', confirm: '' })
const loading = ref(false)

const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/

async function submit() {
  const username = form.value.username.trim()
  const nickname = form.value.nickname.trim()
  const password = form.value.password
  const confirm = form.value.confirm

  if (!USERNAME_RE.test(username)) {
    uni.showToast({ title: '用户名需 3—20 位字母、数字或下划线', icon: 'none' })
    return
  }
  if (password.length < 6 || password.length > 32) {
    uni.showToast({ title: '密码需 6—32 位', icon: 'none' })
    return
  }
  if (password !== confirm) {
    uni.showToast({ title: '两次输入的密码不一致', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const data = await api.register({ username, password, nickname })
    setSession(data.token, data.user)
    uni.showToast({ title: `欢迎，${data.user.nickname || data.user.username}`, icon: 'none' })
    setTimeout(() => uni.switchTab({ url: '/pages/mine/mine' }), 500)
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

function back() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="page">
    <view class="register-card">
      <text class="title">注册</text>
      <text class="sub">注册后自动登录，可参与留言与收藏</text>

      <view class="field">
        <text class="label">用户名</text>
        <input v-model="form.username" class="input" placeholder="3—20 位字母、数字或下划线" maxlength="20" />
      </view>
      <view class="field">
        <text class="label">昵称（选填）</text>
        <input v-model="form.nickname" class="input" placeholder="留言时展示的名字" maxlength="32" />
      </view>
      <view class="field">
        <text class="label">密码</text>
        <input v-model="form.password" class="input" password placeholder="6—32 位" maxlength="32" />
      </view>
      <view class="field">
        <text class="label">确认密码</text>
        <input v-model="form.confirm" class="input" password placeholder="再输入一次密码" maxlength="32" />
      </view>

      <view class="submit" :class="{ busy: loading }" @click="submit">{{ loading ? '注册中…' : '注册并登录' }}</view>

      <view class="back" @click="back">已有账号？返回登录</view>
    </view>

    <view class="foot">
      <text>账号数据存储于课程演示后端，仅用于观展互动</text>
    </view>
  </view>
</template>

<style scoped>
.page {
  padding: 16px 14px 40px;
}
.register-card {
  background: #fff;
  border-radius: 4px;
  padding: 22px 18px;
  box-shadow: 0 1px 3px rgba(35, 36, 31, 0.05);
}
.title {
  font-family: 'Noto Serif SC', serif;
  font-size: 24px;
  letter-spacing: 3px;
  color: #23241f;
}
.sub {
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
.submit {
  margin-top: 22px;
  height: 44px;
  line-height: 44px;
  text-align: center;
  background: #a81418;
  color: #fff;
  font-size: 14px;
  letter-spacing: 4px;
  border-radius: 4px;
}
.submit.busy {
  opacity: 0.7;
}
.back {
  margin-top: 16px;
  text-align: center;
  color: #a81418;
  font-size: 12px;
}
.foot {
  margin-top: 20px;
  text-align: center;
  color: #b3afa2;
  font-size: 11px;
}
</style>
