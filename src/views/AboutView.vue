<script setup>
import { exhibits } from '@/data/exhibits'

const stats = [
  { value: '1557', label: '全国国家级项目', note: '五批合计 · 3610 子项' },
  { value: '165', label: '广东国家级项目', note: '截至 2024 年' },
  { value: '10', label: '非遗十大门类', note: '民间文学至民俗' },
]

const domains = [
  { no: 'Ⅰ', name: '民间文学', desc: '神话、传说、史诗、歌谣与谚语' },
  { no: 'Ⅱ', name: '传统音乐', desc: '民歌、器乐、山歌与劳动号子' },
  { no: 'Ⅲ', name: '传统舞蹈', desc: '民间舞、仪式舞与节庆舞蹈' },
  { no: 'Ⅳ', name: '传统戏剧', desc: '戏曲声腔、剧目与舞台表演' },
  { no: 'Ⅴ', name: '曲艺', desc: '说唱、评书、弹词与地方曲种' },
  { no: 'Ⅵ', name: '传统体育、游艺与杂技', desc: '武术、竞技、游戏与杂技' },
  { no: 'Ⅶ', name: '传统美术', desc: '绘画、雕塑、剪纸、刺绣与年画' },
  { no: 'Ⅷ', name: '传统技艺', desc: '陶瓷、织染、营造与器物制作' },
  { no: 'Ⅸ', name: '传统医药', desc: '诊法、炮制、传统制剂与养生' },
  { no: 'Ⅹ', name: '民俗', desc: '节庆、礼仪、庙会与生产生活习俗' },
]

const protection = [
  {
    no: '01',
    title: '记录与建档',
    text: '以文字、影像与声音保存技艺流程，让难以言传的手感留下可检索的依据。',
  },
  {
    no: '02',
    title: '传承人保护',
    text: '认定代表性传承人，支持带徒授艺，让技艺在人与人的相处中继续传递。',
  },
  {
    no: '03',
    title: '生产性保护',
    text: '在不背离工艺本真的前提下，让传统技艺进入当代生活与市场。',
  },
  {
    no: '04',
    title: '数字化传播',
    text: '用展览、交互与三维技术降低理解门槛，使非遗被更多年轻人看见。',
  },
]

const sources = [
  {
    label: '《中华人民共和国非物质文化遗产法》（2011）',
    href: 'http://www.npc.gov.cn',
  },
  {
    label: '中国非物质文化遗产网 · 中国非物质文化遗产数字博物馆',
    href: 'https://www.ihchina.cn',
  },
  {
    label: '广东省文化和旅游厅 · 非遗保护传承工作情况（2024）',
    href: 'https://whly.gd.gov.cn',
  },
  {
    label: '联合国教科文组织《保护非物质文化遗产公约》（2003）',
    href: 'https://www.unesco.org',
  },
]
</script>

