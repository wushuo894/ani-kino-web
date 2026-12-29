<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Download, Github, Sparkles, ArrowUpRight, Monitor, Apple, Terminal } from 'lucide-vue-next'

type PlatformKey = 'macos' | 'windows' | 'linux'
type ArchKey = 'arm64' | 'amd64'

interface ReleaseAsset {
  name: string
  browser_download_url: string
  size: number
}

interface SharedReleaseData {
  version: string
  starCount: number | null
  assets: ReleaseAsset[]
}

const REPO = 'wushuo894/ani-kino'
const RELEASES_URL = `https://github.com/${REPO}/releases`
const REPO_URL = `https://github.com/${REPO}`
const CACHE_KEY = 'anikino-web:github-release:v1'
const CACHE_TTL_MS = 5 * 60 * 1000

// 模块级共享 Promise：首屏与底部卡片复用同一次请求，避免重复消耗 GitHub 匿名限额
let sharedReleasePromise: Promise<SharedReleaseData> | null = null

function loadSharedRelease(): Promise<SharedReleaseData> {
  if (sharedReleasePromise) return sharedReleasePromise
  sharedReleasePromise = (async () => {
    if (typeof sessionStorage !== 'undefined') {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (parsed && typeof parsed.ts === 'number' && Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data) {
            return parsed.data as SharedReleaseData
          }
        }
      } catch {
        // 忽略缓存读取异常
      }
    }
    const result: SharedReleaseData = { version: '', starCount: null, assets: [] }
    try {
      const [relRes, repoRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch(`https://api.github.com/repos/${REPO}`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
      ])
      if (relRes.ok) {
        const rel = await relRes.json()
        if (rel?.tag_name) result.version = rel.tag_name
        if (Array.isArray(rel?.assets)) result.assets = rel.assets
      }
      if (repoRes.ok) {
        const info = await repoRes.json()
        if (typeof info?.stargazers_count === 'number') result.starCount = info.stargazers_count
      }
      if ((result.version || result.starCount !== null) && typeof sessionStorage !== 'undefined') {
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: result }))
        } catch {
          // 忽略存储配额异常
        }
      }
    } catch {
      // 离线或触发 GitHub 限流时静默回退至 Releases 链接
    }
    return result
  })()
  return sharedReleasePromise
}

const props = defineProps<{
  variant?: 'hero' | 'cards'
}>()

const detectedPlatform = ref<PlatformKey>('macos')
const detectedArch = ref<ArchKey>('amd64')
const latestVersion = ref('')
const starCount = ref<number | null>(null)
const assets = ref<ReleaseAsset[]>([])

function detectPlatform(): PlatformKey {
  if (typeof navigator === 'undefined') return 'macos'
  const ua = (navigator.userAgent || '').toLowerCase()
  if (ua.includes('win')) return 'windows'
  if (ua.includes('linux') && !ua.includes('android')) return 'linux'
  return 'macos'
}

function detectArchFallback(platform: PlatformKey): ArchKey {
  if (platform === 'macos') return 'arm64'
  if (typeof navigator === 'undefined') return 'amd64'
  const ua = (navigator.userAgent || '').toLowerCase()
  if (ua.includes('arm64') || ua.includes('aarch64')) return 'arm64'
  return 'amd64'
}

async function detectArch(platform: PlatformKey): Promise<ArchKey> {
  if (platform === 'macos') return 'arm64'
  try {
    const uaData = (navigator as Navigator & {
      userAgentData?: { getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }> }
    }).userAgentData
    const high = await uaData?.getHighEntropyValues?.(['architecture'])
    const arch = (high?.architecture || '').toLowerCase()
    if (arch.includes('arm')) return 'arm64'
    if (arch.includes('x86') || arch.includes('64')) return 'amd64'
  } catch {
    // 不支持 UA-CH 时回退 UA 字符串判断
  }
  return detectArchFallback(platform)
}

function isArm64Name(name: string): boolean {
  return /(?:^|[-_.])(arm64|aarch64)(?:[-_.]|$)/.test(name)
}

function isAmd64Name(name: string): boolean {
  return /(?:^|[-_.])(amd64|x64|x86_64)(?:[-_.]|$)/.test(name)
}

// 底部平台卡片优先匹配访客当前平台的架构，跨平台浏览时使用该平台的默认架构。
function downloadArch(platform: PlatformKey): ArchKey {
  if (platform === 'macos') return 'arm64'
  return detectedPlatform.value === platform ? detectedArch.value : 'amd64'
}

// 只匹配当前平台和架构的主程序附件，缺少安装包时打开正式版本列表。
function findAssetUrl(platform: PlatformKey): string {
  const matchArch = downloadArch(platform) === 'arm64' ? isArm64Name : isAmd64Name
  const matchingAssets = assets.value.filter(asset => matchArch(asset.name.toLowerCase()))
  const platformFormats: Record<PlatformKey, RegExp[]> = {
    macos: [/\.dmg$/i, /(?:darwin|macos).*\.tar\.gz$/i],
    windows: [/\.(exe|msi)$/i, /windows.*\.tar\.gz$/i],
    linux: [/\.deb$/i, /\.rpm$/i, /linux.*\.tar\.gz$/i],
  }
  for (const format of platformFormats[platform]) {
    const asset = matchingAssets.find(asset => format.test(asset.name))
    if (asset) return asset.browser_download_url
  }
  return RELEASES_URL
}

