<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { api } from '../api'

const categories = ref([])
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const filters = reactive({ keyword: '', category: '', level: '', status: 'all' })

const drawer = reactive({ open: false, mode: 'create', id: 0, saving: false, images: [], detailLoading: false })
const form = reactive({
  title: '',
  slug: '',
  categoryId: null,
  level: 'national',
  regionText: '',
  intro: '',
  history: '',
  craft: '',
  cover: '',
  sort: 1,
  status: 1,
})

const levelLabels = { national: '国家级', provincial: '省级' }
const levelTags = { national: 'danger', provincial: 'warning' }

async function load() {
  loading.value = true
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (filters.keyword) params.keyword = filters.keyword.trim()
    if (filters.category) params.category = filters.category
    if (filters.level) params.level = filters.level
    if (filters.status === 'all') params.includeOffline = 1
    if (filters.status === 'offline') {
      params.includeOffline = 1
      params.status = 0
    }
    if (filters.status === 'online') params.status = 1
    const data = await api.exhibits(params)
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

function resetFilters() {
  filters.keyword = ''
  filters.category = ''
  filters.level = ''
  filters.status = 'all'
  page.value = 1
  load()
}

function resetForm() {
  Object.assign(form, {
    title: '',
    slug: '',
    categoryId: categories.value[0]?.id || null,
    level: 'national',
    regionText: '',
    intro: '',
    history: '',
    craft: '',
    cover: '',
    sort: 1,
    status: 1,
  })
}

function openCreate() {
  drawer.mode = 'create'
  drawer.id = 0
  drawer.images = []
  resetForm()
  form.sort = total.value + 1
  drawer.open = true
}

async function openEdit(row) {
  drawer.mode = 'edit'
  drawer.id = row.id
  drawer.open = true
  drawer.detailLoading = true
  drawer.images = []
  try {
    const d = await api.exhibit(row.slug)
    Object.assign(form, {
      title: d.title,
      slug: d.slug,
      categoryId: categories.value.find((c) => c.slug === d.categorySlug)?.id || null,
      level: d.level,
      regionText: d.regionText || '',
      intro: d.intro,
      history: d.history || '',
      craft: d.craft || '',
      cover: d.cover,
      sort: d.sort,
      status: d.status,
    })
    drawer.images = d.images || []
  } finally {
    drawer.detailLoading = false
  }
}

async function save() {
  if (!form.title.trim()) return ElMessage.warning('请填写展品名称')
  if (!/^[a-z0-9-]{2,64}$/.test(form.slug)) return ElMessage.warning('slug 需为小写字母、数字或连字符')
  if (!form.categoryId) return ElMessage.warning('请选择门类')
  if (!form.intro.trim()) return ElMessage.warning('请填写简介')
  if (!form.cover.trim()) return ElMessage.warning('请填写封面路径或从补充图设为封面')

  const payload = {
    title: form.title.trim(),
    slug: form.slug.trim(),
    categoryId: form.categoryId,
    level: form.level,
    regionText: form.regionText.trim(),
    intro: form.intro.trim(),
    history: form.history,
    craft: form.craft,
    cover: form.cover.trim(),
    sort: Number(form.sort) || 1,
    status: form.status,
  }

  drawer.saving = true
  try {
    if (drawer.mode === 'create') {
      const created = await api.createExhibit(payload)
      ElMessage.success('已新增，可继续上传补充图')
      drawer.mode = 'edit'
      drawer.id = created.id
      await load()
    } else {
      await api.updateExhibit(drawer.id, payload)
      ElMessage.success('已保存')
      drawer.open = false
      await load()
    }
  } catch {
    /* 拦截器已提示 */
  } finally {
    drawer.saving = false
  }
}

async function toggleStatus(row) {
  const next = row.status === 1 ? 0 : 1
  try {
    await api.updateExhibit(row.id, { status: next })
    row.status = next
    ElMessage.success(next === 1 ? '已上架' : '已下架')
  } catch {
    /* 拦截器已提示 */
  }
}

async function remove(row) {
  const ok = await ElMessageBox.confirm(`确定下架「${row.title}」吗？下架后展示端不再显示，可再次编辑上架。`, '下架展品', {
    confirmButtonText: '下架',
    cancelButtonText: '取消',
    type: 'warning',
  }).catch(() => false)
  if (!ok) return
  await api.removeExhibit(row.id)
  ElMessage.success('已下架')
  await load()
}

async function refreshImages() {
  if (!drawer.id) return
  const d = await api.exhibit(form.slug)
  drawer.images = d.images || []
}

async function uploadImage(option) {
  if (!drawer.id) {
    ElMessage.warning('请先保存展品，再上传补充图')
    return
  }
  const fd = new FormData()
  fd.append('files', option.file)
  try {
    await api.uploadImages(drawer.id, fd)
    ElMessage.success('已上传')
    await refreshImages()
    option.onSuccess?.({})
  } catch (err) {
    option.onError?.(err)
  }
}

async function setCover(img) {
  if (!drawer.id) return
  await api.updateExhibit(drawer.id, { cover: img.url })
  form.cover = img.url
  ElMessage.success('封面已更新')
}

async function moveImage(img, dir) {
  const idx = drawer.images.findIndex((x) => x.id === img.id)
  const other = drawer.images[idx + dir]
  if (!other) return
  await api.moveImage(img.id, other.sort)
  await api.moveImage(other.id, img.sort)
  await refreshImages()
}

async function removeImage(img) {
  const ok = await ElMessageBox.confirm('删除这张补充图？文件也会一并删除。', '删除图片', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  }).catch(() => false)
  if (!ok) return
  await api.removeImage(img.id)
  ElMessage.success('已删除')
  await refreshImages()
}

