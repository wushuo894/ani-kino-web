---
title: anikino:// 协议与自动化
description: 使用自定义 URL Scheme 实现作品与时间点分享、直链播放、一键装插件以及 Raycast / 快捷指令遥控。
group: 扩展与自动化
order: 7
badge: 新功能
---

AniKino 在系统层注册了 `anikino://` 自定义协议，方便从浏览器、Telegram、ANI-RSS、Raycast、Alfred 或 Apple 快捷指令直接联动客户端。

## 1. 作品直达与时间点分享

在作品详情页的「更多」菜单或播放器顶部栏选择「分享」，可复制作品链接。播放时可勾选「附带当前时间点」，让接收方打开对应分集并跳到指定秒数。

- **按 Bangumi ID 直接打开作品详情页**：
```text
anikino://open?bangumiId=400602
```

- **按 TMDB ID 定位剧集第 1 季第 7 集**：
```text
anikino://open?tmdbId=209867&type=series&season=1&episode=7
```

- **时间点分享（从第 532 秒起播）**：
```text
anikino://open?tmdbId=209867&type=series&season=1&episode=7&pos=532
```

> 跨设备打开时，AniKino 会在当前可见的播放源中查找作品。能否按外部 ID 匹配取决于来源提供的数据，找不到匹配时无法直接播放。

## 2. 直链播放

可从网页脚本、ANI-RSS 或第三方工具唤起 AniKino 播放视频直链或本地文件。播放沿用客户端的首选内核，格式与画质选项取决于该内核。

```text
anikino://play?url=https%3A%2F%2Fexample.com%2Fvideo.mkv&title=%E8%8A%99%E8%8E%89%E8%8E%B2&sub=https%3A%2F%2Fexample.com%2Fsub.ass&pos=92.5&preset=anime4k
```

| 参数 | 说明 |
| --- | --- |
| `url` | 必填，视频直链或本地文件路径（需 URL 编码） |
| `title` | 可选，播放器显示的标题 |
| `sub` | 可选，外挂字幕地址（需 URL 编码） |
| `pos` | 可选，起始播放秒数 |
| `preset` | 可选，画质预设 ID，例如 `original` 或 `anime4k`。Anime4K 由 libmpv 提供。 |

## 3. 搜索与页面直达

- **全库搜索**：`anikino://search?q=芙莉莲`
- **页面直达**：`anikino://go/<目标>`，支持 `home`、`library`、`favorites`、`history`、`sources`、`settings`、`plugins`、`downloads`。

<div class="docs-try-bar">
  <a class="docs-try-btn" href="anikino://go/plugins">体验：打开插件商店</a>
  <a class="docs-try-btn" href="anikino://go/downloads">体验：打开下载管理</a>
  <a class="docs-try-btn" href="anikino://go/sources">体验：管理播放源</a>
  <a class="docs-try-btn" href="anikino://plugin/install?id=ani-kino-plugin-bangumi">体验：安装 Bangumi 插件</a>
</div>

## 4. 一键安装插件与预填添加播放源（安全确认）

出于安全保护，以下写操作**不会静默执行**，唤起后会先弹出确认窗口或预填表单，由你确认后再应用：

- **从官方商店安装插件**：`anikino://plugin/install?id=ani-kino-plugin-bangumi`
- **从外部链接安装 `.akpkg`**：`anikino://plugin/install?url=https%3A%2F%2Fexample.com%2Fdemo.akpkg`
- **预填 AniKino Server**。使用 `anikino://source/add?type=emby&native=anikino&name=AniKino%20Server&url=https%3A%2F%2Fmedia.example.com` 打开原生入口。也可以 [在官网输入地址](/server/#connect)，账号密码在客户端中填写。
- **预填添加播放源**：`anikino://source/add?type=emby&name=HomeEmby&url=https%3A%2F%2Femby.example.com&username=demo`（协议层自动忽略任何密码 / Token / API Key 参数，需在弹窗中手动补全凭据）

## 5. 播放遥控（Raycast / 快捷指令）

| 链接 | 动作 |
| --- | --- |
| `anikino://control/toggle` | 切换播放 / 暂停 |
| `anikino://control/play` / `pause` | 恢复播放 / 暂停（幂等） |
| `anikino://control/next` / `prev` | 下一集 / 上一集 |
| `anikino://control/seek?pos=120` | 跳转到第 120 秒 |
| `anikino://control/seek?delta=-15` | 相对快退 15 秒 |
| `anikino://control/volume?value=80` | 设置音量为 80%（支持 `delta`） |
| `anikino://control/mute` / `stop` | 静音切换 / 停止播放 |
