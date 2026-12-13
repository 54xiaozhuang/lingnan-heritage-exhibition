<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '../../api'
import { session } from '../../stores/session'

const slug = ref('')
const detail = ref(null)
const comments = ref([])
const commentTotal = ref(0)
const commentText = ref('')
const showComment = ref(false)
const loading = ref(true)

const gallery = computed(() => {
  if (!detail.value) return []
  const urls = [detail.value.cover, ...(detail.value.images || []).map((i) => i.url)]
  return [...new Set(urls)]
})

const regionText = computed(() => {
  if (!detail.value) return ''
  const cities = (detail.value.cities || []).map((c) => c.shortName || c.name)
  return cities.length ? cities.join(' / ') : detail.value.regionText
})

// 后端入库时做了 HTML 转义，展示前还原一次；插值本身不会再解析 HTML
const decodeEntities = (text = '') =>
  String(text)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

async function load() {
  loading.value = true
  try {
    const [d, c] = await Promise.all([api.exhibit(slug.value), api.comments(slug.value, { pageSize: 20 })])
    detail.value = d
    comments.value = (c.list || []).map((item) => ({ ...item, content: decodeEntities(item.content) }))
    commentTotal.value = c.total
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

async function toggleFav() {
  if (!session.token) {
    uni.showToast({ title: '请先在「我的」登录', icon: 'none' })
    return
  }
  const d = detail.value
  try {
    if (d.favorited) {
      await api.removeFavorite(d.id)
      d.favorited = false
      uni.showToast({ title: '已取消收藏', icon: 'none' })
    } else {
      await api.addFavorite(d.id)
      d.favorited = true
      uni.showToast({ title: '已收藏', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  }
}

async function submitComment() {
  if (!session.token) {
    uni.showToast({ title: '请先在「我的」登录', icon: 'none' })
    return
  }
  const text = commentText.value.trim()
  if (!text) {
    uni.showToast({ title: '先写点什么', icon: 'none' })
    return
  }
  try {
    await api.postComment(slug.value, text)
    commentText.value = ''
    showComment.value = false
    uni.showToast({ title: '已提交，审核后展示', icon: 'none' })
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  }
}

onLoad((query) => {
  slug.value = query?.slug || ''
  if (!slug.value) {
    uni.showToast({ title: '缺少展品参数', icon: 'none' })
    return
  }
  load()
})
</script>

<template>
  <view v-if="detail" class="page">
    <swiper class="gallery" indicator-dots circular indicator-active-color="#a81418" indicator-color="rgba(255,255,255,.45)">
      <swiper-item v-for="(url, i) in gallery" :key="i">
        <image class="gallery-img" :src="url" mode="aspectFill" @click="uni.previewImage({ urls: gallery, current: i })" />
      </swiper-item>
    </swiper>

    <view class="head">
      <text class="title">{{ detail.title }}</text>
      <view class="tags">
        <text class="tag">{{ detail.level === 'national' ? '国家级' : '省级' }}</text>
        <text class="tag plain">{{ detail.category }}</text>
      </view>
      <text class="region">申报地区：{{ regionText }}</text>
    </view>

    <view class="block">
      <text class="block-title">简介</text>
      <text class="para">{{ detail.intro }}</text>
    </view>

    <view v-if="detail.history" class="block">
      <text class="block-title">源流</text>
      <text class="para">{{ detail.history }}</text>
    </view>

    <view v-if="detail.craft" class="block">
      <text class="block-title">工艺</text>
      <text class="para">{{ detail.craft }}</text>
    </view>

    <view v-if="detail.images && detail.images.length" class="block">
      <text class="block-title">补充影像</text>
      <view class="thumbs">
        <image
          v-for="(img, i) in detail.images"
          :key="img.id"
          class="thumb"
          :src="img.url"
          mode="aspectFill"
          @click="uni.previewImage({ urls: detail.images.map((x) => x.url), current: i })"
        />
      </view>
    </view>

    <view class="block">
      <view class="comment-head">
        <text class="block-title">观展留言（{{ commentTotal }}）</text>
        <text class="write" @click="showComment = !showComment">{{ showComment ? '收起' : '写留言' }}</text>
      </view>

      <view v-if="showComment" class="write-box">
        <textarea v-model="commentText" class="write-input" placeholder="说说你看到的细节（1—500 字，审核后展示）" maxlength="500" />
        <view class="write-btn" @click="submitComment">提交</view>
      </view>

      <view v-if="!comments.length" class="empty">还没有通过审核的留言</view>
      <view v-for="c in comments" :key="c.id" class="comment">
        <view class="comment-top">
          <text class="comment-user">{{ c.nickname || c.username }}</text>
          <text class="comment-time">{{ String(c.createdAt).slice(0, 10) }}</text>
        </view>
        <text class="comment-text">{{ c.content }}</text>
      </view>
    </view>

    <view class="bar">
      <view class="bar-btn" @click="toggleFav">
        <text class="bar-icon" :class="{ fav: detail.favorited }">{{ detail.favorited ? '★' : '☆' }}</text>
        <text>{{ detail.favorited ? '已收藏' : '收藏' }}</text>
      </view>
      <view class="bar-btn primary" @click="showComment = true">写留言</view>
    </view>
  </view>

  <view v-else-if="loading" class="loading">加载中…</view>
</template>

<style scoped>
.page {
  padding-bottom: 84px;
}
.gallery {
  height: 420px;
  background: #1b211f;
}
.gallery-img {
  width: 100%;
  height: 100%;
}
.head {
  padding: 18px 16px 14px;
  background: #fbfaf7;
}
.title {
  font-family: 'Noto Serif SC', 'Songti SC', serif;
  font-size: 26px;
  letter-spacing: 3px;
  color: #23241f;
}
.tags {
  margin-top: 8px;
  display: flex;
  gap: 6px;
}
.tag {
  font-size: 10px;
  color: #a81418;
  border: 1px solid #d8b3b3;
  border-radius: 2px;
  padding: 1px 6px;
}
.tag.plain {
  color: #4a5a6b;
  border-color: #c3ccd5;
}
.region {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  color: #8d8a80;
}
.block {
  margin-top: 10px;
  padding: 16px;
  background: #fff;
}
.block-title {
  display: block;
  font-family: 'Noto Serif SC', serif;
  font-size: 16px;
  letter-spacing: 2px;
  color: #23241f;
  border-left: 3px solid #a81418;
  padding-left: 9px;
}
.para {
  display: block;
  margin-top: 10px;
  font-size: 13.5px;
  line-height: 2;
  color: #45443d;
  text-align: justify;
}
.thumbs {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.thumb {
  width: calc((100% - 16px) / 3);
  height: 96px;
  background: #e9e4d8;
}
.comment-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.write {
  color: #a81418;
  font-size: 12px;
}
.write-box {
  margin-top: 12px;
}
.write-input {
  width: 100%;
  height: 80px;
  background: #f4f1e9;
  border-radius: 4px;
  padding: 10px;
  font-size: 13px;
  box-sizing: border-box;
}
.write-btn {
  margin-top: 8px;
  height: 34px;
  line-height: 34px;
  text-align: center;
  background: #a81418;
  color: #fff;
  font-size: 13px;
  border-radius: 4px;
}
.empty {
  margin-top: 12px;
  color: #8d8a80;
  font-size: 12px;
}
.comment {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed #e4dccb;
}
.comment-top {
  display: flex;
  justify-content: space-between;
}
.comment-user {
  font-size: 12.5px;
  color: #23241f;
}
.comment-time {
  font-size: 11px;
  color: #b3afa2;
}
.comment-text {
  display: block;
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.8;
  color: #45443d;
}
.bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 10px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom));
  background: #fbfaf7;
  border-top: 1px solid #e9e4d8;
  z-index: 20;
}
.bar-btn {
  flex: 1;
  height: 40px;
  line-height: 40px;
  text-align: center;
  font-size: 13px;
  border: 1px solid #d9d4c8;
  border-radius: 20px;
  color: #45443d;
  background: #fff;
}
.bar-btn.primary {
  background: #a81418;
  border-color: #a81418;
  color: #fff;
}
.bar-icon {
  margin-right: 4px;
  color: #8d8a80;
}
.bar-icon.fav {
  color: #a81418;
}
.loading {
  padding: 60px 0;
  text-align: center;
  color: #8d8a80;
  font-size: 13px;
}
</style>
