<script setup>
defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  align: { type: String, default: 'left' }, // left | center
  theme: { type: String, default: 'light' }, // light | dark
  as: { type: String, default: 'h2' },
  titleId: { type: String, default: '' },
})
</script>

<template>
  <div :class="align === 'center' ? 'text-center' : ''">
    <div
      v-if="eyebrow"
      class="flex items-center gap-3"
      :class="align === 'center' ? 'justify-center' : ''"
    >
      <span class="h-1.5 w-1.5 shrink-0 rotate-45 bg-zhusha-500" aria-hidden="true"></span>
      <p :class="theme === 'dark' ? 'eyebrow-light' : 'eyebrow'">{{ eyebrow }}</p>
      <span
        v-if="align !== 'center'"
        class="h-px w-10"
        :class="theme === 'dark' ? 'bg-zheshi-200/30' : 'bg-zheshi-500/35'"
        aria-hidden="true"
      ></span>
    </div>

    <component
      :is="as"
      :id="titleId || undefined"
      class="mt-5 font-serif text-[26px] leading-[1.38] tracking-[0.06em] md:text-[32px]"
      :class="theme === 'dark' ? 'text-miwhite-100' : 'text-ink-900'"
    >
      {{ title }}
    </component>

    <div
      v-if="align === 'center'"
      class="rule-ornament mx-auto mt-6 w-36"
      :class="theme === 'dark' ? 'text-zheshi-200' : 'text-zheshi-500'"
      aria-hidden="true"
    >
      <span></span>
    </div>

    <p
      v-if="desc"
      class="mt-5 max-w-2xl text-[13.5px] leading-[2.05]"
      :class="[
        theme === 'dark' ? 'text-miwhite-200/70' : 'text-ink-500',
        align === 'center' ? 'mx-auto' : '',
      ]"
    >
      {{ desc }}
    </p>
  </div>
</template>
