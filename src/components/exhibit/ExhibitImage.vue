<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  ratio: { type: String, default: '4/5' },
  eager: { type: Boolean, default: false },
  position: { type: String, default: 'center' },
  zoom: { type: Boolean, default: false },
  // 无图时的竖排题名与提示，避免新展品出现空白破图
  label: { type: String, default: '' },
  note: { type: String, default: '影像待补' },
})

const loaded = ref(false)
const failed = ref(false)
const hasImage = computed(() => Boolean(props.src) && !failed.value)
</script>

<template>
  <div
    class="relative overflow-hidden rounded-[4px] bg-[#E4DCCB]"
    :style="{ aspectRatio: ratio }"
  >
    <!-- 载入前的纸色底，避免白闪 -->
    <div
      v-if="!loaded && hasImage"
      class="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#EFE8D9_0%,#DED4C1_100%)]"
      aria-hidden="true"
    ></div>

    <img
      v-if="hasImage"
      :src="src"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      class="absolute inset-0 h-full w-full object-cover saturate-[0.88] contrast-[1.02] transition-[opacity,transform] duration-700 ease-soft"
      :class="[loaded ? 'opacity-100' : 'opacity-0', zoom ? 'group-hover:scale-[1.025]' : '']"
      :style="{ objectPosition: position }"
      @load="loaded = true"
      @error="failed = true"
    />

    <!-- 待补影像：纸色底 + 竖排题名，保持展柜质感 -->
    <div
      v-if="!hasImage"
      class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_36%,#F1EADA_0%,#DDD2BE_100%)] px-5 text-center"
    >
      <span class="absolute inset-3 border border-ink-900/10" aria-hidden="true"></span>
      <span class="block h-7 w-px bg-ink-900/20" aria-hidden="true"></span>
      <span
        v-if="label"
        class="font-serif text-[16px] leading-none tracking-[0.24em] text-ink-800/85"
        style="writing-mode: vertical-rl"
      >
        {{ label }}
      </span>
      <span class="block h-7 w-px bg-ink-900/20" aria-hidden="true"></span>
      <span class="text-[10px] tracking-[0.22em] text-ink-500">
        {{ failed ? '图像暂缺' : note }}
      </span>
    </div>

    <!-- 展柜暗角与上下压暗 -->
    <div class="pointer-events-none absolute inset-0 vignette" aria-hidden="true"></div>
    <div class="pointer-events-none absolute inset-0 case-shade" aria-hidden="true"></div>
    <div class="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/[0.06]" aria-hidden="true"></div>
  </div>
</template>
