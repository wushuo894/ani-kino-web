# AniKino 官网（ani-kino-web）

AniKino 桌面影院客户端的独立官方网站项目，基于 **Astro + Vue 3 + Tailwind CSS v4** 构建，支持静态部署至 Cloudflare Pages、GitHub Pages 或 Vercel。

## 特性亮点

- **暗夜影院 × 莫奈液态玻璃风格**：与 AniKino 客户端视觉语言高度统一，内置 Bento 鼠标跟随微光（Spotlight Border）与 Hero 3D 滚动视差。
- **智能系统识别下载**：自动识别 macOS / Windows / Linux 访客，并实时拉取 `wushuo894/ani-kino` GitHub Releases 最新版本号与安装包直链。
- **Anime4K 交互式画质对比滑块**：支持鼠标/触屏左右拖动对比，并切换轻量 / 极致预设。
- **真实 60fps Canvas 弹幕互动演示**：可在官网直接开关弹幕、切换双语字幕、调节透明度并发送测试弹幕。

## 本地开发与构建

```bash
pnpm install
pnpm dev      # 启动本地开发服务器
pnpm check    # Astro + TypeScript 类型检查
pnpm build    # 生成静态站点至 dist/
pnpm preview  # 本地预览生产构建
```

## 替换为实机截图

可将实机截图放入 `public/screenshots/` 目录，在 `src/pages/index.astro`（Hero 主视觉）与 `src/components/Anime4KCompare.vue`（画质对比帧）中直接替换展示。
