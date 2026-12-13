<script setup>
import ExhibitImage from '@/components/exhibit/ExhibitImage.vue'

// 数据来源：广东省文化和旅游厅，2024 年 6 月
const stats = [
  { value: '165', label: '国家级项目' },
  { value: '816', label: '省级项目' },
  { value: '5', label: '人类非遗名录' },
]
</script>

<template>
  <section id="about" class="ih-paper scroll-mt-28 py-16 md:py-24" aria-labelledby="about-teaser-title">
    <div class="container-museum grid items-center gap-10 lg:grid-cols-[1fr_1.02fr] lg:gap-16">
      <div v-reveal>
        <div class="bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_36px_-26px_rgba(0,0,0,0.4)]">
          <ExhibitImage
            src="/images/huishu.webp"
            alt="岭南古建筑墙面上的灰塑浮雕，灰白塑形与青砖相映"
            ratio="4/3"
            position="center"
          />
        </div>
        <p class="mt-3 text-center text-[12px] tracking-[0.06em] text-ink-500">
          岭南古建筑 · 屋脊与墙面灰塑
        </p>
      </div>

      <div v-reveal="120">
        <h2 id="about-teaser-title" class="font-serif text-[26px] leading-[1.5] tracking-[0.08em] text-ink-900 md:text-[32px]">
          手艺，是活着的传统
        </h2>

        <p class="mt-5 text-justify text-[14px] leading-[2.05] text-ink-700">
          非物质文化遗产不只是陈列在展柜里的旧物，它存在于针法、刀口、火候与手感之中，由一代代传承人以身体记忆延续。
        </p>

        <dl class="mt-9 grid grid-cols-3 gap-px border border-ink-900/10 bg-ink-900/10">
          <div v-for="item in stats" :key="item.label" class="bg-white px-4 py-5">
            <dt class="font-serif text-[28px] leading-none text-ink-900 md:text-[34px]">{{ item.value }}</dt>
            <dd class="mt-2.5 text-[12px] leading-[1.7] text-ink-500">{{ item.label }}</dd>
          </div>
        </dl>
        <p class="mt-4 text-[11px] text-ink-500">数据来源：广东省文化和旅游厅，2024</p>

        <div class="mt-8 flex items-center gap-4 text-[13px] tracking-[0.14em] text-ihred-600">
          <RouterLink to="/about" class="transition-colors hover:text-ihred-700">了解更多</RouterLink>
          <span class="h-px w-10 bg-ihred-500/30" aria-hidden="true"></span>
        </div>
      </div>
    </div>
  </section>
</template>