const primaryMeta = computed(() => {
  switch (detectedPlatform.value) {
    case 'windows':
      return {
        label: '下载 Windows 版',
        sub: `Windows 10 / 11 · ${detectedArch.value === 'arm64' ? 'ARM64' : 'x64'}`,
        url: findAssetUrl('windows'),
      }
    case 'linux':
      return {
        label: '下载 Linux 版',
        sub: `DEB / RPM · ${detectedArch.value === 'arm64' ? 'ARM64' : 'x86_64'}`,
        url: findAssetUrl('linux'),
      }
    default:
      return {
        label: '下载 macOS 版',
        sub: 'Apple Silicon / macOS 13+ · 原生 VideoToolbox',
        url: findAssetUrl('macos'),
      }
  }
})

const platformCards = computed(() => [
  {
    key: 'macos' as PlatformKey,
    name: 'macOS',
    arch: 'Apple Silicon (arm64)',
    desc: 'AVPlayer / libmpv 双内核 · VideoToolbox 硬解',
    icon: Apple,
    url: findAssetUrl('macos'),
  },
  {
    key: 'windows' as PlatformKey,
    name: 'Windows',
    arch: 'Windows 10 / 11 · x64 / ARM64',
    desc: '原生 D3D11 + gpu-next 满血 Anime4K · HDR 色调映射',
    icon: Monitor,
    url: findAssetUrl('windows'),
  },
  {
    key: 'linux' as PlatformKey,
    name: 'Linux',
    arch: 'x86_64 / ARM64',
    desc: 'libmpv 内嵌播放 · 提供 DEB、RPM 和压缩包',
    icon: Terminal,
    url: findAssetUrl('linux'),
  },
])

onMounted(async () => {
  const plat = detectPlatform()
  detectedPlatform.value = plat
  detectedArch.value = await detectArch(plat)
  const data = await loadSharedRelease()
  latestVersion.value = data.version
  starCount.value = data.starCount
  assets.value = data.assets
})
</script>

<template>
  <!-- Hero 首屏智能下载按钮组 -->
  <div v-if="variant !== 'cards'" class="flex flex-col items-center gap-4">
    <div class="flex flex-wrap items-center justify-center gap-3.5">
      <a
        :href="primaryMeta.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group inline-flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-500 via-indigo-500 to-sky-500 px-7 text-[15px] font-semibold text-white shadow-[0_12px_36px_rgba(99,102,241,0.42)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(99,102,241,0.56)]"
      >
        <Download class="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-y-0.5" />
        <span>{{ primaryMeta.label }}</span>
        <span
          v-if="latestVersion"
          class="rounded-full bg-white/18 px-2 py-0.5 text-xs font-medium text-white/95 tabular-nums"
        >
          {{ latestVersion }}
        </span>
      </a>

      <a
        :href="REPO_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex h-12 items-center gap-2 rounded-full border border-slate-900/12 bg-white/85 px-6 text-[15px] font-medium text-slate-800 shadow-[0_4px_14px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-900/25 hover:bg-white dark:border-white/14 dark:bg-white/[0.05] dark:text-slate-100 dark:shadow-none dark:hover:border-white/28 dark:hover:bg-white/[0.1]"
      >
        <Github class="h-4.5 w-4.5 text-slate-600 dark:text-slate-300" />
        <span>GitHub 开源仓库</span>
        <span
          v-if="starCount !== null"
          class="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2 py-0.5 text-xs text-amber-700 tabular-nums dark:bg-white/10 dark:text-amber-300"
        >
          ★ {{ starCount }}
        </span>
      </a>
    </div>

    <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
      <span class="inline-flex items-center gap-1.5">
        <Sparkles class="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
        {{ primaryMeta.sub }}
      </span>
      <span class="hidden text-slate-300 dark:text-slate-600 sm:inline">·</span>
      <a
        :href="RELEASES_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-0.5 text-slate-700 underline decoration-slate-400/50 underline-offset-4 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:decoration-white/20 dark:hover:text-indigo-300"
      >
        查看全部平台与历史版本
        <ArrowUpRight class="h-3.5 w-3.5" />
      </a>
    </div>
  </div>

  <!-- 底部三平台下载卡片 -->
  <div v-else class="grid grid-cols-1 gap-5 md:grid-cols-3">
    <a
      v-for="item in platformCards"
      :key="item.key"
      :href="item.url"
      target="_blank"
      rel="noopener noreferrer"
      class="glass-card group flex flex-col justify-between p-6 text-left transition-all hover:-translate-y-1"
      :class="detectedPlatform === item.key ? 'ring-1 ring-indigo-500/45 dark:ring-indigo-400/50' : ''"
    >
      <div>
        <div class="flex items-center justify-between">
          <div class="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-500/15 bg-indigo-500/8 text-indigo-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-indigo-300">
            <component :is="item.icon" class="h-5 w-5" />
          </div>
          <span
            v-if="detectedPlatform === item.key"
            class="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-200"
          >
            当前系统推荐
          </span>
        </div>

        <h3 class="mt-5 text-lg font-semibold text-slate-900 dark:text-white">{{ item.name }}</h3>
        <div class="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-300/90">{{ item.arch }}</div>
        <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{{ item.desc }}</p>
      </div>

      <div class="mt-6 flex items-center justify-between border-t border-slate-900/8 pt-4 text-sm font-medium text-slate-700 group-hover:text-indigo-600 dark:border-white/8 dark:text-slate-200 dark:group-hover:text-indigo-300">
        <span>下载安装包 {{ latestVersion || '' }}</span>
        <Download class="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
      </div>
    </a>
  </div>
</template>
