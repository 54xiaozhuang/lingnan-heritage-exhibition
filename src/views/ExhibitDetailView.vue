<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { exhibits } from '@/data/exhibits'
import ExhibitImage from '@/components/exhibit/ExhibitImage.vue'
import ImageViewer from '@/components/exhibit/ImageViewer.vue'

const route = useRoute()
const activeImage = ref(0)
const viewerOpen = ref(false)

const currentIndex = computed(() =>
  exhibits.findIndex((item) => item.slug === route.params.slug)
)
const exhibit = computed(() => exhibits[currentIndex.value] || null)

const prevExhibit = computed(() => {
  if (!exhibit.value) return null
  return exhibits[(currentIndex.value - 1 + exhibits.length) % exhibits.length]
})
const nextExhibit = computed(() => {
  if (!exhibit.value) return null
  return exhibits[(currentIndex.value + 1) % exhibits.length]
})

const hasGallery = computed(() => Boolean(exhibit.value?.gallery?.length))

// 新展品暂未配图：给一个占位条目，保证详情页结构完整
const gallery = computed(() => {
  if (!exhibit.value) return []
  if (hasGallery.value) return exhibit.value.gallery
  return [
    {
      src: '',
      alt: `${exhibit.value.name}影像待补`,
      caption: '影像待补 · 计划补入 3 张',
    },
  ]
})

const activeGallery = computed(() => gallery.value[activeImage.value] || gallery.value[0])

// 切换到另一件展品时重置视图
watch(
  () => route.params.slug,
  () => {
    activeImage.value = 0
    viewerOpen.value = false
  }
)

// 打开灯箱时同步当前影像，关闭后仍停留在同一张
const openViewer = (index) => {
  activeImage.value = index
  viewerOpen.value = true
}
</script>

