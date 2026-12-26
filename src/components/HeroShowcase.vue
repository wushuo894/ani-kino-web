<script setup lang="ts">
import { ref } from 'vue'
import { Film, Home, Play } from 'lucide-vue-next'

interface ShowcaseScene {
  id: 'home' | 'detail' | 'player'
  label: string
  caption: string
  avif: string
  webp: string
  alt: string
}

const scenes: ShowcaseScene[] = [
  {
    id: 'home',
    label: '首页影院',
    caption: 'Hero 随机巨幕轮播 · 多源媒体库聚合',
    avif: '/screenshots/hero-home.avif',
    webp: '/screenshots/hero-home.webp',
    alt: 'AniKino 原生桌面影院首页界面预览',
  },
  {
    id: 'detail',
    label: '剧集详情',
    caption: '15s 多背景剧照淡入轮播 · 莫奈液态玻璃选集卡片',
    avif: '/screenshots/hero-detail.avif',
    webp: '/screenshots/hero-detail.webp',
    alt: 'AniKino 剧集详情页全屏剧照与选集列表预览',
  },
  {
    id: 'player',
    label: '沉浸播放',
    caption: 'libmpv 硬件解码 · Anime4K 高清超分与 60fps 独立弹幕',
    avif: '/screenshots/hero-player.avif',
    webp: '/screenshots/hero-player.webp',
    alt: 'AniKino 播放页 Anime4K 超分与弹幕实机预览',
  },
]

const activeId = ref<ShowcaseScene['id']>('home')
</script>

<template>
  <div class="mt-12 w-full max-w-5xl">
    <!-- 场景切换胶囊 Tab -->
    <div class="mb-5 flex flex-col items-center gap-2.5">
      <div
        role="tablist"
        aria-label="客户端实机界面预览"
        class="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0d121d]/80 p-1 shadow-[0_10px_30px_rgba(0,0,0,0.4)] backdrop-blur-xl"
      >
        <button
          v-for="scene in scenes"
          :key="scene.id"
          type="button"
          role="tab"
          :aria-selected="activeId === scene.id"
          class="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 sm:px-5 sm:text-[13px]"
          :class="
            activeId === scene.id
              ? 'bg-indigo-500 text-white shadow-[0_4px_16px_rgba(99,102,241,0.45)]'
              : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
          "
          @click="activeId = scene.id"
        >
          <Home v-if="scene.id === 'home'" class="h-3.5 w-3.5" />
          <Film v-else-if="scene.id === 'detail'" class="h-3.5 w-3.5" />
          <Play v-else class="h-3.5 w-3.5" />
          <span>{{ scene.label }}</span>
        </button>
      </div>
      <p class="text-xs text-slate-400">
        {{ scenes.find((s) => s.id === activeId)?.caption }}
      </p>
    </div>

    <!-- 3D 视差客户端实机主视觉（三张图同为 2784×1864，重叠淡入淡出零跳动） -->
    <div class="hero-stage-perspective w-full">
      <div class="hero-window-frame relative">
        <div
          class="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] opacity-60 blur-3xl"
          style="background: radial-gradient(circle at 50% 40%, rgba(99, 102, 241, 0.34), rgba(56, 189, 248, 0.16) 50%, transparent 75%);"
          aria-hidden="true"
        />

        <div class="relative w-full aspect-[2784/1864]">
          <picture
            v-for="(scene, idx) in scenes"
            :key="scene.id"
            class="absolute inset-0 block h-full w-full transition-opacity duration-500 ease-out"
            :class="activeId === scene.id ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'"
          >
            <source :srcset="scene.avif" type="image/avif" />
            <source :srcset="scene.webp" type="image/webp" />
            <img
              :src="scene.webp"
              :alt="scene.alt"
              class="block h-full w-full object-contain drop-shadow-[0_32px_90px_rgba(0,0,0,0.68)]"
              :fetchpriority="idx === 0 ? 'high' : 'low'"
              :loading="idx === 0 ? 'eager' : 'lazy'"
              decoding="async"
            />
          </picture>
        </div>
      </div>
    </div>
  </div>
</template>
