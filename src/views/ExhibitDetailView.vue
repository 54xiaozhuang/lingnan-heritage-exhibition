<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { exhibits } from '@/data/exhibits'
import ExhibitImage from '@/components/exhibit/ExhibitImage.vue'
import ImageViewer from '@/components/exhibit/ImageViewer.vue'
import AuthModal from '@/components/common/AuthModal.vue'
import { api } from '@/api/http'
import { useAuth } from '@/composables/useAuth'

const route = useRoute()
const { isLoggedIn } = useAuth()

const activeImage = ref(0)
const viewerOpen = ref(false)

// 后端详情：id / favorited / commentCount；后端未启动时为 null，页面照常浏览
const remote = ref(null)
const authOpen = ref(false)
const favBusy = ref(false)
const favNotice = ref('')
const pendingFavorite = ref(false)
let favTimer = 0

const comments = ref([])
const commentTotal = ref(0)
const commentPage = ref(1)
const commentLoading = ref(false)
const commentBusy = ref(false)
const commentText = ref('')
const commentNotice = ref('')
const commentError = ref('')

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

const favorited = computed(() => Boolean(remote.value?.favorited))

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

// 后端存的是转义后的文本，展示前还原一次，Vue 插值本身不会再解析 HTML
const decodeEntities = (text = '') =>
  String(text)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

const showFavNotice = (message) => {
  favNotice.value = message
  window.clearTimeout(favTimer)
  favTimer = window.setTimeout(() => {
    favNotice.value = ''
  }, 2600)
}

const loadRemote = async () => {
  try {
    remote.value = await api.exhibit(route.params.slug)
  } catch (e) {
    remote.value = null
  }
}

const loadComments = async (page = 1, append = false) => {
  if (!exhibit.value) return
  commentLoading.value = true
  commentError.value = ''
  try {
    const data = await api.comments(route.params.slug, { page, pageSize: 6 })
    const list = (data.list || []).map((item) => ({
      ...item,
      content: decodeEntities(item.content),
    }))
    comments.value = append ? [...comments.value, ...list] : list
    commentTotal.value = Number(data.total) || 0
    commentPage.value = page
  } catch (e) {
    commentError.value = e.message
  } finally {
    commentLoading.value = false
  }
}

const toggleFavorite = async () => {
  if (!isLoggedIn.value) {
    pendingFavorite.value = true
    authOpen.value = true
    return
  }
  if (favBusy.value) return

  if (!remote.value?.id) await loadRemote()
  if (!remote.value?.id) {
    showFavNotice('后端未连接，暂时无法收藏')
    return
  }

  favBusy.value = true
  try {
    if (remote.value.favorited) {
      await api.removeFavorite(remote.value.id)
      remote.value = { ...remote.value, favorited: false }
      showFavNotice('已取消收藏')
    } else {
      await api.addFavorite(remote.value.id)
      remote.value = { ...remote.value, favorited: true }
      showFavNotice('已收藏，可在账户菜单的「我的收藏」查看')
    }
  } catch (e) {
    showFavNotice(e.message)
  } finally {
    favBusy.value = false
  }
}

const submitComment = async () => {
  if (!isLoggedIn.value) {
    authOpen.value = true
    return
  }
  const text = commentText.value.trim()
  if (!text) {
    commentNotice.value = '先写点什么再提交'
    return
  }
  if (text.length > 500) {
    commentNotice.value = '留言不超过 500 字'
    return
  }

  commentBusy.value = true
  commentNotice.value = ''
  try {
    await api.postComment(route.params.slug, text)
    commentText.value = ''
    commentNotice.value = '已提交，审核通过后公开展示'
    await loadComments(1)
  } catch (e) {
    commentNotice.value = e.message
  } finally {
    commentBusy.value = false
  }
}

// 切换到另一件展品时重置视图与互动状态
watch(
  () => route.params.slug,
  () => {
    activeImage.value = 0
    viewerOpen.value = false
    remote.value = null
    comments.value = []
    commentTotal.value = 0
    commentPage.value = 1
    commentText.value = ''
    commentNotice.value = ''
    commentError.value = ''
    pendingFavorite.value = false
    loadRemote()
    loadComments()
  },
  { immediate: true }
)

// 登录 / 退出后重新同步收藏与留言（登录后能看到自己的待审留言）
watch(isLoggedIn, async (loggedIn) => {
  if (!exhibit.value) return
  if (loggedIn) {
    await loadRemote()
    if (pendingFavorite.value) {
      pendingFavorite.value = false
      await toggleFavorite()
    }
  } else {
    pendingFavorite.value = false
    if (remote.value) remote.value = { ...remote.value, favorited: false }
  }
  await loadComments(1)
})

