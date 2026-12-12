<script setup>
import GameTabs from '@/components/game/GameTabs.vue'
import TeaGame from '@/components/game/TeaGame.vue'

const notes = [
  {
    title: '潮州四宝',
    text: '红泥炉生火，砂铫煮水，紫砂壶泡茶，白瓷杯品饮。四件器物各守其位，才凑成一席工夫茶。',
  },
  {
    title: '关公巡城 · 韩信点兵',
    text: '三只杯依次巡回斟茶，叫“关公巡城”；壶中最后几滴逐杯点尽，叫“韩信点兵”。为的是三杯浓淡一致，一滴不浪费。',
  },
  {
    title: '二十一式与七式',
    text: '传统潮州工夫茶艺有二十一式，本站取其骨架，压缩为备器、候汤、温器、纳茶、润茶、洒茶、奉茶七式，保留关键判断，省去重复动作。',
  },
  {
    title: '茶三酒四',
    text: '潮汕俗语“茶三酒四”，指茶宜三人、酒宜四人。三只若琛瓯摆成品字，正好一轮；人多了，就再开一泡。',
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
        <span class="text-ink-700">潮州茶席</span>
      </nav>

      <GameTabs />

      <header class="mx-auto mt-10 max-w-3xl text-center md:mt-12">
        <h1 class="ih-title">生一炉火，泡一巡茶</h1>
        <p class="ih-lead mt-6 text-center">
          从红泥炉、砂铫到孟臣罐与若琛瓯，自己选器、生火、候汤、纳茶、润茶、洒茶，再把三杯茶奉到客人面前。七式做完，你会知道一泡凤凰单丛为什么讲究“水、器、手”。
        </p>
        <ul class="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] tracking-[0.12em] text-ink-500">
          <li>七式全流程</li>
          <li class="text-ink-900/20" aria-hidden="true">·</li>
          <li>鼠标 / 触屏可玩</li>
          <li class="text-ink-900/20" aria-hidden="true">·</li>
          <li>约 5 分钟一巡</li>
          <li class="text-ink-900/20" aria-hidden="true">·</li>
          <li>可保存茶签</li>
        </ul>
      </header>

      <div class="mt-12 md:mt-16">
        <TeaGame />
      </div>

      <!-- 潮州茶事小识 -->
      <section class="mt-20 md:mt-24" aria-labelledby="tea-notes-title">
        <h2 id="tea-notes-title" class="ih-section-head">
          <span class="ih-emblem" aria-hidden="true"></span>
          潮州茶事四则
        </h2>

        <dl class="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div v-for="(note, index) in notes" :key="note.title" class="ih-card-static p-6">
            <span class="inline-grid h-7 w-7 place-items-center rounded-full bg-ihred-500 font-serif text-[12px] text-white">
              0{{ index + 1 }}
            </span>
            <dt class="mt-4 font-serif text-[17px] tracking-[0.08em] text-ink-900">{{ note.title }}</dt>
            <dd class="mt-2 text-[13px] leading-[1.95] text-ink-700">{{ note.text }}</dd>
          </div>
        </dl>

        <p class="mt-8 text-[12px] leading-[1.9] text-ink-500">
          本互动为教学示意：茶量、水温、斟茶滴数都经过简化，并非真实茶艺考评标准。茶席器物用矢量图形绘制，不替代实物。
        </p>
      </section>

      <!-- 观展接续 -->
      <div class="mt-14 flex flex-col items-start justify-between gap-6 border-t border-ink-900/10 pt-8 sm:flex-row sm:items-center">
        <p class="font-serif text-[15px] tracking-[0.08em] text-ink-700">茶泡好了，再去看看真正的潮州工夫茶。</p>
        <div class="flex flex-wrap items-center gap-6">
          <RouterLink
            to="/exhibits/chaozhou-tea"
            class="group inline-flex items-center gap-2 text-[12px] tracking-[0.16em] text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          >
            查看潮州工夫茶艺
            <svg width="15" height="8" viewBox="0 0 15 8" fill="none" class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
              <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </RouterLink>
          <RouterLink
            to="/stitch"
            class="inline-flex items-center gap-2 text-[12px] tracking-[0.16em] text-ink-500 transition-colors hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          >
            换一席：粤绣绣坊
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
