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
| **Linux** | `linux/amd64` / `linux/arm64` | Linux 发行压缩包（`.tar.gz` / 桌面二进制） | 主流 X11 / Wayland 桌面环境 |

### macOS 首次打开提示「已损坏」或「无法验证开发者」

由于个人开源项目未使用付费 Apple Developer 证书公证，首次从浏览器下载打开时可能触发系统安全隔离。在终端执行以下命令移除隔离属性后即可正常启动：

```bash
xattr -dr com.apple.quarantine /Applications/AniKino.app
```

## 2. 初始化播放内核（libmpv）

AniKino 内置纯 Go 零 CGO 的 **libmpv** 播放内核，并支持 Anime4K 实时超分着色器：

1. 首次进入 **「设置 → 播放内核」**，点击 **「一键下载播放组件」**，自动拉取适配当前系统的 `libmpv`、Anime4K 着色器与默认字体。
2. 如遇 GitHub 下载较慢，可先在 **「设置 → 网络与缓冲」** 中配置全局代理或下载加速代理后再试。
3. 你也可以随时点击 **「手动指定 libmpv 路径」** 或 **「导入着色器」** 复用系统已有的 `libmpv`。

> 提示：AniKino 支持直接拖放视频文件、`.strm` 或蓝光 `.iso` 原盘到主窗口立即播放，也支持通过系统右键「打开方式」唤起。

## 3. 添加第一个播放源

完成内核初始化后，点击左侧导航栏的 **「播放源」** → **「添加播放源」**，接入你的 Emby、Jellyfin、Plex、WebDAV、网盘或本地媒体目录。详细步骤请参阅 [媒体源接入](/docs/media-sources)。