<template>
  <div class="ih-paper ih-page-pad min-h-screen">
    <div class="container-museum">
      <nav class="ih-crumb" aria-label="面包屑">
        <RouterLink to="/" class="transition-colors hover:text-ihred-600">首页</RouterLink>
        <span class="mx-1.5 text-ink-900/25" aria-hidden="true">›</span>
        <span class="text-ink-700">关于非遗</span>
      </nav>

      <!-- 页首 -->
      <h1 class="ih-title mt-8 md:mt-10">何为非物质文化遗产</h1>
      <p class="ih-lead mx-auto mt-6 max-w-3xl text-justify">
        它不是一件静止的器物，而是知识、技艺、仪式与记忆的总和——在人身上存活，也在日常里更新。
      </p>

      <!-- 大数字 -->
      <dl class="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-y-8 text-center sm:grid-cols-3">
        <div v-for="item in stats" :key="item.label">
          <dt class="font-serif text-[40px] leading-none text-ink-900 md:text-[48px]">{{ item.value }}</dt>
          <dd class="mt-2.5 text-[13px] tracking-[0.06em] text-ink-500">{{ item.label }}</dd>
          <dd class="mt-1 text-[11px] text-ink-500">{{ item.note }}</dd>
        </div>
      </dl>

      <!-- 定义引文 -->
      <section class="ih-card-static mt-14 px-6 py-12 md:mt-16 md:px-14 md:py-14" aria-label="非物质文化遗产定义">
        <h2 class="ih-section-head">
          <span class="ih-emblem" aria-hidden="true"></span>
          定义
        </h2>
        <blockquote class="mt-6 text-justify font-serif text-[18px] leading-[2.05] text-ink-800 md:text-[21px]">
          “非物质文化遗产，指各族人民世代相传并视为其文化遗产组成部分的各种传统文化表现形式，以及与传统文化表现形式相关的实物和场所。”
        </blockquote>
        <p class="mt-5 text-[12px] tracking-[0.08em] text-ink-500">
          —— 《中华人民共和国非物质文化遗产法》，2011
        </p>
      </section>

      <!-- 十大门类：红底表头表格 -->
      <section class="mt-16 md:mt-20" aria-labelledby="domains-title">
        <h2 id="domains-title" class="ih-section-head">
          <span class="ih-emblem" aria-hidden="true"></span>
          十大门类
        </h2>

        <div class="mt-6 overflow-x-auto bg-white">
          <table class="ih-table">
            <thead>
              <tr>
                <th class="w-20">编号</th>
                <th class="w-48">门类</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="domain in domains" :key="domain.name">
                <td class="font-serif text-ihred-600">{{ domain.no }}</td>
                <td class="font-serif text-[15px] tracking-[0.06em] text-ink-900">{{ domain.name }}</td>
                <td class="text-left text-ink-700">{{ domain.desc }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 岭南谱系 -->
      <section class="mt-16 md:mt-20" aria-labelledby="lingnan-title">
        <h2 id="lingnan-title" class="ih-section-head">
          <span class="ih-emblem" aria-hidden="true"></span>
          一隅之地，百工之盛
        </h2>

        <div class="mt-6 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div v-reveal>
            <p class="text-justify text-[14px] leading-[2.05] text-ink-700">
              广东现有国家级非遗代表性项目 165 项、省级 816 项，涵盖传统美术、传统技艺、传统音乐、传统戏剧等门类。岭南的工艺传统与中原、海外往来交织，形成了务实、精细、重装饰的地方气质。
            </p>
            <p class="mt-4 text-justify text-[14px] leading-[2.05] text-ink-700">
              本展选取其中四十六项，兼顾“手上功夫”与“台上声腔”：绣、彩、雕、剪、砚、塑、染、核之外，还有嵌瓷、年画、泥塑、玉雕、广式家具、千角灯、粤剧、英歌、陈皮炮制、抽纱，以及广东音乐、潮州音乐、客家山歌、粤曲、木鱼歌、龙舟说唱、咏春拳、蔡李佛拳、赛龙舟、珠玑巷人南迁传说、五羊传说、雷州歌、沙头角鱼灯舞、斗门水上婚嫁、潮剧、高州木偶戏、惠东渔歌、正字戏、紫金花朝戏、瑶族耍歌堂、醉龙与罗定皱纱鱼腐。它们共同回答了同一个问题——材料如何被一双手说服。
            </p>
            <p class="mt-4 text-[11px] text-ink-500">数据来源：广东省文化和旅游厅，2024</p>
          </div>

          <div v-reveal="100" class="ih-card-static">
            <ul>
              <li v-for="item in exhibits" :key="item.slug" class="border-b border-dashed border-ink-900/15 last:border-b-0">
                <RouterLink
                  :to="`/exhibits/${item.slug}`"
                  class="group flex items-center justify-between gap-4 px-5 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                >
                  <span class="flex items-baseline gap-4">
                    <span class="font-serif text-[11px] text-ink-500">{{ item.no }}</span>
                    <span class="font-serif text-[16px] tracking-[0.06em] text-ink-800 transition-colors group-hover:text-ihred-600">
                      {{ item.name }}
                    </span>
                    <span class="hidden text-[11px] tracking-[0.1em] text-ink-500 sm:inline">{{ item.category }}</span>
                  </span>
                  <span class="text-[11px] tracking-[0.1em] text-ink-500 transition-colors group-hover:text-ihred-600">
                    {{ item.region }}
                  </span>
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 保护与传承 -->
      <section class="mt-16 md:mt-20" aria-labelledby="protection-title">
        <h2 id="protection-title" class="ih-section-head">
          <span class="ih-emblem" aria-hidden="true"></span>
          保护与传承
        </h2>
        <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="item in protection" :key="item.no" class="ih-card-static p-6">
            <span class="inline-grid h-7 w-7 place-items-center rounded-full bg-ihred-500 font-serif text-[12px] text-white">
              {{ item.no }}
            </span>
            <h3 class="mt-4 font-serif text-[17px] tracking-[0.08em] text-ink-900">{{ item.title }}</h3>
            <p class="mt-2 text-[13px] leading-[1.95] text-ink-700">{{ item.text }}</p>
          </div>
        </div>
      </section>

      <!-- 本展说明与来源 -->
      <section class="mt-16 grid gap-8 md:mt-20 lg:grid-cols-2 lg:gap-14">
        <div class="ih-card-static p-6">
          <h2 class="ih-section-head">
            <span class="ih-emblem" aria-hidden="true"></span>
            关于本展
          </h2>
          <p class="mt-4 text-justify text-[13px] leading-[2] text-ink-700">
            本站为「岭南非遗数字展」课程演示项目，使用 Vue 3、Vite 与 TailwindCSS 搭建。展品文字根据公开资料整理，图像取自公开网络，仅用于学习交流，版权归原作者所有。三维预览集中在「3D 展馆」：点击展厅中的展台，即可以弹窗查看三维模型与详细说明；展品详情页仅保留高清影像。
          </p>
        </div>

        <div class="ih-card-static p-6">
          <h2 class="ih-section-head">
            <span class="ih-emblem" aria-hidden="true"></span>
            参考资料
          </h2>
          <ul class="mt-4 space-y-3">
            <li v-for="source in sources" :key="source.href">
              <a
                :href="source.href"
                target="_blank"
                rel="noopener noreferrer"
                class="group inline-flex items-start gap-2 text-[13px] leading-[1.8] text-ink-700 transition-colors hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
              >
                <span class="mt-2 h-px w-3 shrink-0 bg-ink-900/25 transition-all group-hover:w-5 group-hover:bg-ihred-500/60" aria-hidden="true"></span>
                {{ source.label }}
                <span class="text-[11px] text-ink-500" aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div class="mt-14 flex justify-center">
        <RouterLink to="/exhibits" class="ih-pill border border-ink-900/15">进入展品展区</RouterLink>
      </div>
    </div>
  </div>
</template>
