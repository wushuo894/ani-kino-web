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
    caption: '首页剧照轮播 · 多源媒体库聚合',
    avif: '/screenshots/hero-home.avif',
    webp: '/screenshots/hero-home.webp',
    alt: 'AniKino 原生桌面影院首页界面预览',
  },
  {
    id: 'detail',
    label: '剧集详情',
    caption: '多背景剧照轮播 · 渐进模糊详情与选集视图',
    avif: '/screenshots/hero-detail.avif',
    webp: '/screenshots/hero-detail.webp',
    alt: 'AniKino 剧集详情页全屏剧照与选集列表预览',
  },
  {
    id: 'player',
    label: '沉浸播放',
    caption: '播放画质控制 · 独立弹幕 · 音轨与字幕切换',
    avif: '/screenshots/hero-player.avif',
    webp: '/screenshots/hero-player.webp',
    alt: 'AniKino 播放页画质控制与弹幕实机预览',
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
        class="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/85 p-1 shadow-[0_8px_24px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0d121d]/80 dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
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
              ? 'bg-indigo-600 text-white shadow-[0_4px_14px_rgba(79,70,229,0.35)] dark:bg-indigo-500 dark:shadow-[0_4px_16px_rgba(99,102,241,0.45)]'
              : 'text-slate-600 hover:bg-slate-900/[0.05] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100'
          "
          @click="activeId = scene.id"
        >
          <Home v-if="scene.id === 'home'" class="h-3.5 w-3.5" />
          <Film v-else-if="scene.id === 'detail'" class="h-3.5 w-3.5" />
          <Play v-else class="h-3.5 w-3.5" />
          <span>{{ scene.label }}</span>
        </button>
      </div>
      <p class="text-xs text-slate-600 dark:text-slate-400">
        {{ scenes.find((s) => s.id === activeId)?.caption }}
      </p>
    </div>

    <!-- 3D 视差客户端实机主视觉（三张图同为 2784×1864，重叠淡入淡出零跳动） -->
    <div class="hero-stage-perspective w-full">
      <div class="hero-window-frame relative">
        <div
          class="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] opacity-35 blur-3xl dark:opacity-60"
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
              class="block h-full w-full object-contain drop-shadow-[0_24px_60px_rgba(15,23,42,0.2)] dark:drop-shadow-[0_32px_90px_rgba(0,0,0,0.68)]"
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
