---
title: 快速开始
description: 在 macOS、Windows 或 Linux 上安装 AniKino，完成播放内核初始化并开始观看第一部作品。
group: 入门指南
order: 1
---

## 1. 下载与安装

前往 [AniKino 官网下载页](/#download) 或 [GitHub Releases](https://github.com/wushuo894/ani-kino/releases) 获取对应平台的安装包：

| 平台 | 架构 | 发行文件 | 系统要求 |
| --- | --- | --- | --- |
| **macOS** | Apple Silicon (`darwin/arm64`) | `anikino-*-arm64.dmg` | macOS 13 及以上 |
| **Windows** | `windows/amd64` / `windows/arm64` | NSIS 安装包（`.exe`） | Windows 10 / 11 |
| **Linux** | `linux/amd64` / `linux/arm64` | `.deb`、`.rpm` 或 `.tar.gz` | 主流 X11 / Wayland 桌面环境 |

### macOS 首次打开提示「已损坏」或「无法验证开发者」

由于个人开源项目未使用付费 Apple Developer 证书公证，首次从浏览器下载打开时可能触发系统安全隔离。在终端执行以下命令移除隔离属性后即可正常启动：

```bash
xattr -dr com.apple.quarantine /Applications/AniKino.app
```

## 2. 选择播放内核

> macOS 的 v1.0.6 及更早正式版使用 libmpv。AVPlayer 内核切换与 MetalFX 的首发版本以 [GitHub Releases 的更新日志](https://github.com/wushuo894/ani-kino/releases) 为准。可在「设置 → 关于」查看已安装的版本。

- **macOS** 默认使用系统 **AVPlayer**。播放原生兼容的视频无需预先下载辅助组件；在 **「设置 → 内核与画质 → 首选播放内核」** 可切换为 **libmpv**，保存后下次起播生效。播放需要转封装的 MKV 或本地蓝光 ISO 时，可按需下载 **FFmpeg** 等辅助组件。
- **Windows 和 Linux** 使用 **libmpv**。Windows 可在 **「内核与画质」** 一键下载或手动导入对应组件。Linux 可复用系统的 `libmpv.so.2`，例如在 Debian / Ubuntu 上安装 `libmpv2`。
- 使用 libmpv 或需要转封装 / 渲染特效字幕而缺少必需组件时，会引导一键补全。下载组件时会校验远端 SHA-256 完整性，遇到 GitHub API 限流时会自动降级跳过校验继续完成下载。
- 下载组件较慢时，可在 **「设置 → 网络与缓冲」** 检查全局代理和直连设置。两种内核的画质选项见 [播放、画质与弹幕](/docs/playback-danmaku)。

> 提示：AniKino 支持直接拖放视频文件、`.strm` 或蓝光 `.iso` 原盘到主窗口立即播放，也支持通过系统右键「打开方式」唤起。

### 组件离线导入

如果一键下载失败，打开 **「设置 → 内核与画质 → 手动导入」**，在「离线资源与手动导入」里打开对应的下载链接，再用组件卡片上的按钮导入文件。

| 组件 | 安装位置 |
| --- | --- |
| FFmpeg | 使用「导入 FFmpeg」。用于 AVPlayer 的 MKV 转封装、图形字幕解码和进度条缩略图。 |
| 字幕兜底字体 | 使用「导入字体」，用于播放缺少相应字体的字幕。 |
| libmpv、Anime4K | 使用「导入内核」或「导入着色器」。在 AVPlayer 模式下可切到「全部组件」查看。 |
| libass | 在 AVPlayer 的「引擎与辅助组件」使用一键补全。该组件负责 ASS / SSA 样式与特效。 |

## 3. 添加第一个播放源

完成内核初始化后，点击左侧导航栏的 **「播放源」** → **「添加播放源」**，接入你的 Emby、Jellyfin、Plex、WebDAV、网盘或本地媒体目录。详细步骤请参阅 [媒体源接入](/docs/media-sources)。
