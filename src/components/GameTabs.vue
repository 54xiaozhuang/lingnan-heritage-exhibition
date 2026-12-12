<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const active = computed(() => (route.path === '/tea' ? 'tea' : 'stitch'))
</script>

<template>
  <nav class="mx-auto mt-8 flex max-w-lg border border-ink-900/12 bg-white p-1" aria-label="互动单元切换">
    <RouterLink
      to="/stitch"
      class="group flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-[12px] tracking-[0.12em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
      :class="active === 'stitch' ? 'bg-ihred-600 text-white' : 'text-ink-500 hover:text-ihred-600'"
      :aria-current="active === 'stitch' ? 'page' : undefined"
    >
      <span class="font-serif text-[10px]" :class="active === 'stitch' ? 'text-white/70' : 'text-ihred-500'">01</span>
      粤绣绣坊
    </RouterLink>
    <RouterLink
      to="/tea"
      class="group flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-[12px] tracking-[0.12em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
      :class="active === 'tea' ? 'bg-ihred-600 text-white' : 'text-ink-500 hover:text-ihred-600'"
      :aria-current="active === 'tea' ? 'page' : undefined"
    >
      <span class="font-serif text-[10px]" :class="active === 'tea' ? 'text-white/70' : 'text-ihred-500'">02</span>
      潮州茶席
    </RouterLink>
  </nav>
</template>