onBeforeUnmount(() => window.clearTimeout(favTimer))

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

        <!-- 互动区：收藏与留言入口 -->
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            class="inline-flex items-center gap-2 border px-4 py-2 text-[12px] tracking-[0.14em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 disabled:cursor-wait disabled:opacity-60"
            :class="
              favorited
                ? 'border-ihred-500/60 bg-ihred-500/5 text-ihred-600'
                : 'border-ink-900/15 text-ink-600 hover:border-ihred-500/50 hover:text-ihred-600'
            "
            :aria-pressed="favorited"
            :disabled="favBusy"
            @click="toggleFavorite"
          >
            <span aria-hidden="true">{{ favorited ? '★' : '☆' }}</span>
            {{ favorited ? '已收藏' : '收藏展品' }}
          </button>

          <a
            href="#comments"
            class="inline-flex items-center gap-2 border border-ink-900/15 px-4 py-2 text-[12px] tracking-[0.14em] text-ink-600 transition-colors duration-300 hover:border-ihred-500/50 hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          >
            观展留言
            <span class="font-serif text-[11px] text-ink-500">{{ commentTotal }}</span>
          </a>
        </div>
        <p v-if="favNotice" class="mt-3 text-center text-[11px] tracking-[0.08em] text-ihred-600" role="status">
          {{ favNotice }}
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

        <!-- 观展留言 -->
        <section id="comments" class="mx-auto mt-16 max-w-4xl scroll-mt-28 border-t border-dashed border-ink-900/15 pt-10">
          <div class="flex flex-wrap items-baseline justify-between gap-3">
            <h2 class="ih-section-head">
              <span class="ih-emblem" aria-hidden="true"></span>
              观展留言
              <span class="ml-2 font-serif text-[13px] font-normal tracking-normal text-ink-500">{{ commentTotal }}</span>
            </h2>
            <p class="text-[11px] tracking-[0.06em] text-ink-500">
              {{ isLoggedIn ? '已登录，可发表留言' : '登录后可发表留言' }}
            </p>
          </div>

          <p class="mt-3 text-[11.5px] leading-[1.9] text-ink-500">
            留言需登录，提交后由管理员审核，通过后公开展示；同一展品 1 分钟内限 1 条。
          </p>

          <div class="mt-5 bg-white p-4 md:p-5">
            <textarea
              v-model="commentText"
              rows="4"
              maxlength="500"
              class="w-full resize-y border border-ink-900/15 bg-miwhite-50 px-3.5 py-3 text-[13.5px] leading-[1.9] text-ink-800 placeholder:text-ink-500/60 focus:border-ihred-500 focus:outline-none focus:ring-1 focus:ring-ihred-500/30"
              :placeholder="isLoggedIn ? '说说你看到的细节，或想追问的工艺问题（1—500 字）' : '登录后即可写下你的观展感受'"
              :aria-label="`为${exhibit.name}写留言`"
            ></textarea>

            <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span class="text-[11px] tracking-[0.04em] text-ink-500">
                {{ commentText.length }} / 500
              </span>
              <button
                type="button"
                class="border border-ihred-500 bg-ihred-500 px-5 py-2 text-[12px] tracking-[0.16em] text-white transition-colors duration-300 hover:bg-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-wait disabled:opacity-60"
                :disabled="commentBusy"
                @click="submitComment"
              >
                {{ commentBusy ? '提交中…' : isLoggedIn ? '提交留言' : '登录后留言' }}
              </button>
            </div>

            <p v-if="commentNotice" class="mt-3 text-[12px] leading-relaxed text-ihred-600" role="status">
              {{ commentNotice }}
            </p>
          </div>

          <div v-if="commentError" class="mt-5 border border-ihred-500/20 bg-ihred-500/5 px-4 py-3 text-[12px] leading-relaxed text-ihred-700" role="alert">
            {{ commentError }}
          </div>

          <div class="mt-7 space-y-3">
            <p v-if="commentLoading && !comments.length" class="py-8 text-center text-[12.5px] text-ink-500">
              正在加载留言…
            </p>
            <p v-else-if="!comments.length" class="py-8 text-center text-[12.5px] text-ink-500">
              还没有留言，来做第一个观展记录。
            </p>

            <article
              v-for="comment in comments"
              :key="comment.id"
              class="border border-ink-900/8 bg-white px-4 py-4 md:px-5"
            >
              <header class="flex flex-wrap items-baseline justify-between gap-2">
                <span class="font-serif text-[14px] tracking-[0.06em] text-ink-800">
                  {{ comment.nickname || comment.username }}
                </span>
                <time class="text-[11px] tracking-[0.06em] text-ink-500">
                  {{ String(comment.createdAt).slice(0, 10) }}
                </time>
              </header>
              <p class="mt-2 whitespace-pre-line text-[13.5px] leading-[1.95] text-ink-700">{{ comment.content }}</p>
              <p v-if="comment.status === 'pending'" class="mt-2 text-[11px] tracking-[0.06em] text-ihred-600">
                待审核，仅自己可见
              </p>
            </article>
          </div>

          <div v-if="comments.length < commentTotal" class="mt-6 text-center">
            <button
              type="button"
              class="border border-ink-900/15 px-5 py-2 text-[12px] tracking-[0.14em] text-ink-600 transition-colors duration-300 hover:border-ihred-500/50 hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 disabled:cursor-wait disabled:opacity-60"
              :disabled="commentLoading"
              @click="loadComments(commentPage + 1, true)"
            >
              {{ commentLoading ? '加载中…' : '加载更多留言' }}
            </button>
          </div>
        </section>
      </div>
    </div>

    <!-- 影像灯箱：点击主图或缩略图进入，支持方向键与 Esc -->
    <ImageViewer
      v-if="viewerOpen && exhibit && hasGallery"
      v-model:index="activeImage"
      :images="gallery"
      @close="viewerOpen = false"
    />

    <AuthModal :open="authOpen" @close="authOpen = false" />
  </div>
</template>