<template>
  <div class="ih-paper ih-page-pad min-h-screen">
    <div class="container-museum">
      <!-- 面包屑与返回 -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <nav class="ih-crumb" aria-label="面包屑">
          <RouterLink to="/" class="transition-colors hover:text-ihred-600">首页</RouterLink>
          <span class="mx-1.5 text-ink-900/25" aria-hidden="true">›</span>
          <RouterLink to="/exhibits" class="transition-colors hover:text-ihred-600">展品展区</RouterLink>
          <span class="mx-1.5 text-ink-900/25" aria-hidden="true">›</span>
          <span class="text-ink-700">{{ exhibit?.name || '展品' }}</span>
        </nav>

        <RouterLink
          to="/exhibits"
          class="group inline-flex items-center gap-2 text-[12px] tracking-[0.1em] text-ink-500 transition-colors hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
        >
          <svg width="14" height="8" viewBox="0 0 14 8" fill="none" class="rotate-180" aria-hidden="true">
            <path d="M0 4h12.5M9.5 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
          </svg>
          返回展区
        </RouterLink>
      </div>

      <!-- 展品不存在 -->
      <div v-if="!exhibit" class="mx-auto mt-16 max-w-md bg-white px-8 py-14 text-center">
        <p class="font-serif text-2xl tracking-[0.08em] text-ink-800">未找到这件展品</p>
        <p class="mt-3 text-[13px] leading-[1.9] text-ink-500">展品可能已调整或链接有误，请返回展区重新选择。</p>
        <RouterLink to="/exhibits" class="ih-pill mt-7 border border-ink-900/15">返回展品展区</RouterLink>
      </div>

      <div v-else>
        <!-- 标题区：仿官网详情页的居中标题 + 两侧纹样 -->
        <h1 class="ih-title mt-8 md:mt-10">{{ exhibit.name }}</h1>
        <p class="mt-3 text-center text-[12px] tracking-[0.2em] text-ink-500">
          {{ exhibit.roman }} · {{ exhibit.alias }}
        </p>

        <!-- 虚线键值表 -->
        <dl class="ih-dl mx-auto mt-9 max-w-4xl">
          <div class="ih-dl-row">
            <div class="flex gap-3">
              <dt class="shrink-0 text-ink-500">项目序号：</dt>
              <dd>{{ exhibit.no }}</dd>
            </div>
            <div class="flex gap-3">
              <dt class="shrink-0 text-ink-500">门类：</dt>
              <dd>{{ exhibit.category }}</dd>
            </div>
          </div>
          <div class="ih-dl-row">
            <div class="flex gap-3">
              <dt class="shrink-0 text-ink-500">所属地区：</dt>
              <dd>{{ exhibit.region }}</dd>
            </div>
            <div class="flex gap-3">
              <dt class="shrink-0 text-ink-500">认定：</dt>
              <dd>{{ exhibit.level }}</dd>
            </div>
          </div>
          <div class="ih-dl-row">
            <div class="flex gap-3">
              <dt class="shrink-0 text-ink-500">年代：</dt>
              <dd>{{ exhibit.era }}</dd>
            </div>
            <div class="flex gap-3">
              <dt class="shrink-0 text-ink-500">影像：</dt>
              <dd>{{ hasGallery ? `${exhibit.gallery.length} 张` : '待补' }}</dd>
            </div>
          </div>
        </dl>

        <div class="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
          <!-- 左栏：影像 -->
          <div class="lg:sticky lg:top-32">
            <div class="bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_40px_-28px_rgba(0,0,0,0.45)]">
              <button
                type="button"
                class="group relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                :class="hasGallery ? 'cursor-zoom-in' : 'cursor-default'"
                :aria-label="hasGallery ? `放大查看：${activeGallery.caption}` : `${exhibit.name}影像待补`"
                @click="hasGallery && openViewer(activeImage)"
              >
                <ExhibitImage
                  :src="activeGallery.src"
                  :alt="activeGallery.alt"
                  :label="exhibit.name"
                  :note="hasGallery ? '影像待补' : '影像待补 · 计划补入 3 张'"
                  ratio="4/5"
                  eager
                  zoom
                />
                <span
                  v-if="hasGallery"
                  class="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-black/55 px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden="true"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="5.2" cy="5.2" r="3.6" stroke="currentColor" stroke-width="1" />
                    <path d="M8 8l3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
                  </svg>
                  放大细部
                </span>
              </button>
            </div>

            <div class="mt-3 flex items-start justify-between gap-6 text-[11px] leading-[1.7] text-ink-500">
              <span>{{ activeGallery.caption }}</span>
              <span v-if="hasGallery" class="shrink-0 font-serif">{{ activeImage + 1 }} / {{ gallery.length }}</span>
              <span v-else class="shrink-0 font-serif text-ink-400">待补</span>
            </div>

            <!-- 缩略图切换 -->
            <div v-if="hasGallery && gallery.length > 1" class="mt-4 flex gap-2.5">
              <button
                v-for="(image, index) in gallery"
                :key="image.src"
                type="button"
                class="relative w-16 overflow-hidden bg-white p-1 transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                :class="
                  activeImage === index
                    ? 'shadow-[0_0_0_2px_#C8161D]'
                    : 'shadow-[0_0_0_1px_rgba(35,36,31,0.12)] hover:shadow-[0_0_0_1px_rgba(200,22,29,0.5)]'
                "
                :aria-label="`查看影像：${image.caption}`"
                :aria-pressed="activeImage === index"
                @click="activeImage = index"
              >
                <img :src="image.src" alt="" loading="lazy" decoding="async" class="aspect-square w-full object-cover saturate-[0.9]" />
              </button>
            </div>

            <p class="mt-5 text-[11px] leading-[1.8] text-ink-500">
              影像取自公开资料，仅作课程演示；图片版权归原作者所有。
            </p>
          </div>

          <!-- 右栏：文字说明 -->
          <div>
            <p class="font-serif text-[16.5px] leading-[2] tracking-[0.02em] text-ink-800 md:text-[17.5px]">
              {{ exhibit.intro }}
            </p>

            <div class="ih-hairline mt-9" aria-hidden="true"></div>

            <section class="mt-8">
              <h2 class="ih-section-head">
                <span class="ih-emblem" aria-hidden="true"></span>
                工艺说明
              </h2>
              <p class="mt-4 text-justify text-[14.5px] leading-[2.05] text-ink-700">{{ exhibit.craft }}</p>
            </section>

            <section class="mt-10">
              <h2 class="ih-section-head">
                <span class="ih-emblem" aria-hidden="true"></span>
                来源背景
              </h2>
              <p class="mt-4 text-justify text-[14.5px] leading-[2.05] text-ink-700">{{ exhibit.origin }}</p>
            </section>

            <section v-if="exhibit.videos?.length" class="mt-10">
              <h2 class="ih-section-head">
                <span class="ih-emblem" aria-hidden="true"></span>
                现场影像
              </h2>
              <div class="mt-4 space-y-5">
                <figure v-for="video in exhibit.videos" :key="video.bvid" class="bg-white p-2.5">
                  <div class="w-full overflow-hidden bg-daiqing-950" style="aspect-ratio: 16 / 9">
                    <iframe
                      class="h-full w-full"
                      :src="`https://player.bilibili.com/player.html?bvid=${video.bvid}&autoplay=0&danmaku=0&high_quality=1`"
                      :title="video.title"
                      loading="lazy"
                      allowfullscreen
                      referrerpolicy="strict-origin-when-cross-origin"
                    ></iframe>
                  </div>
                  <figcaption class="mt-2.5 px-1 text-[11px] leading-[1.7] text-ink-500">
                    <span class="text-ink-800">{{ video.title }}</span>
                    <span class="mx-1.5 text-ink-900/25" aria-hidden="true">|</span>
                    {{ video.source }}
                    <a
                      :href="`https://www.bilibili.com/video/${video.bvid}/`"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="ml-2 text-ihred-600 underline decoration-ihred-500/30 underline-offset-4 transition-colors hover:text-ihred-700"
                    >
                      在 B 站打开 ↗
                    </a>
                  </figcaption>
                </figure>
              </div>
              <p class="mt-3 text-[11px] leading-[1.8] text-ink-500">
                视频由哔哩哔哩官方播放器嵌入，版权归原作者所有，仅作课程演示。
              </p>
            </section>

            <div class="mt-9 flex flex-wrap gap-2">
              <span
                v-for="keyword in exhibit.keywords"
                :key="keyword"
                class="border border-ink-900/10 bg-white px-3 py-1.5 text-[11px] tracking-[0.1em] text-ink-500"
              >
                {{ keyword }}
              </span>
            </div>

            <!-- 上一件 / 下一件 -->
            <div class="mt-12 grid gap-px border-t border-dashed border-ink-900/15 pt-6 sm:grid-cols-2 sm:gap-6">
              <RouterLink
                :to="`/exhibits/${prevExhibit.slug}`"
                class="group block py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
              >
                <span class="text-[11px] tracking-[0.14em] text-ink-500">← 上一件</span>
                <span class="mt-1.5 block font-serif text-[17px] tracking-[0.06em] text-ink-800 transition-colors group-hover:text-ihred-600">
                  {{ prevExhibit.name }}
                </span>
              </RouterLink>
              <RouterLink
                :to="`/exhibits/${nextExhibit.slug}`"
                class="group block py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 sm:text-right"
              >
                <span class="text-[11px] tracking-[0.14em] text-ink-500">下一件 →</span>
                <span class="mt-1.5 block font-serif text-[17px] tracking-[0.06em] text-ink-800 transition-colors group-hover:text-ihred-600">
                  {{ nextExhibit.name }}
                </span>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 影像灯箱：点击主图或缩略图进入，支持方向键与 Esc -->
    <ImageViewer
      v-if="viewerOpen && exhibit && hasGallery"
      v-model:index="activeImage"
      :images="gallery"
      @close="viewerOpen = false"
    />
  </div>
</template>
