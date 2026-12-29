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
- `params.fields` 支持 `text`、`password`、`url`、`switch`、`select` 字段类型，客户端按字段生成配置表单。刮削及字幕插件从 `req.config` 读取参数，播放源插件从各自的 `src` 读取连接配置。

## 3. 宿主提供的内置 API（`anikino.*`）

| API | 用途说明 |
| --- | --- |
| `anikino.http.request(opts)` | 使用宿主代理设置，接收 `method`、`url`、`headers`、`body`、`timeoutMs` 等字段。声明 `permissions: ["http"]` 后可用。 |
| `anikino.http.failStatus(code, message)` | 报告上游 HTTP 状态及错误信息，交由宿主处理。 |
| `anikino.crypto.*` | 提供 `md5`、`sha256`、`hmacSha256`、`base64Encode`、`base64Decode`、`rsaEncryptPKCS1`、`aesCbcEncrypt`、`aesCbcDecrypt` 和 `uuid`。 |
| `anikino.kv.get(k)` / `set(k, v)` / `delete(k)` | 按插件隔离的本地轻量持久化缓存（适合存登录 Token）。 |
| `anikino.imageProxyUrl(sourceId, url)` | 将需鉴权或防盗链的远端图片转为本机代理缓存地址。 |
| `anikino.log.info / warn / error` | 写入客户端本地日志文件，便于调试排错。 |

## 4. 四类插件核心导出函数

### 刮削源插件（`type: "scraper"`）
- `search(req)`：按 `{ query, year, mediaType, language, config }` 返回候选作品数组 `[{ externalId, title, originalTitle, year, mediaType, rating, posterUrl, overview }]`。
- `getDetail(req)`：按 `{ externalId, mediaType, language, config, episodes }` 返回作品元数据及可用的分集详情，入参中的 `episodes` 是宿主提供的分集提示，图片下载与 NFO 写入由宿主统一完成。

### 字幕源插件（`type: "subtitle"`）
- `search(req)` 接收 `query`、`tmdbId`、`season`、`episode`、`mediaType`、`language` 和 `config`，返回字幕候选。已有直链时可在候选中返回 `downloadUrl` 和可选 `headers`。
- `resolveDownload(req)` 用于候选只有 ID 的情况，返回 `{ url, headers? }`。下载及 ZIP 内字幕匹配由宿主处理。

### 媒体源插件（`type: "source"`）
通过 `module.exports` 提供 `testConnection(src)` 和 `getPlayDetail(src, itemID)`。按插件实际实现声明 `capabilities`。

| 能力 | 导出方法 |
| --- | --- |
| `shelf`、`shelfPaging` | `listHomeShelves`、`listShelfItemsPage` |
| `shelfKeyword`、`shelfFilters` | `queryShelfPage(src, shelfID, ascending, start, filter, session)` |
| `shelfFolders`、`shelfCollections` | `browseShelfFolder`、`listShelfCollections` 和 `listScopedCollectionPage` |
| `search`、`boundedSearch` | `searchItems(src, keyword, limit)`，声明 `boundedSearch` 时遵守候选上限 |
| `workSummary`、`similarItems`、`workCollection` | `getWorkSummary`、`listSimilarItems`、`listWorkCollection` |
| `resolve`、`imageHeaders` | `resolveStream`、`getImageHeaders` |

作品页返回 `{ items, start, total, nextStart }`，到达末页时将 `nextStart` 设为 `0`。本页经客户端过滤后可能为空，只要原始数据仍有后续页，就应返回有效的下一页偏移。官方 IPTV 的 `playlistIndex` 由宿主实现，入口脚本保留空导出。其他播放源插件可参考 [官方插件源码](https://github.com/wushuo894/ani-kino-plugins)。

### 主题插件（`type: "theme"`）

通过 `plugin.json` 的 `"style": "theme.css"` 指定样式文件。在 `:root[data-plugin-theme="插件 ID"]` 下声明主题变量，通过 `[data-appearance="dark"]` 为同一主题补充深色样式。

## 5. 打包测试与上架官方商店

1. 将插件文件打包成 `.akpkg`，确保 `plugin.json` 位于 ZIP 根目录。官方仓库可运行 `pnpm build`，生成物位于 `dist/`。
2. 在 AniKino 中进入 **「设置 → 插件与商店 → 导入本地插件」** 导入测试。修改代码后重新打包导入。
3. 发布 GitHub Release 上传 `.akpkg` 后，向 [ani-kino-plugins-sources](https://github.com/wushuo894/ani-kino-plugins-sources) 提交 PR 在 `plugins.json` 中登记条目，合并后将自动出现在客户端内置商店与 [网页版插件商店](https://ani-kino-plugins-sources.wushuo.top/)。
