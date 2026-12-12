<script setup>
import { computed, ref } from 'vue'
import { onLoad, onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app'
import { api } from '../../api'

const categories = ref([])
const items = ref([])
const keyword = ref('')
const category = ref('')
const page = ref(1)
const total = ref(0)
const loading = ref(false)

const finished = computed(() => total.value > 0 && items.value.length >= total.value)

async function load(reset = false) {
  if (loading.value) return
  loading.value = true
  if (reset) {
    page.value = 1
    items.value = []
  }
  try {
    const data = await api.exhibits({
      page: page.value,
      pageSize: 10,
      keyword: keyword.value.trim(),
      category: category.value,
    })
    items.value = reset ? data.list : items.value.concat(data.list)
    total.value = data.total
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

function onSearch() {
  load(true)
}

function pickCategory(slug) {
  category.value = category.value === slug ? '' : slug
  load(true)
}

function go(slug) {
  uni.navigateTo({ url: `/pages/detail/detail?slug=${slug}` })
}

onLoad(async () => {
  try {
    categories.value = await api.categories()
  } catch {
    /* ignore */
  }
  await load(true)
})

onShow(() => {
  const cached = uni.getStorageSync('ln_mobile_filter_category')
  if (cached) {
    uni.removeStorageSync('ln_mobile_filter_category')
    category.value = cached
    load(true)
  }
})

onPullDownRefresh(async () => {
  await load(true)
  uni.stopPullDownRefresh()
})

onReachBottom(() => {
  if (!loading.value && items.value.length < total.value) {
    page.value += 1
    load()
  }
})
</script>

<template>
  <view class="page">
    <view class="search-bar">
      <input
        v-model="keyword"
        class="search-input"
        placeholder="搜索展品名称或简介"
        confirm-type="search"
        @confirm="onSearch"
      />
      <view class="search-btn" @click="onSearch">搜索</view>
    </view>

    <scroll-view class="chips" scroll-x :show-scrollbar="false">
      <view class="chip-row">
        <view class="chip" :class="{ on: category === '' }" @click="pickCategory('')">全部 {{ total || '' }}</view>
        <view
          v-for="c in categories"
          :key="c.slug"
          class="chip"
          :class="{ on: category === c.slug }"
          @click="pickCategory(c.slug)"
        >
          {{ c.name }}
        </view>
      </view>
    </scroll-view>

    <view class="list">
      <view v-for="e in items" :key="e.id" class="card" @click="go(e.slug)">
        <image class="card-img" :src="e.cover" mode="aspectFill" />
        <view class="card-body">
          <view class="card-top">
            <text class="card-title">{{ e.title }}</text>
            <text class="tag">{{ e.level === 'national' ? '国家级' : '省级' }}</text>
          </view>
          <text class="card-meta">{{ e.category }} · {{ e.regionText }}</text>
          <text class="card-intro">{{ e.intro }}</text>
        </view>
      </view>

      <view v-if="loading" class="hint">加载中…</view>
      <view v-else-if="!items.length" class="hint">没有匹配的展品，换个关键词试试</view>
      <view v-else-if="finished" class="hint">已显示全部 {{ total }} 件</view>
    </view>
  </view>
</template>

<style scoped>
.page {
  padding-bottom: 24px;
}
.search-bar {
  display: flex;
  gap: 8px;
  padding: 12px 14px;
  background: #fbfaf7;
  position: sticky;
  top: 0;
  z-index: 5;
}
.search-input {
  flex: 1;
  height: 36px;
  background: #f0ece2;
  border-radius: 18px;
  padding: 0 14px;
  font-size: 13px;
  color: #23241f;
}
.search-btn {
  height: 36px;
  line-height: 36px;
  padding: 0 14px;
  background: #a81418;
  color: #fff;
  font-size: 13px;
  border-radius: 18px;
}
.chips {
  white-space: nowrap;
  background: #fbfaf7;
  padding: 0 0 10px;
}
.chip-row {
  display: inline-flex;
  gap: 8px;
  padding: 0 14px;
}
.chip {
  padding: 5px 12px;
  font-size: 12px;
  color: #5c5b53;
  background: #f0ece2;
  border-radius: 14px;
}
.chip.on {
  background: #a81418;
  color: #fff;
}
.list {
  padding: 12px 14px 0;
}
.card {
  display: flex;
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 10px;
  box-shadow: 0 1px 3px rgba(35, 36, 31, 0.05);
}
.card-img {
  width: 108px;
  height: 136px;
  flex-shrink: 0;
  background: #e9e4d8;
}
.card-body {
  padding: 11px 12px 9px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.card-top {
  display: flex;
  align-items: center;
  gap: 6px;
}
.card-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 15.5px;
  color: #23241f;
  letter-spacing: 1px;
}
.tag {
  font-size: 9px;
  color: #a81418;
  border: 1px solid #d8b3b3;
  border-radius: 2px;
  padding: 0 4px;
  line-height: 14px;
}
.card-meta {
  margin-top: 4px;
  font-size: 11px;
  color: #8d8a80;
}
.card-intro {
  margin-top: 6px;
  font-size: 12px;
  color: #5c5b53;
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.hint {
  padding: 18px 0;
  text-align: center;
  color: #8d8a80;
  font-size: 12px;
}
</style>
