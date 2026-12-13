<script setup>
const stitches = [
  { name: '平针', desc: '针脚平铺，色块匀净' },
  { name: '钉金', desc: '金线钉绣，轮廓生辉' },
  { name: '盘金', desc: '金线盘绕，层层起凸' },
]
</script>

<template>
  <section id="interactive" class="relative scroll-mt-24 overflow-hidden bg-daiqing-900" aria-labelledby="interactive-title">
    <!-- 以粤绣金线特写作低对比背景 -->
    <img
      src="/images/yuexiu-detail.webp"
      alt=""
      aria-hidden="true"
      loading="lazy"
      class="absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-45 [filter:saturate(0.6)_brightness(0.95)]"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-daiqing-950 via-daiqing-950/80 to-daiqing-950/35" aria-hidden="true"></div>
    <div class="lattice-light absolute inset-0" aria-hidden="true"></div>
    <div class="absolute inset-0 vignette" aria-hidden="true"></div>

    <div class="container-museum relative grid gap-12 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
      <div v-reveal>
        <p class="eyebrow-light">Interactive · 互动单元</p>
        <h2
          id="interactive-title"
          class="mt-5 font-serif text-[26px] leading-[1.45] tracking-widecn text-miwhite-50 md:text-[32px]"
        >
          在绣绷上，落一针
        </h2>
        <p class="mt-5 max-w-lg text-[14px] leading-[2.05] text-miwhite-200/70">
          取一方五瓣莲绣样，选一线藕荷或黛青，在二十五乘二十五的绣格上填满花瓣。每一次落针，都对应粤绣中“平针铺色”的基本动作。
        </p>

        <div class="rule-ornament mt-7 w-40 text-zheshi-200" aria-hidden="true">
          <span></span>
        </div>

        <ul class="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[11px] tracking-[0.12em] text-miwhite-200/65">
          <li>25 × 25 绣格</li>
          <li class="text-miwhite-200/25" aria-hidden="true">·</li>
          <li>4 色丝线</li>
          <li class="text-miwhite-200/25" aria-hidden="true">·</li>
          <li>支持键盘操作</li>
        </ul>

        <div class="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
          <RouterLink
            to="/stitch"
            class="inline-flex items-center gap-2 border-b border-zheshi-200/40 pb-2 text-[13px] tracking-[0.18em] text-miwhite-100 transition-colors duration-300 hover:border-zheshi-200/80 hover:text-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/70"
          >
            进入粤绣绣坊
            <svg width="15" height="8" viewBox="0 0 15 8" fill="none" aria-hidden="true">
              <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </RouterLink>
          <RouterLink
            to="/tea"
            class="inline-flex items-center gap-2 border-b border-miwhite-200/25 pb-2 text-[12px] tracking-[0.16em] text-miwhite-200/75 transition-colors duration-300 hover:border-zheshi-200/60 hover:text-miwhite-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/70"
          >
            去潮州茶席，自己泡一巡
            <svg width="15" height="8" viewBox="0 0 15 8" fill="none" aria-hidden="true">
              <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </RouterLink>
        </div>
      </div>

      <div v-reveal="120" class="relative border border-miwhite-200/20 bg-daiqing-950/55 p-8 backdrop-blur-[2px] md:p-10">
        <span class="seal-sm absolute right-5 top-5" aria-hidden="true">绣</span>
        <p class="font-serif text-[20px] leading-[1.95] tracking-[0.05em] text-miwhite-100 md:text-[22px]">
          “ 针脚走过的地方，<br />
          时间便有了纹理。 ”
        </p>
        <div class="mt-8 h-px w-12 bg-zheshi-200/30" aria-hidden="true"></div>
        <dl class="mt-8 grid gap-5 sm:grid-cols-3">
          <div v-for="stitch in stitches" :key="stitch.name">
            <dt class="font-serif text-[15px] tracking-[0.12em] text-zheshi-200">{{ stitch.name }}</dt>
            <dd class="mt-2 text-[11.5px] leading-[1.8] text-miwhite-200/65">{{ stitch.desc }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>
