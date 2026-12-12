<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { api } from '../api'
import { setAuth } from '../stores/auth'

const router = useRouter()
const loading = ref(false)
const form = reactive({ username: 'demo', password: 'feiyi2026' })

async function submit() {
  if (!form.username || !form.password) {
    ElMessage.warning('请输入账号与密码')
    return
  }
  loading.value = true
  try {
    const data = await api.login({ username: form.username.trim(), password: form.password })
    setAuth(data.token, data.user)
    ElMessage.success(`欢迎，${data.user.nickname || data.user.username}`)
    router.replace('/dashboard')
  } catch {
    /* 错误已由拦截器提示 */
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login">
    <section class="brand-side">
      <div class="brand-inner">
        <span class="seal">粤</span>
        <p class="eyebrow">LINGNAN HERITAGE · ADMIN</p>
        <h1>岭南非遗数字展<br />内容管理端</h1>
        <p class="desc">维护 46 件展品、10 个门类与 21 个地市的展陈数据；审核观众评论，查看内容分布。接口与展示端共用同一套 Express 服务。</p>
        <ul class="points">
          <li>展品增删改与上下架</li>
          <li>补充图上传、排序与封面设置</li>
          <li>评论先审后发</li>
        </ul>
      </div>
    </section>

    <section class="form-side">
      <div class="form-card">
        <h2>登录</h2>
        <p class="sub">请使用演示账号或管理员分配的账号</p>

        <el-form label-position="top" @submit.prevent="submit">
          <el-form-item label="账号">
            <el-input v-model="form.username" placeholder="用户名" size="large" autocomplete="username" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="密码"
              size="large"
              show-password
              autocomplete="current-password"
              @keyup.enter="submit"
            />
          </el-form-item>
          <el-button type="primary" size="large" class="submit" :loading="loading" @click="submit">进入管理端</el-button>
        </el-form>

        <div class="demo">
          <p class="demo-title">演示账号</p>
          <p><span class="mono">demo / feiyi2026</span> 内容编辑</p>
          <p><span class="mono">admin / feiyi2026</span> 管理员</p>
          <p><span class="mono">viewer / feiyi2026</span> 普通用户（无写权限）</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.login {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  min-height: 100vh;
}
.brand-side {
  display: flex;
  align-items: center;
  background: #1b211f;
  color: #f6f2e9;
  padding: 64px;
}
.brand-inner {
  max-width: 460px;
}
.seal {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  background: #a81418;
  font-family: 'Noto Serif SC', serif;
  font-size: 22px;
  border-radius: 2px;
}
.eyebrow {
  margin: 28px 0 0;
  color: #8d8a80;
  font-size: 11px;
  letter-spacing: 0.28em;
}
h1 {
  margin: 14px 0 0;
  font-family: 'Noto Serif SC', 'Songti SC', serif;
  font-size: 34px;
  line-height: 1.5;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.desc {
  margin: 20px 0 0;
  color: #b9b5a8;
  font-size: 13.5px;
  line-height: 2;
  text-align: justify;
}
.points {
  margin: 26px 0 0;
  padding: 0;
  list-style: none;
  color: #d8d3c6;
  font-size: 13px;
  line-height: 2.2;
}
.points li::before {
  content: '·';
  margin-right: 8px;
  color: #a81418;
}
.form-side {
  display: grid;
  place-items: center;
  padding: 48px 24px;
  background: #f4f4f2;
}
.form-card {
  width: 100%;
  max-width: 380px;
}
h2 {
  margin: 0;
  font-family: 'Noto Serif SC', serif;
  font-size: 26px;
  letter-spacing: 0.08em;
}
.sub {
  margin: 8px 0 26px;
  color: #6e6b61;
  font-size: 12.5px;
}
.submit {
  width: 100%;
  margin-top: 6px;
  letter-spacing: 0.12em;
}
.demo {
  margin-top: 34px;
  padding-top: 18px;
  border-top: 1px dashed #d9d4c8;
  color: #6e6b61;
  font-size: 12px;
  line-height: 1.9;
}
.demo p {
  margin: 4px 0;
}
.demo-title {
  color: #23241f;
  letter-spacing: 0.1em;
}
@media (max-width: 900px) {
  .login {
    grid-template-columns: 1fr;
  }
  .brand-side {
    padding: 40px 28px;
  }
  h1 {
    font-size: 26px;
  }
}
</style>
