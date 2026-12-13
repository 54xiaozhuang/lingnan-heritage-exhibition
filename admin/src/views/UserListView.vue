<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../api'
import { auth } from '../stores/auth'

const isAdmin = computed(() => auth.user?.role === 'admin')

const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const keyword = ref('')
const role = ref('')
const status = ref('')

const ROLES = [
  { value: 'user', label: '观展观众' },
  { value: 'editor', label: '内容编辑' },
  { value: 'admin', label: '管理员' },
]

async function load() {
  if (!isAdmin.value) return
  loading.value = true
  try {
    const data = await api.users({
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value.trim(),
      role: role.value,
      status: status.value,
    })
    list.value = data.list
    total.value = data.total
  } catch {
    /* 拦截器已提示 */
  } finally {
    loading.value = false
  }
}

function search() {
  page.value = 1
  load()
}

function reset() {
  keyword.value = ''
  role.value = ''
  status.value = ''
  page.value = 1
  load()
}

async function changeRole(row, value) {
  if (value === row.role) return
  try {
    await api.updateUser(row.id, { role: value })
    ElMessage.success(`已将 ${row.username} 设为${ROLES.find((item) => item.value === value)?.label || value}`)
    await load()
  } catch {
    await load()
  }
}

async function changeStatus(row, value) {
  try {
    await api.updateUser(row.id, { status: value })
    ElMessage.success(value === 1 ? `已启用 ${row.username}` : `已停用 ${row.username}`)
    await load()
  } catch {
    await load()
  }
}

function fmt(value) {
  return String(value || '').replace('T', ' ').slice(0, 19)
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1 class="page-title">用户管理</h1>
        <p class="page-desc">管理观展账户的角色与启用状态。停用后无法登录，已签发的 token 也会立即失效。</p>
      </div>
      <el-button @click="load">刷新</el-button>
    </div>

    <el-result
      v-if="!isAdmin"
      icon="warning"
      title="仅管理员可访问"
      sub-title="当前账号没有用户管理权限，请使用 admin 账号登录。"
    />

    <section v-else class="panel">
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="搜索用户名或昵称"
          clearable
          style="width: 220px"
          @keyup.enter="search"
        />
        <el-select v-model="role" placeholder="全部角色" clearable style="width: 140px">
          <el-option v-for="item in ROLES" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="status" placeholder="全部状态" clearable style="width: 120px">
          <el-option label="启用" value="1" />
          <el-option label="停用" value="0" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <span class="spacer"></span>
        <span class="form-tip">共 {{ total }} 个账号</span>
      </div>

      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="账号" min-width="170">
          <template #default="{ row }">
            <div>{{ row.nickname || row.username }}</div>
            <div class="mono">{{ row.username }}</div>
          </template>
        </el-table-column>
        <el-table-column label="角色" width="150">
          <template #default="{ row }">
            <el-select
              :model-value="row.role"
              size="small"
              :disabled="row.id === auth.user?.id"
              @change="(value) => changeRole(row, value)"
            >
              <el-option v-for="item in ROLES" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="140">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status"
              :active-value="1"
              :inactive-value="0"
              :disabled="row.id === auth.user?.id"
              @change="(value) => changeStatus(row, value)"
            />
            <span class="form-tip" style="margin-left: 6px">{{ row.status === 1 ? '启用' : '停用' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="commentCount" label="评论" width="80" align="center" />
        <el-table-column prop="favoriteCount" label="收藏" width="80" align="center" />
        <el-table-column label="注册时间" width="180">
          <template #default="{ row }">
            <span class="mono">{{ fmt(row.createdAt) }}</span>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        class="pager"
        background
        layout="total, sizes, prev, pager, next"
        :total="total"
        :page-sizes="[10, 20, 50]"
        @current-change="load"
        @size-change="search"
      />
    </section>
  </div>
</template>

<style scoped>
.pager {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>
