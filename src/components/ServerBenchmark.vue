<script setup lang="ts">
import { ref } from 'vue'
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Database,
  Gauge,
  HardDrive,
  Layers,
  ShieldCheck,
  Zap,
} from 'lucide-vue-next'

type BenchTab = 'sustained' | 'concurrency' | 'pagination'
const activeTab = ref<BenchTab>('sustained')

const tabs: { id: BenchTab; label: string; sub: string }[] = [
  { id: 'sustained', label: '30 分钟持续负载', sub: '定速长测 · 空闲恢复' },
  { id: 'concurrency', label: '并发分档压测', sub: '1 – 2,000 并发吞吐' },
  { id: 'pagination', label: '15 万混排翻页', sub: '3,750 页逐项校验' },
]

// 30 分钟持续定速负载（每人每秒 1 次混合请求）
const sustainedRuns = [
  {
    name: 'AniKino · SQLite',
    tag: '1 GiB 容器配额',
    accent: 'emerald',
    users: '32 人',
    requests: '57,600',
    p95: '6.5 ms',
    p99: '7.7 ms',
    memAvg: '52.2 MiB',
    memIdle: '53 MiB',
    cpu: '0.13 核',
    slow: '0 次',
    barPct: 4,
    note: '空闲 10 分钟工作集稳定在 52.6 MiB，极适合低功耗 NAS 长期常驻。',
  },
  {
    name: 'AniKino · PostgreSQL 17',
    tag: '应用 + 数据库各 1 GiB',
    accent: 'indigo',
    users: '1,000 人',
    requests: '1,800,000',
    p95: '1.6 ms',
    p99: '2.9 ms',
    memAvg: '445.8 MiB',
    memIdle: '402 MiB',
    cpu: '0.87 核',
    slow: '0 次',
    barPct: 1.5,
    note: '180 万次请求零失败，全部 1,000 个账号停播后准确回读播放进度。',
  },
  {
    name: 'Emby 4.9.3.0（同环境参考）',
    tag: '8 GiB 容器上限',
    accent: 'slate',
    users: '5 人',
    requests: '9,000',
    p95: '1,344.8 ms',
    p99: '1,381.0 ms',
    memAvg: '1,421.8 MiB',
    memIdle: '1,058 MiB',
    cpu: '0.84 核',
    slow: '900 次',
    barPct: 100,
    note: '本机隔离参考实例，5 人组 5 个账号进度回读均成功；主要延迟集中在续播与列表接口。',
  },
] as const

// 短时高并发混合压测分档（5 秒连续发流）
const concurrencyRows = [
  { users: '1 人', sqlite: '1,785 req/s · 1.1 ms', pg: '1,487 req/s · 1.1 ms', emby: '6 req/s · 1,125.2 ms', memNote: 'SQLite 57 MiB / PG 543 MiB' },
  { users: '5 人', sqlite: '3,941 req/s · 2.5 ms', pg: '4,698 req/s · 2.1 ms', emby: '13 req/s · 1,291.9 ms', memNote: 'SQLite 59 MiB / PG 550 MiB' },
  { users: '10 人', sqlite: '4,063 req/s · 4.3 ms', pg: '5,426 req/s · 3.7 ms', emby: '10 req/s · 2,414.3 ms*', memNote: 'SQLite 60 MiB / PG 559 MiB' },
  { users: '32 人', sqlite: '4,213 req/s · 16.9 ms', pg: '5,601 req/s · 10.3 ms', emby: '已触达 2 秒保护线', memNote: 'SQLite 64 MiB / PG 568 MiB' },
  { users: '100 人', sqlite: '4,215 req/s · 57.8 ms', pg: '5,371 req/s · 31.2 ms', emby: '—', memNote: 'SQLite 72 MiB / PG 575 MiB' },
  { users: '1,000 人', sqlite: '—（建议用 PG）', pg: '5,277 req/s · 476.0 ms', emby: '—', memNote: 'PG 662 MiB · 0 失败' },
  { users: '2,000 人', sqlite: '—（峰值超建议）', pg: '5,417 req/s · 945.4 ms', emby: '—', memNote: 'PG 771 MiB · 2,000 账号回读通过' },
]

