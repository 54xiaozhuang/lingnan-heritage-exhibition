<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../api'

const loading = ref(true)
const data = ref(null)

const maxCategory = computed(() => Math.max(1, ...(data.value?.byCategory || []).map((x) => x.count)))
const maxCity = computed(() => Math.max(1, ...(data.value?.byCity || []).map((x) => x.count)))
const topCities = computed(() => (data.value?.byCity || []).slice(0, 10))

async function load() {
  loading.value = true
  try {
    data.value = await api.stats()
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div v-loading="loading">
    <div class="page-head">
      <div>
        <h1 class="page-title">数据看板</h1>
        <p class="page-desc">展品在线情况、门类与城市分布、待审评论与最近操作。</p>
      </div>
      <el-button @click="load">刷新</el-button>
    </div>

    <template v-if="data">
      <div class="stat-grid">
        <div class="stat-card">
          <p class="label">展品总数</p>
          <p class="value">{{ data.exhibits.total }}</p>
          <p class="hint">上架 {{ data.exhibits.online }} / 下架 {{ data.exhibits.offline }}</p>
        </div>
        <div class="stat-card">
          <p class="label">门类</p>
          <p class="value">{{ data.categories }}</p>
          <p class="hint">国家级非遗十大门类</p>
        </div>
        <div class="stat-card">
          <p class="label">申报地市</p>
          <p class="value">{{ data.cities }}</p>
          <p class="hint">覆盖广东省 21 个地级市</p>
        </div>
        <div class="stat-card">
          <p class="label">待审评论</p>
          <p class="value">{{ data.pendingComments }}</p>
          <p class="hint">先审后发，通过后展示</p>
        </div>
        <div class="stat-card">
          <p class="label">注册用户</p>
          <p class="value">{{ data.users }}</p>
          <p class="hint">admin / editor / user 三类角色</p>
        </div>
      </div>

      <div class="two-col">
        <section class="panel">
          <h2 class="panel-title">门类分布</h2>
          <div v-for="c in data.byCategory" :key="c.slug" class="bar-row">
            <span class="bar-name">{{ c.name }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: `${(c.count / maxCategory) * 100}%` }"></div>
            </div>
            <span class="bar-num">{{ c.count }}</span>
          </div>
        </section>

        <section class="panel">
          <h2 class="panel-title">城市分布（前 10）</h2>
          <div v-for="c in topCities" :key="c.city" class="bar-row">
            <span class="bar-name">{{ c.city }}</span>
            <div class="bar-track">
              <div class="bar-fill city" :style="{ width: `${(c.count / maxCity) * 100}%` }"></div>
            </div>
            <span class="bar-num">{{ c.count }}</span>
          </div>
        </section>
      </div>

      <section class="panel logs">
        <h2 class="panel-title">最近操作</h2>
        <el-table :data="data.recentLogs" size="small">
          <el-table-column prop="createdAt" label="时间" width="170" />
          <el-table-column prop="username" label="账号" width="120">
            <template #default="{ row }">{{ row.username || '游客' }}</template>
          </el-table-column>
          <el-table-column prop="action" label="动作" width="100" />
          <el-table-column prop="targetType" label="对象" width="100" />
          <el-table-column prop="detail" label="说明" />
        </el-table>
      </section>
    </template>
  </div>
</template>

<style scoped>
.panel-title {
  margin: 0 0 16px;
  font-family: 'Noto Serif SC', serif;
  font-size: 16px;
  letter-spacing: 0.08em;
}
.bar-row {
  display: grid;
  grid-template-columns: 96px 1fr 36px;
  gap: 12px;
  align-items: center;
  padding: 5px 0;
}
.bar-name {
  font-size: 12.5px;
  color: #45443d;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bar-track {
  height: 8px;
  background: #f0ece2;
}
.bar-fill {
  height: 100%;
  background: #a81418;
}
.bar-fill.city {
  background: #2b3e55;
}
.bar-num {
  text-align: right;
  font-size: 12px;
  color: #6e6b61;
}
.logs {
  margin-top: 14px;
}
</style>
