<script setup>
import GameTabs from '@/components/game/GameTabs.vue'
import StitchGame from '@/components/game/StitchGame.vue'

const notes = [
  {
    title: '平针铺色',
    text: '针脚平行排列，以丝线色彩铺陈块面。广绣常用它表现花瓣、羽毛与衣纹的明暗过渡。',
  },
  {
    title: '钉金 · 盘金',
    text: '以金线钉绣轮廓、盘绕成纹。潮绣尤擅此道，远观金碧，近看线纹层层起凸。',
  },
  {
    title: '劈丝与光影',
    text: '广绣可将一根丝线劈成极细的绒丝，通过针步方向表现物象的受光与背光，绣面因此有了呼吸。',
  },
]

</script>

<template>
  <div class="ih-paper ih-page-pad min-h-screen">
    <div class="container-museum">
      <nav class="ih-crumb" aria-label="面包屑">
        <RouterLink to="/" class="transition-colors hover:text-ihred-600">首页</RouterLink>
        <span class="mx-1.5 text-ink-900/25" aria-hidden="true">›</span>
        <span class="text-ink-700">互动小游戏</span>
        <span class="mx-1.5 text-ink-900/25" aria-hidden="true">›</span>
        <span class="text-ink-700">粤绣绣坊</span>
      </nav>

      <GameTabs />

      <header class="mx-auto mt-10 max-w-3xl text-center md:mt-12">
        <h1 class="ih-title">在绣绷上，落一针</h1>
        <p class="ih-lead mt-6 text-center">
          取一方五瓣莲绣样，选一线藕荷或黛青，在 25 × 25 的绣格上填满花瓣。每一次落针，都对应粤绣“平针铺色”的基本动作。
        </p>
        <ul class="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] tracking-[0.12em] text-ink-500">
          <li>鼠标 / 触屏 / 键盘均可操作</li>
          <li class="text-ink-900/20" aria-hidden="true">·</li>
          <li>约 3 分钟完成</li>
          <li class="text-ink-900/20" aria-hidden="true">·</li>
          <li>进度自动保存在本机</li>
        </ul>
      </header>

      <div class="mt-12 md:mt-16">
        <StitchGame />
      </div>

      <div class="mt-10 flex flex-col items-start justify-between gap-4 border border-ink-900/10 bg-white px-6 py-5 sm:flex-row sm:items-center">
        <p class="text-[12.5px] leading-[1.9] text-ink-500">
          绣完一针，也可以去茶席坐一会儿：自己生火、候汤、纳茶、洒茶，泡一巡凤凰单丛。
        </p>
        <RouterLink
          to="/tea"
          class="group inline-flex shrink-0 items-center gap-2 text-[12px] tracking-[0.16em] text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
        >
          去潮州茶席
          <svg width="15" height="8" viewBox="0 0 15 8" fill="none" class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
            <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
          </svg>
        </RouterLink>
      </div>

      <!-- 粤绣小识 -->
      <section class="mt-20 md:mt-24" aria-labelledby="notes-title">
        <h2 id="notes-title" class="ih-section-head">
          <span class="ih-emblem" aria-hidden="true"></span>
          粤绣的三则小识
        </h2>

        <dl class="mt-6 grid gap-6 md:grid-cols-3">
          <div v-for="(note, index) in notes" :key="note.title" class="ih-card-static p-6">
            <span class="inline-grid h-7 w-7 place-items-center rounded-full bg-ihred-500 font-serif text-[12px] text-white">
              0{{ index + 1 }}
            </span>
            <dt class="mt-4 font-serif text-[17px] tracking-[0.08em] text-ink-900">{{ note.title }}</dt>
            <dd class="mt-2 text-[13px] leading-[1.95] text-ink-700">{{ note.text }}</dd>
          </div>
        </dl>

        <p class="mt-8 text-[12px] leading-[1.9] text-ink-500">
          本互动为教学示意，针法与图案经过简化，并非真实刺绣工序。绣样图案取意于岭南常见的莲花纹样。
        </p>
      </section>

      <!-- 观展接续 -->
      <div class="mt-14 flex flex-col items-start justify-between gap-4 border-t border-ink-900/10 pt-8 sm:flex-row sm:items-center">
        <p class="font-serif text-[15px] tracking-[0.08em] text-ink-700">绣完之后，再去看看真实的粤绣。</p>
        <RouterLink
          to="/exhibits/yuexiu"
          class="group inline-flex items-center gap-2 text-[12px] tracking-[0.16em] text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
        >
          查看粤绣展品
          <svg width="15" height="8" viewBox="0 0 15 8" fill="none" class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
            <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
          </svg>
        </RouterLink>
      </div>
    </div>
  </div>
</template>
