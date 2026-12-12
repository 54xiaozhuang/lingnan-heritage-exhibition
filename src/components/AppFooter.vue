<script setup>
import { exhibitionInfo } from '@/data/exhibits'

const navLinks = [
  { label: '首页', to: '/' },
  { label: '展品展区', to: '/exhibits' },
  { label: '展陈脉络', to: '/context' },
  { label: '3D展馆', to: '/hall-3d' },
  { label: '互动小游戏', to: '/stitch' },
  { label: '关于非遗', to: '/about' },
]

const sources = [
  { label: '中国非物质文化遗产网', href: 'https://www.ihchina.cn' },
  { label: '广东省文化和旅游厅', href: 'https://whly.gd.gov.cn' },
  { label: '广东省博物馆', href: 'https://www.gdmuseum.com' },
]

// 底部色块：仿官网页脚的城市剪影色带
const blocks = [
  { h: 46, c: '#3C4A57' },
  { h: 30, c: '#2F4A3E' },
  { h: 58, c: '#8E5B4B' },
  { h: 38, c: '#4B5B6B' },
  { h: 70, c: '#7C2B2B' },
  { h: 34, c: '#5B4A3A' },
  { h: 52, c: '#3E5566' },
  { h: 28, c: '#6E7A66' },
  { h: 64, c: '#8E1B1B' },
  { h: 40, c: '#39474F' },
  { h: 56, c: '#4E6A5C' },
  { h: 32, c: '#7A6A52' },
  { h: 48, c: '#2B3E55' },
  { h: 36, c: '#5C3F3A' },
  { h: 62, c: '#3F5A66' },
  { h: 30, c: '#6B5B45' },
  { h: 44, c: '#8E5B4B' },
  { h: 26, c: '#2F4A3E' },
]
</script>

<template>
  <footer class="ih-paper relative overflow-hidden border-t border-ink-900/10 text-ink-700">
    <div class="container-museum relative z-10 pt-12 pb-10 text-center">
      <nav class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px]" aria-label="页脚导航">
        <template v-for="(link, index) in navLinks" :key="link.to">
          <RouterLink
            :to="link.to"
            class="transition-colors hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          >
            {{ link.label }}
          </RouterLink>
          <span v-if="index < navLinks.length - 1" class="text-ink-900/20" aria-hidden="true">|</span>
        </template>
      </nav>

      <div class="ih-hairline mx-auto my-7 max-w-3xl" aria-hidden="true"></div>

      <p class="text-[12px] leading-[2] text-ink-500">
        主办：{{ exhibitionInfo.title }} · 课程演示项目
        <span class="mx-2 text-ink-900/20" aria-hidden="true">|</span>
        参考来源：
        <a
          v-for="(src, index) in sources"
          :key="src.href"
          :href="src.href"
          target="_blank"
          rel="noopener noreferrer"
          class="transition-colors hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
        >
          {{ src.label }}<span v-if="index < sources.length - 1" class="mx-1.5 text-ink-900/20" aria-hidden="true">·</span>
        </a>
      </p>

      <p class="mt-1 text-[12px] leading-[2] text-ink-500">
        Copyright©2026 {{ exhibitionInfo.title }} All Rights Reserved
        <span class="mx-1.5 inline-block h-3.5 w-3.5 align-[-2px] rounded-full bg-ihred-500" aria-hidden="true"></span>
        非商业学习项目 · 内容如有疏漏，欢迎指正
      </p>

      <p class="mt-1 text-[12px] leading-[2] text-ink-500">
        展品文字依据公开资料整理，图像与视频版权归原作者所有，仅用于课程演示与学习交流
      </p>

      <p class="mt-1 text-[12px] leading-[2] text-ink-500">
        AI 生成内容：三维低模（混元 3D）与讲解语音（edge-tts），仅作课程演示，非文物扫描或真人录音
      </p>

      <p class="mt-2 text-[12px] leading-[2] text-ihred-600">
        建议使用 Chrome / Edge / Firefox 浏览器，最佳分辨率 1920 × 1080
      </p>
    </div>

    <!-- 底部色带 -->
    <div class="flex h-24 items-end gap-[2px]" aria-hidden="true">
      <span
        v-for="(block, index) in blocks"
        :key="index"
        class="flex-1"
        :style="{ height: `${block.h}px`, backgroundColor: block.c }"
      ></span>
    </div>
  </footer>
</template>