onMounted(async () => {
  try {
    categories.value = await api.categories()
  } catch {
    /* 拦截器已提示 */
  }
  resetForm()
  await load()
})
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1 class="page-title">展品管理</h1>
        <p class="page-desc">共 {{ total }} 条记录；支持按门类、级别、上下架状态筛选，编辑后展示端同步生效。</p>
      </div>
      <el-button type="primary" @click="openCreate">新增展品</el-button>
    </div>

    <section class="panel">
      <div class="toolbar">
        <el-input v-model="filters.keyword" placeholder="搜索名称或简介" clearable style="width: 220px" @keyup.enter="search" />
        <el-select v-model="filters.category" placeholder="全部门类" clearable style="width: 150px">
          <el-option v-for="c in categories" :key="c.slug" :label="c.name" :value="c.slug" />
        </el-select>
        <el-select v-model="filters.level" placeholder="全部级别" clearable style="width: 130px">
          <el-option label="国家级" value="national" />
          <el-option label="省级" value="provincial" />
        </el-select>
        <el-select v-model="filters.status" style="width: 130px">
          <el-option label="全部状态" value="all" />
          <el-option label="仅上架" value="online" />
          <el-option label="仅下架" value="offline" />
        </el-select>
        <el-button type="primary" plain @click="search">查询</el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="封面" width="82">
          <template #default="{ row }">
            <el-image :src="row.cover" fit="cover" class="table-cover" :preview-src-list="[row.cover]" preview-teleported />
          </template>
        </el-table-column>
        <el-table-column label="展品" min-width="170">
          <template #default="{ row }">
            <div class="title-cell">{{ row.title }}</div>
            <div class="mono">{{ row.slug }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="门类" width="130" />
        <el-table-column label="级别" width="92">
          <template #default="{ row }">
            <el-tag :type="levelTags[row.level]" size="small" effect="plain">{{ levelLabels[row.level] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="regionText" label="申报地区" width="140" />
        <el-table-column prop="sort" label="排序" width="70" />
        <el-table-column label="状态" width="88">
          <template #default="{ row }">
            <el-switch :model-value="row.status === 1" @change="toggleStatus(row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="190" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link @click="openEdit(row)">图片</el-button>
            <el-button link type="danger" @click="remove(row)">下架</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="load"
          @size-change="() => { page = 1; load() }"
        />
      </div>
    </section>

    <el-drawer v-model="drawer.open" :title="drawer.mode === 'create' ? '新增展品' : `编辑：${form.title}`" size="720px" destroy-on-close>
      <div v-loading="drawer.detailLoading">
        <el-form label-position="top">
          <div class="form-grid">
            <el-form-item label="名称">
              <el-input v-model="form.title" maxlength="64" show-word-limit />
            </el-form-item>
            <el-form-item label="slug（展示端路由）">
              <el-input v-model="form.slug" placeholder="如 yuexiu" />
            </el-form-item>
            <el-form-item label="门类">
              <el-select v-model="form.categoryId" style="width: 100%">
                <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="级别">
              <el-select v-model="form.level" style="width: 100%">
                <el-option label="国家级" value="national" />
                <el-option label="省级" value="provincial" />
              </el-select>
            </el-form-item>
            <el-form-item label="申报地区">
              <el-input v-model="form.regionText" placeholder="如 广州 / 潮州" />
            </el-form-item>
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="1" :max="999" style="width: 100%" />
            </el-form-item>
          </div>

          <el-form-item label="封面路径">
            <el-input v-model="form.cover" placeholder="/images/yuexiu.webp 或上传后从补充图设为封面" />
          </el-form-item>
          <div v-if="form.cover" class="cover-preview">
            <el-image :src="form.cover" fit="cover" style="width: 96px; height: 120px" />
            <span class="form-tip">封面预览（保存后展示端生效）</span>
          </div>

          <el-form-item label="简介（255 字内）">
            <el-input v-model="form.intro" type="textarea" :rows="3" maxlength="255" show-word-limit />
          </el-form-item>
          <el-form-item label="源流">
            <el-input v-model="form.history" type="textarea" :rows="4" />
          </el-form-item>
          <el-form-item label="工艺">
            <el-input v-model="form.craft" type="textarea" :rows="4" />
          </el-form-item>

          <el-form-item label="状态">
            <el-radio-group v-model="form.status">
              <el-radio :value="1">上架</el-radio>
              <el-radio :value="0">下架</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>

        <el-divider content-position="left">补充图（{{ drawer.images.length }}）</el-divider>
        <div v-if="drawer.mode === 'create'" class="form-tip">先保存展品，再上传补充图。</div>
        <template v-else>
          <el-upload :http-request="uploadImage" :show-file-list="false" multiple accept="image/jpeg,image/png,image/webp" :disabled="drawer.detailLoading">
            <el-button type="primary" plain>上传图片（最多 6 张 / 单张 5MB）</el-button>
          </el-upload>

          <div class="drawer-images" style="margin-top: 14px">
            <div v-for="(img, idx) in drawer.images" :key="img.id" class="item">
              <el-image :src="img.url" fit="cover" :preview-src-list="drawer.images.map((x) => x.url)" :initial-index="idx" preview-teleported />
              <div class="ops">
                <el-button link size="small" @click="setCover(img)">设为封面</el-button>
                <el-button link size="small" :disabled="idx === 0" @click="moveImage(img, -1)">上移</el-button>
                <el-button link size="small" :disabled="idx === drawer.images.length - 1" @click="moveImage(img, 1)">下移</el-button>
                <el-button link size="small" type="danger" @click="removeImage(img)">删除</el-button>
              </div>
            </div>
          </div>
        </template>
      </div>

      <template #footer>
        <el-button @click="drawer.open = false">取消</el-button>
        <el-button type="primary" :loading="drawer.saving" @click="save">保存</el-button>
      </template>
    </el-drawer>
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
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 16px;
}
.cover-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: -6px 0 16px;
}
.drawer-images .item {
  width: 118px;
}
.drawer-images .ops {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  gap: 2px;
}
.drawer-images :deep(.el-image) {
  display: block;
  width: 100%;
  height: 120px;
}
@media (max-width: 720px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
