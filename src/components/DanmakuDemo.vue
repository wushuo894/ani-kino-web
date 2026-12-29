<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MessageSquare, Send, Subtitles } from 'lucide-vue-next'

interface DemoDanmaku {
  text: string
  color: string
  row: number
  x: number
  speed: number
  width: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
const enabled = ref(true)
const bilingualSub = ref(true)
const opacity = ref(85)
const customInput = ref('')

const SAMPLE_POOL: { text: string; color: string }[] = [
  { text: '前方高能！！！', color: '#fbbf24' },
  { text: 'Anime4K 开起来线条也太锐了吧', color: '#ffffff' },
  { text: '60fps 丝滑弹幕完全不挡主字幕', color: '#38bdf8' },
  { text: '名场面打卡 23333', color: '#ffffff' },
  { text: '双语字幕 + 弹幕居然能同时开！', color: '#a5b4fc' },
  { text: '这作画经费在燃烧啊', color: '#f472b6' },
  { text: '完结撒花 ★,°:.☆(￣▽￣)/$:.°★', color: '#fde047' },
  { text: 'Emby 直连秒开体验极佳', color: '#ffffff' },
  { text: '跳进度字幕也不会丢了好评', color: '#34d399' },
  { text: 'BGM 一响直接泪目', color: '#ffffff' },
]

let rafId = 0
let emitTimer: ReturnType<typeof setInterval> | null = null
let active: DemoDanmaku[] = []
let sampleCursor = 0
let cssW = 0
let cssH = 0
let dpr = 1
let lastTs = 0

function spawn(text: string, color = '#ffffff') {
  const canvas = canvasRef.value
  if (!canvas || cssW <= 0) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const fontSize = Math.max(14, Math.min(20, Math.round(cssH * 0.052)))
  ctx.font = `600 ${fontSize}px "PingFang SC", "Microsoft YaHei UI", sans-serif`
  const width = Math.ceil(ctx.measureText(text).width)
  const maxRows = Math.max(4, Math.floor((cssH * 0.62) / (fontSize * 1.55)))
  const row = Math.floor(Math.random() * maxRows)
  active.push({
    text,
    color,
    row,
    x: cssW + 16,
    speed: 95 + Math.random() * 55,
    width,
  })
}

function handleSend() {
  const txt = customInput.value.trim()
  if (!txt) return
  enabled.value = true
  spawn(txt, '#a5b4fc')
  customInput.value = ''
}

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  cssW = rect.width
  cssH = rect.height
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(cssW * dpr)
  canvas.height = Math.round(cssH * dpr)
}

function tick(ts: number) {
  rafId = requestAnimationFrame(tick)
  const canvas = canvasRef.value
  if (!canvas || cssW <= 0) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016
  lastTs = ts

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, cssW, cssH)

  if (!enabled.value) return

  const fontSize = Math.max(14, Math.min(20, Math.round(cssH * 0.052)))
  const lineH = fontSize * 1.55
  ctx.font = `600 ${fontSize}px "PingFang SC", "Microsoft YaHei UI", sans-serif`
  ctx.textBaseline = 'top'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(2, fontSize * 0.12)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)'
  ctx.globalAlpha = opacity.value / 100

  let wIdx = 0
  for (let i = 0; i < active.length; i++) {
    const dm = active[i]
    dm.x -= dm.speed * dt
    if (dm.x + dm.width < -20) continue
    active[wIdx++] = dm
    const y = 18 + dm.row * lineH
    ctx.fillStyle = dm.color
    ctx.strokeText(dm.text, Math.round(dm.x), Math.round(y))
    ctx.fillText(dm.text, Math.round(dm.x), Math.round(y))
  }
  active.length = wIdx
}

onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
  // 初始预填几条弹幕，打开即见滚动效果
  for (let i = 0; i < 4; i++) {
    const s = SAMPLE_POOL[sampleCursor++ % SAMPLE_POOL.length]
    spawn(s.text, s.color)
    active[active.length - 1].x = cssW * (0.25 + i * 0.22)
  }
  emitTimer = setInterval(() => {
    if (!enabled.value || active.length > 18) return
    const s = SAMPLE_POOL[sampleCursor++ % SAMPLE_POOL.length]
    spawn(s.text, s.color)
  }, 1100)
  rafId = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (rafId) cancelAnimationFrame(rafId)
  if (emitTimer) clearInterval(emitTimer)
})
</script>

