---
title: 插件开发指南
description: 从零开发 AniKino .akpkg 插件，覆盖 plugin.json 清单、4 类插件接口、宿主 API 与商店上架流程。
group: 扩展与自动化
order: 7.5
---

AniKino 插件采用标准 ZIP 容器封装并命名为 `.akpkg`，内置隔离的 **Goja JavaScript 沙箱**（媒体源 / 刮削源 / 字幕源）或 **纯 CSS 主题层**，无需编译二进制即可跨 macOS / Windows / Linux 全平台运行。

## 1. 插件目录结构

```text
ani-kino-plugin-demo/
├── plugin.json   # 必填：插件元数据、类型、权限与配置表单声明
├── index.js      # source / scraper / subtitle 类型必填入口脚本
├── theme.css     # theme 类型必填样式文件
└── icon.svg      # 推荐：正方形矢量图标
```

## 2. `plugin.json` 清单规范

```json
{
  "id": "ani-kino-plugin-demo",
  "name": "示例刮削源",
  "version": "1.0.0",
  "minVersion": "0.1.0",
  "author": "your-name",
  "description": "一句话说明插件用途",
  "homepage": "https://github.com/your-name/your-plugin",
  "type": "scraper",
  "entry": "index.js",
  "icon": "icon.svg",
  "permissions": ["http"],
  "tags": ["刮削"],
  "params": {
    "fields": [
      {
        "key": "apiKey",
        "label": "API Key",
        "type": "password",
        "required": false,
        "placeholder": "可选，填写后提升配额"
      }
    ]
  }
}
```

- `type` 支持 4 种类型：`source`（媒体源）、`scraper`（刮削源）、`subtitle`（字幕源）、`theme`（主题）。
- `params.fields` 支持 `text`、`password`、`url`、`switch` 字段类型，客户端会自动生成统一风格的配置弹窗并将值以 `0600` 权限保存在本机，通过 `req.config` 注入插件。

## 3. 宿主提供的内置 API（`anikino.*`）

| API | 用途说明 |
| --- | --- |
| `anikino.http.request(opts)` | 受控 HTTP 请求（自动遵循全局/源代理策略，并强制锁定宿主 `User-Agent`） |
| `anikino.crypto.*` | `md5` / `sha256` / `hmac` / `base64` / `rsa` / `aes` / `uuid` |
| `anikino.kv.get(k)` / `set(k, v)` | 按插件隔离的本地轻量持久化缓存（适合存登录 Token） |
| `anikino.imageProxyUrl(sourceId, url)` | 将需鉴权或防盗链的远端图片转为本机代理缓存地址 |
| `anikino.log.info / warn / error` | 写入客户端本地日志文件，便于调试排错 |

## 4. 四类插件核心导出函数

### 刮削源插件（`type: "scraper"`）
- `search(req)`：按 `{ query, year, mediaType, language, config }` 返回候选作品数组 `[{ externalId, title, originalTitle, year, mediaType, rating, posterUrl, overview }]`。
- `getDetail(req)`：按 `{ externalId, mediaType, language, config }` 返回完整作品元数据与 `episodes` 分集列表，图片下载与 NFO 写入由宿主统一完成。

### 字幕源插件（`type: "subtitle"`）
- `search(req)`：按 `{ query, tmdbId, season, episode, language, config }` 返回字幕候选列表 `[{ id, title, language, format, downloads, score }]`。
- `resolveDownload(req)`：按 `{ id, config }` 返回真实下载地址 `{ url, headers, filename }`，下载与 ZIP 自动解压挑选由宿主统一完成。

### 媒体源插件（`type: "source"`）
实现 `testConnection`、`listShelves`、`listShelfItems`、`searchItems`、`getPlayDetail`、`resolveStream` 等钩子（可参考官方 [飞牛影视 / 夸克网盘 / IPTV 插件源码](https://github.com/wushuo894/ani-kino-plugins)）。

### 主题插件（`type: "theme"`）
无需 JS，仅需 `plugin.json`（`"entry": "theme.css"`）与 `theme.css`，通过覆盖 `:root` 与 `[data-theme="light"]` CSS 变量实现深浅色双适配换肤。

## 5. 打包测试与上架官方商店

1. 将插件目录内文件打包为 ZIP 并改名为 `<plugin-id>.akpkg`（确保 `plugin.json` 位于压缩包根目录）。
2. 在 AniKino 中进入 **「设置 → 插件与商店 → 导入本地插件包」** 即可热加载测试，修改代码后可点击 **「重载」** 即时生效。
3. 发布 GitHub Release 上传 `.akpkg` 后，向 [ani-kino-plugins-sources](https://github.com/wushuo894/ani-kino-plugins-sources) 提交 PR 在 `plugins.json` 中登记条目，合并后将自动出现在客户端内置商店与 [网页版插件商店](https://ani-kino-plugins-sources.wushuo.top/)。
