<script setup>
/**
 * 广东省非遗地图 · 直达页
 * 地图主体已抽成 MapBoard，与首页第二屏共用；本页保留面包屑与标题，便于单独打开
 */
import MapBoard from '@/components/map/MapBoard.vue'
</script>

<template>
  <div class="ih-paper ih-page-pad min-h-screen">
    <div class="container-museum">
      <header>
        <nav class="ih-crumb" aria-label="面包屑">
          <RouterLink to="/" class="transition-colors hover:text-ihred-600">首页</RouterLink>
          <span class="mx-1.5 text-ink-900/25" aria-hidden="true">›</span>
          <span class="text-ink-700">地域地图</span>
        </nav>

        <div class="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <p class="text-[10.5px] tracking-[0.24em] text-ihred-600">按地域看展</p>
            <h1
              class="mt-2 font-serif text-[30px] leading-tight tracking-[0.14em] text-ink-900 md:text-[40px]"
            >
              广东省非遗地图
            </h1>
          </div>
          <RouterLink
            to="/#map"
            class="text-[11px] tracking-[0.08em] text-ink-500 transition-colors hover:text-ihred-600"
          >
            在首页浏览地图 ›
          </RouterLink>
        </div>

        <p class="ih-lead mt-3 max-w-3xl">
          四十六件展品按申报地区落到 21 个地级市；点城市看列表，点项目点直达详情。
        </p>
      </header>

      <MapBoard class="mt-4" />
    </div>
  </div>
</template>
