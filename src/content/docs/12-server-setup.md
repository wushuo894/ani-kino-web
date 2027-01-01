---
title: 部署与首次设置
description: 在 NAS 或 Linux 主机上部署 AniKino Server，选择数据库、创建管理员并添加第一个媒体库。
group: AniKino Server
order: 1.5
---

在 [服务端页面](/server/#install) 查看发行包。安装前先确认**运行服务端的主机**是什么架构。使用 `uname -m` 查看，`x86_64` 对应 AMD64，`aarch64` 或 `arm64` 对应 ARM64。

已经有可用的服务器地址？直接阅读 [连接客户端](/docs/server-connect)。

## Docker

适用于支持 Docker Compose 的 NAS 和 Linux 主机。镜像内含网页、FFmpeg 和 FFprobe。

1. 准备与主机架构一致的 **Docker 镜像**。若拿到的是 Docker 导出的离线镜像，先用 `docker load -i 文件名.tar` 导入。Linux 独立安装包不能用作 Docker 镜像。
2. 在项目目录的 `.env` 中把 `ANIKINO_IMAGE` 设为实际的镜像名和标签，可用 `docker image ls` 查看。在同一目录保存下面的 `compose.yml`。
3. 把 `/path/to/media` 改为宿主机上存放影片的目录。示例将端口发布到宿主机所有网卡。若仅本机访问，可改为 `127.0.0.1:8096:8096`。首次设置请在可信网络内完成。

```yaml
services:
  ani-kino-server:
    image: "${ANIKINO_IMAGE:?请在 .env 中设置实际镜像名和标签}"
    restart: on-failure
    ports:
      - "8096:8096"
    volumes:
      - ./data:/data
      - /path/to/media:/media:ro
    environment:
      TZ: Asia/Shanghai
```

在 Compose 文件所在目录启动服务。

```sh
docker compose up -d
docker compose logs --tail=50 ani-kino-server
```

`/data` 用于持久化配置、SQLite 数据和缓存。添加媒体库时选择容器内的 `/media`。只读挂载适合扫描和播放，若要向媒体目录写入 NFO 或字幕，需要单独配置可写权限。

## Linux

1. 解压匹配架构的 `ani-kino-server-linux-*.tar.gz`。按发行页提供的 SHA256 校验文件核对安装包。
2. 在主机上安装 FFmpeg 和 FFprobe。进入解压后的程序目录，以可以写入数据目录、读取影片的普通用户运行。
3. 首次安装时复制随包配置。程序与示例配置均默认监听所有网卡（`":8096"`）。如需限制访问范围，可把 `listen` 改为指定的局域网 IP 和端口，或用 `127.0.0.1:8096` 仅供本机访问。

```sh
cp -n config.example.json config.json
./ani-kino-server -config config.json
```

保留自己的 `config.json` 和数据目录。若在网页中保存过网络设置，重启时会优先使用数据目录中的 `network-settings.json`。

## 完成首次引导

- **打开管理页**。本机访问 `http://127.0.0.1:8096/web/`。在其他设备上使用配置好的服务器地址，例如 `http://192.168.1.20:8096/web/`。
- **选择数据库**。家庭自用可选内置 SQLite。已有 PostgreSQL 实例时，输入数据库连接信息并测试连接，按引导重启。切换数据库不会复制原来的用户和媒体资料。
- **创建管理员**。在可信的局域网内完成初始化，为每位家人单独创建普通账号，勾选其允许访问的媒体库。
- **添加媒体库**。选择电影、电视剧或混合内容，添加本地目录或 WebDAV、SMB、NFS、OpenList。按库选择刮削源和顺序，再启动扫描。已有 NFO 和图片也可以直接读取。

## 更新与备份

更新前保留当前版本和配置，给数据库做一致性备份，同时保存数据目录里的字幕、自定义图片和证书等文件。SQLite 可停服后完整备份数据目录及自定义数据库路径，PostgreSQL 需另做数据库备份。还原时使用配套的程序版本和数据副本。

测试版之间的设置和索引可能变化。更新前阅读对应发行说明，避免直接用新版本覆盖唯一的旧库。

下一步可在 [连接客户端](/docs/server-connect) 中设置桌面端、浏览器或其他播放器。
