<script setup>
import { onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../api'

const tab = ref('pending')
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const statusText = { pending: '待审', approved: '已通过', rejected: '已拒绝' }

async function load() {
  loading.value = true
  try {
    const data = await api.comments({ status: tab.value, page: page.value, pageSize: pageSize.value })
    list.value = data.list
    total.value = data.total
  } catch {
    /* 拦截器已提示 */
  } finally {
    loading.value = false
  }
}

async function audit(row, status) {
  await api.auditComment(row.id, status)
  ElMessage.success(status === 'approved' ? '已通过' : '已拒绝')
  await load()
}

watch(tab, () => {
  page.value = 1
  load()
})

onMounted(load)
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1 class="page-title">评论审核</h1>
        <p class="page-desc">评论先审后发；通过后出现在展示端展品详情页，拒绝则不展示。</p>
      </div>
      <el-button @click="load">刷新</el-button>
    </div>

    <section class="panel">
      <el-tabs v-model="tab">
        <el-tab-pane label="待审" name="pending" />
        <el-tab-pane label="已通过" name="approved" />
        <el-tab-pane label="已拒绝" name="rejected" />
      </el-tabs>

      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="展品" min-width="160">
          <template #default="{ row }">
            <div class="title-cell">{{ row.exhibitTitle }}</div>
            <div class="mono">{{ row.exhibitSlug }}</div>
          </template>
        </el-table-column>
        <el-table-column label="用户" width="120">
          <template #default="{ row }">{{ row.nickname || row.username }}</template>
        </el-table-column>
        <el-table-column prop="content" label="内容" min-width="300" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="提交时间" width="170" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'approved' ? 'success' : row.status === 'rejected' ? 'info' : 'warning'" effect="plain">
              {{ statusText[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 'pending'">
              <el-button link type="success" @click="audit(row, 'approved')">通过</el-button>
              <el-button link type="danger" @click="audit(row, 'rejected')">拒绝</el-button>
            </template>
            <span v-else class="form-tip">已处理</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="load"
          @size-change="() => { page = 1; load() }"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.title-cell {
  font-size: 13.5px;
  font-weight: 600;
}
.pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
