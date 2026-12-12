<template>
  <div class="ih-paper grid min-h-[80vh] place-items-center px-5 pb-20 pt-32">
    <div class="max-w-md text-center">
      <p class="font-serif text-[72px] leading-none text-ihred-500/20 md:text-[96px]">404</p>
      <h1 class="ih-title mt-6 text-[26px] md:text-[32px]">此页不在展线之内</h1>
      <p class="mt-4 text-[13px] leading-[1.95] text-ink-500">
        这条路径可能已经调整，或从未布展。请回到首页，重新选择观展路线。
      </p>
      <RouterLink to="/" class="ih-pill mt-8 border border-ink-900/15">回到首页</RouterLink>
    </div>
  </div>
</template>
