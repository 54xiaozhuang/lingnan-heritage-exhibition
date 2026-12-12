<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// 首页章节导轨：只做定位与状态提示，不承担主导航职能
const items = [
  { id: 'map', no: '02', label: '地域地图' },
  { id: 'preface', no: '03', label: '展览缘起' },
  { id: 'collection', no: '04', label: '展品展区' },
  { id: 'context', no: '05', label: '展陈脉络' },
  { id: 'interactive', no: '06', label: '互动单元' },
  { id: 'about', no: '07', label: '关于非遗' },
]

const activeId = ref('map')
const visible = ref(false)
const atFooter = ref(false)
let observer = null
let footerObserver = null

// 进入展品区后才显示，避免压在首屏大字上
const updateVisible = () => {
  visible.value = window.scrollY > window.innerHeight * 0.72
}

// 互动单元为深色影像底，导轨切换为浅色文字
const onDark = computed(() => activeId.value === 'interactive')

const labelClass = (item) => [
  item.id === activeId.value ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
  onDark.value ? 'text-miwhite-200' : 'text-ihred-700',
]
const lineClass = (item) => {
  const active = item.id === activeId.value
  if (onDark.value) {
    return active ? 'w-7 bg-miwhite-200/80' : 'w-3.5 bg-miwhite-200/30 group-hover:w-5 group-hover:bg-miwhite-200/60'
  }
  return active ? 'w-7 bg-ihred-600' : 'w-3.5 bg-ink-900/25 group-hover:w-5 group-hover:bg-ink-900/40'
}
const noClass = (item) => {
  const active = item.id === activeId.value
  if (onDark.value) return active ? 'text-miwhite-200/90' : 'text-miwhite-200/55'
  return active ? 'text-ihred-600' : 'text-ink-500/70'
}

onMounted(() => {
  updateVisible()
  window.addEventListener('scroll', updateVisible, { passive: true })
  window.addEventListener('resize', updateVisible)

  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visibleEntries.length) activeId.value = visibleEntries[0].target.id
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )
    items.forEach((item) => {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    })

    const footer = document.querySelector('footer')
    if (footer) {
      footerObserver = new IntersectionObserver(
        ([entry]) => {
          atFooter.value = entry.isIntersecting
        },
        { threshold: 0 }
      )
      footerObserver.observe(footer)
    }
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateVisible)
  window.removeEventListener('resize', updateVisible)
  if (observer) observer.disconnect()
  if (footerObserver) footerObserver.disconnect()
})
</script>

<template>
  <nav
    class="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-500 min-[1440px]:block"
    :class="visible && !atFooter ? 'opacity-100' : 'pointer-events-none opacity-0'"
    :aria-hidden="!visible || atFooter"
    aria-label="首页章节"
  >
    <ul class="flex flex-col items-end gap-5">
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          :tabindex="visible && !atFooter ? 0 : -1"
          class="group flex items-center justify-end gap-3 rounded-sm py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          :aria-current="activeId === item.id ? 'true' : undefined"
        >
          <span
            class="font-serif text-[10px] tracking-[0.14em] transition-all duration-500"
            :class="labelClass(item)"
          >
            {{ item.label }}
          </span>
          <span
            class="block h-px transition-all duration-500 ease-soft"
            :class="lineClass(item)"
            aria-hidden="true"
          ></span>
          <span
            class="w-4 text-right font-serif text-[9px] tracking-[0.1em] transition-colors duration-500"
            :class="noClass(item)"
          >
            {{ item.no }}
          </span>
        </a>
      </li>
    </ul>
  </nav>
</template>