// 15 万部电影与整剧混排翻页（按名称排序，每页 40 条）
const paginationRows = [
  { users: '1 人', sqlite1g: '3.0 ms', sqlite8g: '3.1 ms', pg: '3.1 ms', emby: '603.2 ms', failed: '均 0 失败' },
  { users: '32 人', sqlite1g: '92.8 ms', sqlite8g: '45.3 ms', pg: '53.9 ms', emby: '10,008.1 ms', failed: 'Emby 3 次超时' },
  { users: '100 人', sqlite1g: '187.6 ms', sqlite8g: '108.9 ms', pg: '93.6 ms', emby: '—', failed: '均 0 失败' },
  { users: '500 人', sqlite1g: '—', sqlite8g: '—', pg: '301.7 ms', emby: '—', failed: '0 失败 · 1,573 req/s' },
  { users: '1,000 人', sqlite1g: '—', sqlite8g: '—', pg: '500.0 ms', emby: '—', failed: '0 失败 · 1,874 req/s' },
  { users: '2,000 人', sqlite1g: '—', sqlite8g: '—', pg: '1,089.1 ms', emby: '—', failed: '0 失败 · 1,734 req/s' },
]
</script>

<template>
  <section id="performance" class="mt-24 scroll-mt-28 sm:mt-32">
    <!-- 区块标题 -->
    <div class="mx-auto max-w-2xl text-center">
      <div class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/12 dark:text-emerald-300">
        <Gauge :size="14" aria-hidden="true" />
        <span>2027-01-01 真实压测数据</span>
      </div>
      <h2 class="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        15 万部作品大库压测，轻盈且从容
      </h2>
      <p class="mt-3.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
        在 <strong class="font-semibold text-slate-800 dark:text-slate-200">10 万部剧（160 万集）+ 5 万部电影</strong>、共 185 万条记录的容器压测中，检验不同并发与内存配额下的真实延迟、工作集内存与进度一致性。
      </p>
    </div>

    <!-- 4 项核心亮点数字看板 -->
    <div class="mt-9 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      <div class="glass-card p-4 sm:p-5">
        <div class="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Layers :size="14" class="text-indigo-500" aria-hidden="true" />
          <span>压测目录规模</span>
        </div>
        <div class="mt-2 text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
          185 <span class="text-sm font-semibold text-slate-500 dark:text-slate-400">万条</span>
        </div>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">10 万剧 · 160 万集 · 5 万电影</p>
      </div>

      <div class="glass-card p-4 sm:p-5">
        <div class="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <HardDrive :size="14" class="text-emerald-500" aria-hidden="true" />
          <span>SQLite 长测工作集</span>
        </div>
        <div class="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-emerald-600 sm:text-3xl dark:text-emerald-400">
          52.2 <span class="text-sm font-semibold opacity-80">MiB</span>
        </div>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">32 人 30 分钟 · P95 6.5 ms</p>
      </div>

      <div class="glass-card p-4 sm:p-5">
        <div class="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Zap :size="14" class="text-indigo-500" aria-hidden="true" />
          <span>PG 千人定速 P95</span>
        </div>
        <div class="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-indigo-600 sm:text-3xl dark:text-indigo-300">
          1.6 <span class="text-sm font-semibold opacity-80">ms</span>
        </div>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">180 万次请求 · 0 失败</p>
      </div>

      <div class="glass-card p-4 sm:p-5">
        <div class="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <ShieldCheck :size="14" class="text-sky-500" aria-hidden="true" />
          <span>进度回读与排序校验</span>
        </div>
        <div class="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-sky-600 sm:text-3xl dark:text-sky-300">
          100%
        </div>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">3,750 页零错序 · 进度全一致</p>
      </div>
    </div>

    <!-- 交互式 Tab 切换器 -->
    <div class="mt-8 flex justify-center">
      <div
        role="tablist"
        aria-label="压测维度切换"
        class="inline-flex flex-wrap justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] p-1.5 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]"
      >
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          class="cursor-pointer rounded-xl px-4 py-2 text-left transition-all"
          :class="
            activeTab === tab.id
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/8 dark:hover:text-white'
          "
          @click="activeTab = tab.id"
        >
          <div class="text-xs font-bold sm:text-sm">{{ tab.label }}</div>
          <div
            class="mt-0.5 text-[11px]"
            :class="activeTab === tab.id ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'"
          >
            {{ tab.sub }}
          </div>
        </button>
      </div>
    </div>

    <!-- Tab 1: 30 分钟持续负载 -->
    <div v-if="activeTab === 'sustained'" class="mt-6 grid gap-4 lg:grid-cols-3">
      <article
        v-for="run in sustainedRuns"
        :key="run.name"
        class="glass-card flex flex-col p-5 sm:p-6"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="text-base font-bold tracking-tight">{{ run.name }}</h3>
            <p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{{ run.tag }}</p>
          </div>
          <span
            class="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums"
            :class="{
              'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300': run.accent === 'emerald',
              'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300': run.accent === 'indigo',
              'border-slate-500/25 bg-slate-500/10 text-slate-600 dark:text-slate-300': run.accent === 'slate',
            }"
          >
            {{ run.users }}
          </span>
        </div>

        <!-- 主指标：P95 延迟 + 视觉对比条 -->
        <div class="mt-5 rounded-2xl border border-slate-900/6 bg-slate-900/[0.03] p-4 dark:border-white/8 dark:bg-white/[0.03]">
          <div class="flex items-baseline justify-between gap-2">
            <span class="text-xs text-slate-500 dark:text-slate-400">混合请求 P95 延迟</span>
            <span class="text-xs text-slate-500 tabular-nums dark:text-slate-400">P99 {{ run.p99 }}</span>
          </div>
          <div
            class="mt-1 text-2xl font-extrabold tabular-nums sm:text-3xl"
            :class="{
              'text-emerald-600 dark:text-emerald-400': run.accent === 'emerald',
              'text-indigo-600 dark:text-indigo-300': run.accent === 'indigo',
              'text-slate-700 dark:text-slate-200': run.accent === 'slate',
            }"
          >
            {{ run.p95 }}
          </div>
          <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <div
              class="h-full rounded-full transition-all duration-500"
              :style="{ width: `${run.barPct}%` }"
              :class="{
                'bg-emerald-500': run.accent === 'emerald',
                'bg-indigo-500': run.accent === 'indigo',
                'bg-slate-400 dark:bg-slate-500': run.accent === 'slate',
              }"
            />
          </div>
        </div>

        <!-- 细项 4 格 -->
        <dl class="mt-4 grid grid-cols-2 gap-2.5 text-xs">
          <div class="rounded-xl bg-slate-900/[0.025] px-3 py-2 dark:bg-white/[0.03]">
            <dt class="text-slate-500 dark:text-slate-400">总请求数</dt>
            <dd class="mt-0.5 font-bold tabular-nums">{{ run.requests }}</dd>
          </div>
          <div class="rounded-xl bg-slate-900/[0.025] px-3 py-2 dark:bg-white/[0.03]">
            <dt class="text-slate-500 dark:text-slate-400">平均工作集</dt>
            <dd class="mt-0.5 font-bold tabular-nums">{{ run.memAvg }}</dd>
          </div>
          <div class="rounded-xl bg-slate-900/[0.025] px-3 py-2 dark:bg-white/[0.03]">
            <dt class="text-slate-500 dark:text-slate-400">空闲 10 分内存</dt>
            <dd class="mt-0.5 font-bold tabular-nums">{{ run.memIdle }}</dd>
          </div>
          <div class="rounded-xl bg-slate-900/[0.025] px-3 py-2 dark:bg-white/[0.03]">
            <dt class="text-slate-500 dark:text-slate-400">平均 CPU / ≥1s</dt>
            <dd class="mt-0.5 font-bold tabular-nums">{{ run.cpu }} · {{ run.slow }}</dd>
          </div>
        </dl>

        <p class="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {{ run.note }}
        </p>
      </article>
    </div>

    <!-- Tab 2: 并发分档压测 -->
    <div v-else-if="activeTab === 'concurrency'" class="glass-card mt-6 overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 px-5 py-4 dark:border-white/8">
        <div>
          <h3 class="text-sm font-bold">5 秒连续混合负载分档（吞吐量 · P95 延迟）</h3>
          <p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            含列表、详情、分集、续播、海报、256 KiB 视频分段与进度写入；所有通过档位均 0 失败。
          </p>
        </div>
        <span class="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          4 核 Docker ARM64
        </span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[660px] text-left text-xs sm:text-sm">
          <thead>
            <tr class="border-b border-slate-900/8 bg-slate-900/[0.025] text-slate-500 dark:border-white/8 dark:bg-white/[0.025] dark:text-slate-400">
              <th class="px-5 py-3 font-semibold">并发账号</th>
              <th class="px-4 py-3 font-semibold">AniKino · SQLite (1 GiB)</th>
              <th class="px-4 py-3 font-semibold">AniKino · PostgreSQL 17</th>
              <th class="px-4 py-3 font-semibold">Emby 4.9.3.0 (参考)</th>
              <th class="px-5 py-3 font-semibold">平均工作集备注</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-900/6 tabular-nums dark:divide-white/6">
            <tr v-for="row in concurrencyRows" :key="row.users" class="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02]">
              <td class="px-5 py-3 font-bold">{{ row.users }}</td>
              <td class="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-300">{{ row.sqlite }}</td>
              <td class="px-4 py-3 font-medium text-indigo-700 dark:text-indigo-300">{{ row.pg }}</td>
              <td class="px-4 py-3 text-slate-500 dark:text-slate-400">{{ row.emby }}</td>
              <td class="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">{{ row.memNote }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="border-t border-slate-900/8 px-5 py-3 text-xs text-slate-500 dark:border-white/8 dark:text-slate-400">
        * Emby 10 人档 P95 超过 2 秒保护线后按规则停止继续加压，未测更高并发档；此项不代表 Emby 的绝对用户上限。
      </p>
    </div>

    <!-- Tab 3: 15 万作品混排翻页 -->
    <div v-else class="glass-card mt-6 overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 px-5 py-4 dark:border-white/8">
        <div>
          <h3 class="text-sm font-bold">15 万部电影与整剧混排翻页（P95 延迟）</h3>
          <p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            按名称排序、每页 40 条、起始偏移分散至全库 3,750 页；SQLite 与 PostgreSQL 全部 15 万条 ID 顺序 100% 校验一致。
          </p>
        </div>
        <span class="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          3,750 页逐项核对通过
        </span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[660px] text-left text-xs sm:text-sm">
          <thead>
            <tr class="border-b border-slate-900/8 bg-slate-900/[0.025] text-slate-500 dark:border-white/8 dark:bg-white/[0.025] dark:text-slate-400">
              <th class="px-5 py-3 font-semibold">并发人数</th>
              <th class="px-4 py-3 font-semibold">SQLite (1 GiB)</th>
              <th class="px-4 py-3 font-semibold">SQLite (8 GiB)</th>
              <th class="px-4 py-3 font-semibold">PostgreSQL 17</th>
              <th class="px-4 py-3 font-semibold">Emby 4.9.3.0</th>
              <th class="px-5 py-3 font-semibold">结果说明</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-900/6 tabular-nums dark:divide-white/6">
            <tr v-for="row in paginationRows" :key="row.users" class="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02]">
              <td class="px-5 py-3 font-bold">{{ row.users }}</td>
              <td class="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-300">{{ row.sqlite1g }}</td>
              <td class="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-300">{{ row.sqlite8g }}</td>
              <td class="px-4 py-3 font-medium text-indigo-700 dark:text-indigo-300">{{ row.pg }}</td>
              <td class="px-4 py-3 text-slate-500 dark:text-slate-400">{{ row.emby }}</td>
              <td class="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">{{ row.failed }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 数据库选型建议双栏卡片 -->
    <div class="mt-6 grid gap-4 md:grid-cols-2">
      <div class="flex items-start gap-3.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-5 dark:border-emerald-400/20 dark:bg-emerald-500/[0.06]">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
          <Database :size="18" aria-hidden="true" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-bold">家庭自用首选 · 内置 SQLite</h3>
            <span class="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">≤ 32 活跃用户</span>
          </div>
          <p class="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
            零外部数据库依赖，1 GiB 容器下常驻工作集仅约 52–64 MiB，32 人并发 P95 仅 16.9 ms，可应对最高 100 人短时峰值（57.8 ms）。
          </p>
        </div>
      </div>

      <div class="flex items-start gap-3.5 rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.05] p-5 dark:border-indigo-400/20 dark:bg-indigo-500/[0.06]">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
          <Activity :size="18" aria-hidden="true" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-bold">大库多人共享 · PostgreSQL 17</h3>
            <span class="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">最高 1,000 活跃用户</span>
          </div>
          <p class="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
            千人定速长测 P95 仅 1.6 ms，支持 2,000 人峰值短测零失败与全部进度准确回读。4 核主机在千人满载时 CPU 接近饱和，建议按需为扫描与转码预留余量。
          </p>
        </div>
      </div>
    </div>

    <!-- 严谨测试口径与边界说明 -->
    <div class="mt-5 rounded-2xl border border-slate-900/8 bg-slate-900/[0.025] p-4 text-xs leading-6 text-slate-600 dark:border-white/8 dark:bg-white/[0.025] dark:text-slate-400 sm:px-5">
      <div class="flex items-start gap-2.5">
        <CheckCircle2 :size="15" class="mt-0.5 shrink-0 text-indigo-500" aria-hidden="true" />
        <p>
          三组服务采用不同的数据模型、默认缓存与资源配额，请勿直接将单轮测试数据换算为通用产品性能倍数。以下指标适用于已建库后的目录查询、少量直读与进度同步，不等同于同时视频转码或全库首次刮削上限。
        </p>
      </div>
      <details class="group mt-3">
        <summary class="inline-flex cursor-pointer list-none items-center gap-1.5 font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          <Cpu :size="14" aria-hidden="true" />
          <span>展开完整测试环境、采样口径与复现边界</span>
          <ChevronDown :size="14" class="transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ul class="mt-3 list-disc space-y-1.5 border-t border-slate-900/8 pt-3 pl-5 dark:border-white/8">
          <li><strong>运行环境</strong>：2027 年 1 月 1 日于 macOS Docker Linux ARM64 虚拟机内分时隔离运行。服务端固定使用 CPU 0–3（4 逻辑核），压测端使用 CPU 4–6（限 2.5 核、768 MiB），容器 swap 额外配额为 0，全程 OOM 计数均为 0。</li>
          <li><strong>目录构造</strong>：每套服务包含 50,000 部电影、100,000 部剧集、100,000 季、1,600,000 集（共 1,850,000 条记录）。以真实扫描的 360 部电影与 40 部各 16 集的剧集为模板离线扩充并复用媒体文件与图片。</li>
          <li><strong>请求组合</strong>：每 10 次混合请求包含电影列表与详情各 2 次，媒体库入口、剧集分集、海报、续播、256 KiB Range 视频分段与播放进度写入各 1 次，所有账号均独立认证并预置 8 条续播记录。</li>
          <li><strong>内存统计</strong>：每 250 ms 采集 cgroup v2 指标，工作集按 <code class="rounded bg-slate-900/8 px-1 py-0.5 dark:bg-white/10">memory.current − inactive_file</code> 估算；计入 Linux 文件缓存后，30 分钟长测中 SQLite 采样峰值为 1,024.0 MiB，PostgreSQL 组为 1,249.6 MiB（应用 + 数据库双容器之和）。</li>
        </ul>
      </details>
    </div>
  </section>
</template>
