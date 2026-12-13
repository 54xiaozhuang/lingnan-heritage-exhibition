<script setup>
import { onMounted, ref, watch } from 'vue'
import { api } from '@/api/http'
import { useAuth } from '@/composables/useAuth'
import AuthModal from '@/components/common/AuthModal.vue'

const { isLoggedIn, user } = useAuth()

const items = ref([])
const total = ref(0)
const loading = ref(false)
const error = ref('')
const authOpen = ref(false)
const removing = ref(0)

const load = async () => {
  if (!isLoggedIn.value) {
    items.value = []
    total.value = 0
    return
  }
  loading.value = true
  error.value = ''
  try {
    const data = await api.favorites({ pageSize: 50 })
    items.value = data.list || []
    total.value = Number(data.total) || 0
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

const remove = async (id) => {
  removing.value = id
  error.value = ''
  try {
    await api.removeFavorite(id)
    items.value = items.value.filter((item) => item.id !== id)
    total.value = Math.max(0, total.value - 1)
  } catch (e) {
    error.value = e.message
  } finally {
    removing.value = 0
  }
}

watch(isLoggedIn, load)
onMounted(load)
</script>

<template>
  <div class="ih-paper ih-page-pad min-h-screen pb-20">
    <div class="container-museum">
      <nav class="ih-crumb" aria-label="面包屑">
        <RouterLink to="/" class="transition-colors hover:text-ihred-600">首页</RouterLink>
        <span class="mx-1.5 text-ink-900/25" aria-hidden="true">›</span>
        <span class="text-ink-700">我的收藏</span>
      </nav>

      <h1 class="ih-title mt-8 md:mt-10">我的收藏</h1>
      <p class="mt-3 text-center text-[12px] tracking-[0.16em] text-ink-500">
        <template v-if="isLoggedIn">{{ user.name }} · 共 {{ total }} 件展品</template>
        <template v-else>登录后即可收藏展品</template>
      </p>

      <!-- 未登录 -->
      <div v-if="!isLoggedIn" class="mx-auto mt-12 max-w-md border border-ink-900/10 bg-white px-8 py-14 text-center">
        <p class="font-serif text-[22px] tracking-[0.1em] text-ink-800">收藏需要观展账户</p>
        <p class="mt-3 text-[13px] leading-[1.95] text-ink-500">
          登录后可把感兴趣的展品收进这里，下次观展直接从这里进入。
        </p>
        <button
          type="button"
          class="mt-7 border border-ihred-500 bg-ihred-500 px-6 py-2.5 text-[12px] tracking-[0.16em] text-white transition-colors duration-300 hover:bg-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          @click="authOpen = true"
        >
          登录 / 注册
        </button>
      </div>

      <!-- 已登录 -->
      <template v-else>
        <div v-if="error" class="mx-auto mt-8 max-w-2xl border border-ihred-500/20 bg-ihred-500/5 px-4 py-3 text-center text-[12px] leading-relaxed text-ihred-700" role="alert">
          {{ error }}
          <button type="button" class="ml-2 underline underline-offset-4" @click="load">重试</button>
        </div>

        <p v-if="loading && !items.length" class="mt-16 text-center text-[13px] text-ink-500">正在加载收藏…</p>

        <div v-else-if="!items.length && !error" class="mx-auto mt-12 max-w-md border border-ink-900/10 bg-white px-8 py-14 text-center">
          <p class="font-serif text-[22px] tracking-[0.1em] text-ink-800">还没有收藏</p>
          <p class="mt-3 text-[13px] leading-[1.95] text-ink-500">去展品详情页点击「收藏展品」，就会出现在这里。</p>
          <RouterLink
            to="/exhibits"
            class="mt-7 inline-block border border-ink-900/15 px-6 py-2.5 text-[12px] tracking-[0.16em] text-ink-700 transition-colors duration-300 hover:border-ihred-500/50 hover:text-ihred-600"
          >
            去展品展区
          </RouterLink>
        </div>

        <div v-else class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7">
          <article
            v-for="item in items"
            :key="item.id"
            class="group bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_36px_-28px_rgba(0,0,0,0.45)]"
          >
            <RouterLink
              :to="`/exhibits/${item.slug}`"
              class="block overflow-hidden bg-miwhite-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
            >
              <div class="aspect-[4/5] overflow-hidden">
                <img
                  :src="item.cover"
                  :alt="item.title"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-cover saturate-[0.92] transition-transform duration-700 ease-soft group-hover:scale-[1.03]"
                />
              </div>
            </RouterLink>

            <div class="mt-3 flex items-start justify-between gap-3 px-1">
              <div class="min-w-0">
                <RouterLink
                  :to="`/exhibits/${item.slug}`"
                  class="block truncate font-serif text-[17px] tracking-[0.06em] text-ink-900 transition-colors group-hover:text-ihred-600"
                >
                  {{ item.title }}
                </RouterLink>
                <p class="mt-1 truncate text-[11px] tracking-[0.04em] text-ink-500">
                  {{ item.category }} · {{ item.regionText }}
                </p>
              </div>
              <button
                type="button"
                class="shrink-0 border border-ink-900/15 px-2.5 py-1 text-[11px] tracking-[0.08em] text-ink-500 transition-colors duration-300 hover:border-ihred-500/50 hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 disabled:cursor-wait disabled:opacity-60"
                :disabled="removing === item.id"
                :aria-label="`取消收藏：${item.title}`"
                @click="remove(item.id)"
              >
                {{ removing === item.id ? '处理中' : '移除' }}
              </button>
            </div>
          </article>
        </div>
      </template>
    </div>

    <AuthModal :open="authOpen" @close="authOpen = false" />
  </div>
</template>