<template>
  <div class="glass-card p-5 sm:p-6">
    <!-- 模拟影院播放视口（复用实机超分帧作为真实番剧画面背景） -->
    <div class="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f19]">
      <picture class="pointer-events-none absolute inset-0 block h-full w-full">
        <source srcset="/screenshots/compare-after.avif" type="image/avif" />
        <source srcset="/screenshots/compare-after.webp" type="image/webp" />
        <img
          src="/screenshots/compare-after.webp"
          alt="AniKino 弹幕演示实机番剧背景画面"
          class="h-full w-full object-cover brightness-[0.86] contrast-[1.03]"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <!-- 上下轻微影院暗角，确保弹幕与双语字幕清晰可读 -->
      <div
        class="pointer-events-none absolute inset-0"
        style="background: linear-gradient(180deg, rgba(6, 9, 16, 0.42) 0%, rgba(6, 9, 16, 0.08) 38%, rgba(6, 9, 16, 0.14) 68%, rgba(6, 9, 16, 0.72) 100%);"
      />
      <div class="pointer-events-none absolute top-3.5 left-3.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-medium text-slate-100 backdrop-blur-md">
        Canvas 2D 离屏位图池 · 60fps 独立渲染层
      </div>

      <!-- 真实 60fps Canvas 弹幕画布 -->
      <canvas ref="canvasRef" class="pointer-events-none absolute inset-0 h-full w-full" />

      <!-- 底部原生 ASS 双语字幕模拟（与弹幕完全隔离） -->
      <div class="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center gap-1 text-center">
        <div
          v-if="bilingualSub"
          class="text-xs font-medium tracking-wide text-slate-200/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:text-sm"
        >
          これからも、ずっと一緒に旅を続けよう。
        </div>
        <div class="text-sm font-bold tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)] sm:text-base">
          从今往后，也一直一起继续旅行吧。
        </div>
      </div>
    </div>

    <!-- 互动控制栏 -->
    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
          :class="
            enabled
              ? 'border-indigo-500/35 bg-indigo-500/12 text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-500/20 dark:text-indigo-200'
              : 'border-slate-900/10 bg-slate-900/[0.04] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400'
          "
          @click="enabled = !enabled"
        >
          <MessageSquare class="h-3.5 w-3.5" />
          {{ enabled ? '弹幕：开' : '弹幕：关' }}
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
          :class="
            bilingualSub
              ? 'border-sky-500/35 bg-sky-500/12 text-sky-700 dark:border-sky-400/40 dark:bg-sky-500/20 dark:text-sky-200'
              : 'border-slate-900/10 bg-slate-900/[0.04] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400'
          "
          @click="bilingualSub = !bilingualSub"
        >
          <Subtitles class="h-3.5 w-3.5" />
          {{ bilingualSub ? '双语字幕：开' : '双语字幕：关' }}
        </button>

        <label class="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-slate-900/[0.04] px-3 py-1.5 text-xs text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
          <span>不透明度 {{ opacity }}%</span>
          <input v-model.number="opacity" type="range" min="25" max="100" class="w-16 accent-indigo-600 dark:accent-indigo-400" />
        </label>
      </div>

      <form class="flex flex-1 items-center gap-2 sm:max-w-[260px]" @submit.prevent="handleSend">
        <input
          v-model="customInput"
          type="text"
          maxlength="36"
          placeholder="发一条弹幕试试看..."
          class="h-8 flex-1 rounded-full border border-slate-900/12 bg-white/90 px-3.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500/60 dark:border-white/12 dark:bg-black/35 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-400/60"
        />
        <button
          type="submit"
          class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white transition-colors hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          title="发送测试弹幕"
        >
          <Send class="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  </div>
</template>
