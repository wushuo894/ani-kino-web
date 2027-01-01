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

- **macOS** 默认使用 **libmpv**，可在 **「设置 → 内核与画质 → 首选播放内核」** 切换为系统原生 **AVPlayer**，保存后下次起播生效。
- **Windows 和 Linux** 使用 **libmpv**。Windows 可在 **「内核与画质」** 一键下载或手动导入对应组件。Linux 可复用系统的 `libmpv.so.2`，例如在 Debian / Ubuntu 上安装 `libmpv2`。
- **首次起播前自动补齐运行组件**：无论从媒体库点播、双击本地文件、拖入窗口还是通过 `anikino://` 协议唤起，首次播放前均会按当前内核引导一键补齐全部必需组件（AVPlayer 补齐 **FFmpeg、libass 与兜底字体**；libmpv 补齐 **libmpv、FFmpeg、Anime4K 着色器与兜底字体**），无需手动安装 Homebrew 或其他命令行工具。下载时会校验远端 SHA-256 完整性，遇到 GitHub API 限流时自动降级继续下载。
- 下载组件较慢时，可在 **「设置 → 网络与缓冲」** 检查全局代理和直连设置。两种内核的画质选项见 [播放、画质与弹幕](/docs/playback-danmaku)。

> 提示：支持直接拖放视频文件、`.strm`、蓝光 `.iso` 原盘或 `.akpkg` 插件包到主窗口播放或安装；也可在 **「设置 → 常规 → 文件默认打开方式」** 按分组一键接管系统默认打开方式（默认勾选 `MP4 / MKV` 与 `.akpkg`，其他格式与蓝光 `.iso` 按需勾选；macOS 与 Linux 一键生效，Windows 直达系统默认应用设置页）。

### 组件离线导入

如果一键下载失败，打开 **「设置 → 内核与画质 → 手动导入」**，在「离线资源与手动导入」里打开对应的下载链接，再用组件卡片上的按钮导入文件。

| 组件 | 安装位置 |
| --- | --- |
| FFmpeg | 使用「导入 FFmpeg」。用于 AVPlayer 的 MKV 转封装、图形字幕解码和进度条缩略图。 |
| 字幕兜底字体 | 使用「导入字体」，用于播放缺少相应字体的字幕。 |
| libmpv、Anime4K | 使用「导入内核」或「导入着色器」。在 AVPlayer 模式下可切到「全部组件」查看。 |
| libass | 在 AVPlayer 的「引擎与辅助组件」使用一键补全。该组件负责 ASS / SSA 样式与特效。 |

## 3. 添加第一个播放源

完成内核初始化后，点击左侧导航栏的 **「播放源」** → **「添加播放源」**，接入你的 AniKino Server、Emby、Jellyfin、Plex、WebDAV、网盘或本地媒体目录。详细步骤请参阅 [媒体源接入](/docs/media-sources)。

想在 NAS 或 Linux 主机上管理家庭片库？查看 [AniKino Server 部署指南](/docs/server-setup)。已经部署的用户可以直接 [连接客户端](/docs/server-connect)。
