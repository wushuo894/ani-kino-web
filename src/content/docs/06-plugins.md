---
title: 插件生态与插件商店
description: 探索 AniKino 的 .akpkg 插件体系，覆盖媒体源、刮削源、字幕源与主题换肤。
group: 扩展与自动化
order: 6
---

AniKino 通过轻量化 `.akpkg` 插件包扩展核心能力，插件运行在隔离的 JS 沙箱（Goja）或纯 CSS 主题层中，支持热加载与一键升级，且升级时自动保留你的个人参数配置。

## 1. 安装插件的三种方式

1. **客户端内安装**：打开 **「设置 → 插件与商店 → 官方插件商店」**，一键安装或更新。
2. **网页商店一键唤起**：访问 [AniKino 插件商店网页](https://ani-kino-plugins-sources.wushuo.top/)，点击任意插件卡片上的 **「一键安装」**，将自动唤起本机 AniKino 客户端弹出确认框完成安装。
3. **导入或双击本地 `.akpkg` 包**：在 **「设置 → 插件与商店」** 点击 **「导入本地插件」**，或直接**双击 / 拖入**本地 `.akpkg` 文件至 AniKino 窗口，确认后即可完成安装（从 [插件发布页](https://github.com/wushuo894/ani-kino-plugins/releases) 获取）。每个包的 `plugin.json` 中，`version` 是插件版本，`minVersion` 是最低 AniKino 版本。

## 2. 官方插件一览（16 款）

| 分类 | 官方插件 | 说明 |
| --- | --- | --- |
| **媒体源 (4)** | 飞牛影视 (fnOS)、极空间 (极影视)、夸克网盘直连、IPTV 直播源 | 接入 NAS、网盘直连与 M3U 电视直播 |
| **刮削源 (6)** | Bangumi 番组计划、AniList、TheTVDB (v4)、TVmaze、MyAnimeList、Fanart.tv | 媒体库独立选源与多源字段混合补全 |
| **字幕源 (4)** | Assrt 伪射手、OpenSubtitles、Jimaku.cc、SubDL | 播放器内一键搜字幕与挂载 |
| **主题换肤 (2)** | 黑金影院主题、樱吹雪主题 | 纯 CSS 热注入，完整适配深浅色模式 |

## 3. 配置插件参数

启用播放源插件后，到 **「播放源管理 → 添加播放源」** 选对应类型，填写连接信息并测试连接。字幕和刮削插件的凭据在 **「设置 → 插件与商店 → 插件参数配置」** 中填写。可以在 **「刮削与媒体」** 启用刮削源，也可在播放源编辑页设置刮削优先级。

| 类型 | 插件 | 配置要点 |
| --- | --- | --- |
| 播放源 | 飞牛影视 | 服务地址、用户名和密码。优先使用兼容接口，登录路由不存在时回退旧版原生接口。原生路径前缀默认为 `v`。 |
| 播放源 | 极空间 | 在极影视设置中查找媒体库服务地址，使用该服务的账号和密码。 |
| 播放源 | 夸克网盘 | 填写网盘 Cookie，根目录 FID 默认 `0`。Cookie 过期后需更新。 |
| 播放源 | IPTV | 填写 M3U、M3U8 或 TXT 订阅地址。线路明确要求时填写 Referer。 |
| 刮削 | AniList、MyAnimeList（Jikan）、TVmaze | 无需 API Key。AniList 和 MyAnimeList 可选择主标题语言。 |
| 刮削 | Bangumi | Access Token 可选，可设主标题优先使用原名。 |
| 刮削 | Fanart.tv | 需要项目 API Key。可按 TMDB 或 TVDB ID 匹配，配置 TMDB 凭据后也可按片名搜索。 |
| 刮削 | TheTVDB | 需要 v4 API Key。按账号要求填写 PIN，可选择翻译语言。 |
| 字幕 | Assrt、Jimaku | 分别需要个人 Token、账号 API Key。Jimaku 主要提供日语原文字幕。 |
| 字幕 | OpenSubtitles、SubDL | 均需要 API Key。OpenSubtitles 默认语言为 `zh-cn,zh-tw,en,ja`，SubDL 默认为 `ZH,EN`。 |
| 主题 | 黑金影院、樱吹雪 | 启用后随应用浅色或深色外观生效。 |

## 4. 源码与开发

各插件的配置详情、入口脚本和打包命令见 [官方插件仓库](https://github.com/wushuo894/ani-kino-plugins)。开发自己的插件可以从 [插件开发指南](/docs/plugin-dev) 开始。
