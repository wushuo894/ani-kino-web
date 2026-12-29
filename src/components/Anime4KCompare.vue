<script setup lang="ts">
import { computed, ref } from 'vue'
import { MoveHorizontal, Sparkles, ZoomIn, ZoomOut } from 'lucide-vue-next'

const splitPct = ref(56)
const dragging = ref(false)
const zoomed = ref(false)
const stageRef = ref<HTMLElement | null>(null)

const zoomStyle = computed(() =>
  zoomed.value
    ? {
        transform: 'scale(2.15)',
        transformOrigin: '60% 34%',
        transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
      }
    : {
        transform: 'scale(1)',
        transformOrigin: '60% 34%',
        transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
      },
)

function updateSplitFromClientX(clientX: number) {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0) return
  const pct = ((clientX - rect.left) / rect.width) * 100
  splitPct.value = Math.max(6, Math.min(94, pct))
}

function onPointerDown(e: PointerEvent) {
  dragging.value = true
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
  updateSplitFromClientX(e.clientX)
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return
  updateSplitFromClientX(e.clientX)
}

function onPointerUp() {
  dragging.value = false
}
</script>

<template>
  <div class="glass-card p-5 sm:p-6">
    <!-- 顶部控制条 -->
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        <Sparkles class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <span>实机同帧截屏对比 · 左右拖动滑块查看线条重建效果</span>
      </div>
      <div class="inline-flex rounded-full border border-slate-900/10 bg-slate-900/[0.04] p-1 text-xs dark:border-white/10 dark:bg-black/30">
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium transition-colors"
          :class="!zoomed ? 'bg-indigo-600 text-white dark:bg-indigo-500' : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'"
          @click="zoomed = false"
        >
          <ZoomOut class="h-3.5 w-3.5" />
          1x 全景
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium transition-colors"
          :class="zoomed ? 'bg-indigo-600 text-white dark:bg-indigo-500' : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'"
          @click="zoomed = true"
        >
          <ZoomIn class="h-3.5 w-3.5" />
          2x 细节放大
        </button>
      </div>
    </div>

    <!-- 实机同帧 Before / After 对比画布（优先 AVIF，回退 WebP） -->
    <div
      ref="stageRef"
      class="relative aspect-[16/9] w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-[#0d1220] cursor-ew-resize touch-none"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <!-- 右侧底层：开启 Anime4K 超分后的实机渲染帧 -->
      <div class="absolute inset-0 overflow-hidden">
        <picture class="block h-full w-full">
          <source srcset="/screenshots/compare-after.avif" type="image/avif" />
          <source srcset="/screenshots/compare-after.webp" type="image/webp" />
          <img
            src="/screenshots/compare-after.webp"
            alt="开启 Anime4K 实时超分后的实机画面"
            class="h-full w-full object-cover pointer-events-none"
            :style="zoomStyle"
            draggable="false"
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>

      <!-- 左侧顶层：未开启超分的原始视频帧 -->
      <div
        class="absolute inset-0 overflow-hidden"
        :style="{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }"
      >
        <picture class="block h-full w-full">
          <source srcset="/screenshots/compare-before.avif" type="image/avif" />
          <source srcset="/screenshots/compare-before.webp" type="image/webp" />
          <img
            src="/screenshots/compare-before.webp"
            alt="未开启超分的原始视频画面"
            class="h-full w-full object-cover pointer-events-none"
            :style="zoomStyle"
            draggable="false"
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>

      <!-- 左右标签 -->
      <div class="pointer-events-none absolute top-3.5 left-3.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-medium text-slate-200 backdrop-blur-md">
        原片（未开超分）
      </div>
      <div class="pointer-events-none absolute top-3.5 right-3.5 rounded-full border border-indigo-400/40 bg-indigo-500/25 px-3 py-1 text-xs font-semibold text-indigo-100 backdrop-blur-md">
        Anime4K 实时超分
      </div>

      <!-- 分割线与抓手 -->
      <div
        class="pointer-events-none absolute inset-y-0 w-0.5 bg-white/85 shadow-[0_0_18px_rgba(255,255,255,0.65)]"
        :style="{ left: `${splitPct}%` }"
      >
        <div class="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-slate-950/85 text-white shadow-xl backdrop-blur-md">
          <MoveHorizontal class="h-4.5 w-4.5" />
        </div>
      </div>
    </div>

    <div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
      <span>点击「2x 细节放大」可近距离对比发丝与轮廓线条的锐度重建效果</span>
      <span class="text-slate-500">实机截屏 · 未经后期修饰</span>
    </div>
  </div>
</template>
