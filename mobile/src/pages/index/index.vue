<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '../../api'

const categories = ref([])
const featured = ref([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const [cats, list] = await Promise.all([api.categories(), api.exhibits({ pageSize: 6 })])
    categories.value = cats
    featured.value = list.list
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

function go(slug) {
  uni.navigateTo({ url: `/pages/detail/detail?slug=${slug}` })
}

function goCategory(slug) {
  uni.setStorageSync('ln_mobile_filter_category', slug)
  uni.switchTab({ url: '/pages/list/list' })
}

function goList() {
  uni.switchTab({ url: '/pages/list/list' })
}

onLoad(load)
</script>

<template>
  <view class="page">
    <view class="hero">
      <text class="eyebrow">LINGNAN HERITAGE</text>
      <text class="hero-title">岭南非遗数字展</text>
      <text class="hero-sub">四十六件展品 · 十大门类 · 二十一座城</text>
    </view>

    <swiper
      v-if="featured.length"
      class="banner"
      circular
      autoplay
      :interval="4200"
      indicator-dots
      indicator-color="rgba(255,255,255,.4)"
      indicator-active-color="#a81418"
    >
      <swiper-item v-for="e in featured" :key="e.slug">
        <view class="banner-inner" @click="go(e.slug)">
          <image class="banner-img" :src="e.cover" mode="aspectFill" />
          <view class="banner-shade"></view>
          <view class="banner-cap">
            <text class="cap-title">{{ e.title }}</text>
            <text class="cap-sub">{{ e.category }} · {{ e.regionText }}</text>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <view class="section">
      <view class="section-head">
        <text class="section-title">按门类浏览</text>
      </view>
      <view class="cat-grid">
        <view v-for="c in categories" :key="c.slug" class="cat" @click="goCategory(c.slug)">
          <text class="cat-name">{{ c.name }}</text>
          <text class="cat-count">{{ c.count }} 件</text>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="section-head">
        <text class="section-title">馆藏精选</text>
        <text class="more" @click="goList">全部 46 件 ›</text>
      </view>
      <view v-for="e in featured" :key="'f-' + e.slug" class="card" @click="go(e.slug)">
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
    </view>

    <view class="foot">
      <text>岭南非物质文化遗产数字展</text>
      <text class="foot-sub">课程演示 · 图源公开网络</text>
    </view>
  </view>
</template>

<style scoped>
.page {
  padding-bottom: 40px;
}
.hero {
  background: #1b211f;
  padding: 40px 22px 34px;
  display: flex;
  flex-direction: column;
}
.eyebrow {
  color: #a81418;
  font-size: 10px;
  letter-spacing: 4px;
}
.hero-title {
  margin-top: 10px;
  color: #f6f2e9;
  font-family: 'Noto Serif SC', 'Songti SC', serif;
  font-size: 30px;
  letter-spacing: 3px;
}
.hero-sub {
  margin-top: 10px;
  color: #a9a598;
  font-size: 12px;
  letter-spacing: 1px;
}
.banner {
  height: 216px;
  margin: 14px 14px 0;
  border-radius: 4px;
  overflow: hidden;
}
.banner-inner {
  position: relative;
  width: 100%;
  height: 100%;
}
.banner-img {
  width: 100%;
  height: 100%;
}
.banner-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.05) 40%, rgba(0, 0, 0, 0.62));
}
.banner-cap {
  position: absolute;
  left: 16px;
  bottom: 18px;
  display: flex;
  flex-direction: column;
}
.cap-title {
  color: #fff;
  font-family: 'Noto Serif SC', serif;
  font-size: 22px;
  letter-spacing: 2px;
}
.cap-sub {
  margin-top: 4px;
  color: #ded8c9;
  font-size: 11px;
}
.section {
  padding: 24px 14px 0;
}
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}
.section-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 18px;
  color: #23241f;
  letter-spacing: 2px;
  border-left: 3px solid #a81418;
  padding-left: 9px;
}
.more {
  color: #a81418;
  font-size: 12px;
}
.cat-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cat {
  box-sizing: border-box;
  width: 31%;
  background: #fff;
  border-radius: 4px;
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 3px rgba(35, 36, 31, 0.05);
}
.cat-name {
  font-size: 13px;
  color: #23241f;
}
.cat-count {
  margin-top: 4px;
  font-size: 11px;
  color: #8d8a80;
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
  width: 112px;
  height: 140px;
  flex-shrink: 0;
  background: #e9e4d8;
}
.card-body {
  padding: 12px 12px 10px;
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
  font-size: 16px;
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
  line-height: 1.7;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.foot {
  margin-top: 30px;
  padding: 0 14px;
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
