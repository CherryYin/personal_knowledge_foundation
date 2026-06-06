# 数据迁移指南：PostgreSQL + MinIO

本文档说明如何把当前项目的 PostgreSQL 数据库和 MinIO 对象存储，从旧服务器迁移到新服务器。

适用场景：

- 迁移到新服务器部署同一个项目。
- 保留已有用户、笔记、来源、向量、文件、图片、Skill 等全部数据。
- 旧服务器和新服务器都使用 PostgreSQL + MinIO/S3 兼容对象存储。

## 1. 迁移前检查

项目数据分成两部分：

| 数据 | 存储位置 | 说明 |
| --- | --- | --- |
| 结构化数据 | PostgreSQL | 用户、笔记、来源、知识图谱、向量索引、Skill 元数据等 |
| 文件对象 | MinIO | 上传文件、PDF、图片、生成的 Skill Markdown 等 |

当前项目默认配置通常在 `.env` 中：

```env
DATABASE_URL=postgresql+asyncpg://kg_user:replace-me-postgres-password@localhost:5433/knowledge_graph
DATABASE_URL_SYNC=postgresql+psycopg://kg_user:replace-me-postgres-password@localhost:5433/knowledge_graph
MINIO_ENDPOINT=http://127.0.0.1:9000
MINIO_ACCESS_KEY=replace-me-minio-access-key
MINIO_SECRET_KEY=replace-me-minio-secret-key
MINIO_BUCKET=knowledge-graph
```

迁移前建议记录以下信息：

```bash
cat .env | grep -E 'DATABASE_URL|MINIO_'
```

需要特别确认：

- PostgreSQL 主机、端口、数据库名、用户名、密码。
- MinIO endpoint、access key、secret key、bucket 名。
- 新服务器 PostgreSQL 是否已安装 `pgvector` 扩展。
- 新服务器 MinIO bucket 名是否保持一致。

> 建议 bucket 名保持 `knowledge-graph` 不变，因为数据库里保存了对象路径，改名后可能导致文件预览/下载找不到对象。

## 2. 停止旧服务写入

为了保证 PostgreSQL 和 MinIO 数据一致，迁移时建议暂停旧服务器上的后端服务、定时 RSS 抓取、用户上传等写入操作。

如果使用 systemd：

```bash
sudo systemctl stop your-service-name
```

如果使用 Docker Compose：

```bash
docker compose stop app
```

如果当前没有 app service，只是手动启动的后端进程，请先停止对应进程。

## 3. 在旧服务器导出 PostgreSQL

创建备份目录：

```bash
mkdir -p backup
```

如果 PostgreSQL 暴露在本机端口，例如当前项目常见配置 `127.0.0.1:5433`：

```bash
PGPASSWORD='replace-me-postgres-password' pg_dump \
  -h 127.0.0.1 \
  -p 5433 \
  -U kg_user \
  -d knowledge_graph \
  -Fc \
  -f backup/knowledge_graph.dump
```

参数说明：

- `-Fc`：使用 PostgreSQL custom format，便于 `pg_restore` 恢复。
- `-h`：数据库地址。
- `-p`：数据库端口。
- `-U`：数据库用户。
- `-d`：数据库名。
- `-f`：导出文件路径。

如果 PostgreSQL 是 Docker Compose 服务，也可以执行：

```bash
docker compose exec postgres pg_dump \
  -U kg_user \
  -d knowledge_graph \
  -Fc \
  > backup/knowledge_graph.dump
```

检查导出文件：

```bash
ls -lh backup/knowledge_graph.dump
```

## 4. 在旧服务器导出 MinIO

推荐使用 MinIO 官方客户端 `mc`。

### 4.1 安装 mc

如果旧服务器还没有 `mc`，可以安装：

```bash
curl -O https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/mc
```

验证：

```bash
mc --version
```

### 4.2 配置旧 MinIO alias

根据 `.env` 中的 MinIO 配置设置 alias：

```bash
mc alias set oldminio http://127.0.0.1:9000 replace-me-minio-access-key replace-me-minio-secret-key
```

如果你的 `.env` 里不是 `replace-me-minio-access-key/replace-me-minio-secret-key`，请替换为实际的：

```bash
mc alias set oldminio <MINIO_ENDPOINT> <MINIO_ACCESS_KEY> <MINIO_SECRET_KEY>
```

检查 bucket：

```bash
mc ls oldminio
mc ls oldminio/knowledge-graph
```

### 4.3 镜像导出 bucket

```bash
mkdir -p backup/minio
mc mirror oldminio/knowledge-graph backup/minio/knowledge-graph
```

检查文件：

```bash
du -sh backup/minio/knowledge-graph
find backup/minio/knowledge-graph -type f | head
```

## 5. 打包并传输备份

在旧服务器打包：

```bash
tar -czf knowledge_graph_backup.tar.gz backup
ls -lh knowledge_graph_backup.tar.gz
```

传输到新服务器：

```bash
scp knowledge_graph_backup.tar.gz user@NEW_SERVER:/tmp/
```

在新服务器解压：

```bash
cd /tmp
tar -xzf knowledge_graph_backup.tar.gz
```

解压后应包含：

```text
/tmp/backup/knowledge_graph.dump
/tmp/backup/minio/knowledge-graph/
```

## 6. 新服务器准备 PostgreSQL

### 6.1 安装 pgvector

如果使用 PostgreSQL 16，Ubuntu/Debian 常见安装方式：

```bash
sudo apt update
sudo apt install postgresql-16-pgvector
```

如果你的 PostgreSQL 版本不是 16，请安装对应版本的 pgvector 包。

### 6.2 创建数据库和用户

进入 PostgreSQL：

```bash
sudo -u postgres psql
```

执行：

```sql
CREATE USER kg_user WITH PASSWORD 'replace-me-postgres-password';
CREATE DATABASE knowledge_graph OWNER kg_user;
\c knowledge_graph
CREATE EXTENSION IF NOT EXISTS vector;
```

退出：

```sql
\q
```

如果用户或数据库已存在，可以使用：

```sql
ALTER USER kg_user WITH PASSWORD 'replace-me-postgres-password';
CREATE DATABASE knowledge_graph OWNER kg_user;
```

如果提示数据库已存在，确认是否需要覆盖旧数据。生产环境谨慎执行删除操作。

## 7. 新服务器恢复 PostgreSQL

如果新服务器 PostgreSQL 端口是 `5432`：

```bash
PGPASSWORD='replace-me-postgres-password' pg_restore \
  -h 127.0.0.1 \
  -p 5432 \
  -U kg_user \
  -d knowledge_graph \
  --clean \
  --if-exists \
  /tmp/backup/knowledge_graph.dump
```

如果新服务器使用项目 Docker Compose 暴露的 `5433`，把端口改为 `5433`：

```bash
PGPASSWORD='replace-me-postgres-password' pg_restore \
  -h 127.0.0.1 \
  -p 5433 \
  -U kg_user \
  -d knowledge_graph \
  --clean \
  --if-exists \
  /tmp/backup/knowledge_graph.dump
```

验证表是否恢复：

```bash
PGPASSWORD='replace-me-postgres-password' psql \
  -h 127.0.0.1 \
  -p 5432 \
  -U kg_user \
  -d knowledge_graph \
  -c '\dt'
```

检查关键表数量，例如：

```bash
PGPASSWORD='replace-me-postgres-password' psql \
  -h 127.0.0.1 \
  -p 5432 \
  -U kg_user \
  -d knowledge_graph \
  -c 'select count(*) from users;'
```

## 8. 新服务器恢复 MinIO

### 8.1 配置新 MinIO alias

```bash
mc alias set newminio http://127.0.0.1:9000 replace-me-minio-access-key replace-me-minio-secret-key
```

如果新服务器 MinIO 账号不同，请替换为实际值。

### 8.2 创建 bucket

```bash
mc mb --ignore-existing newminio/knowledge-graph
```

### 8.3 恢复对象文件

```bash
mc mirror /tmp/backup/minio/knowledge-graph newminio/knowledge-graph
```

验证：

```bash
mc ls newminio/knowledge-graph
mc du newminio/knowledge-graph
```

## 9. 更新新服务器 `.env`

新服务器项目目录下配置 `.env`。

如果 PostgreSQL 使用本机 `5432`：

```env
DATABASE_URL=postgresql+asyncpg://kg_user:replace-me-postgres-password@127.0.0.1:5432/knowledge_graph
DATABASE_URL_SYNC=postgresql+psycopg://kg_user:replace-me-postgres-password@127.0.0.1:5432/knowledge_graph

MINIO_ENDPOINT=http://127.0.0.1:9000
MINIO_ACCESS_KEY=replace-me-minio-access-key
MINIO_SECRET_KEY=replace-me-minio-secret-key
MINIO_BUCKET=knowledge-graph
MINIO_REGION=us-east-1
MINIO_PRESIGNED_EXPIRY_SECONDS=3600
```

如果 PostgreSQL 使用项目 Docker Compose 映射端口 `5433`：

```env
DATABASE_URL=postgresql+asyncpg://kg_user:replace-me-postgres-password@127.0.0.1:5433/knowledge_graph
DATABASE_URL_SYNC=postgresql+psycopg://kg_user:replace-me-postgres-password@127.0.0.1:5433/knowledge_graph
```

## 10. 运行迁移和启动服务

进入项目目录：

```bash
cd /path/to/personal_knowledge_graph
source .venv/bin/activate
```

确保数据库 schema 是最新：

```bash
alembic upgrade head
```

启动后端：

```bash
uvicorn pkg.api.app:app --host 0.0.0.0 --port 8000
```

启动前端开发服务：

```bash
npm --prefix web install
npm --prefix web run dev
```

生产环境可以先构建：

```bash
npm --prefix web run build
```

## 11. 迁移后验证清单

登录系统后检查：

- 用户是否存在。
- Admin 账号是否能登录。
- Notes 是否正常显示。
- Sources 是否正常显示。
- 上传过的 PDF/图片是否能下载或预览。
- Digest/Wiki/Writing 页面数据是否正常。
- Skills 页面是否能看到已有 skill。
- 新上传文件是否能写入 MinIO。
- 搜索/向量相关功能是否正常。

命令行检查：

```bash
# PostgreSQL 表
PGPASSWORD='replace-me-postgres-password' psql -h 127.0.0.1 -p 5432 -U kg_user -d knowledge_graph -c '\dt'

# pgvector 扩展
PGPASSWORD='replace-me-postgres-password' psql -h 127.0.0.1 -p 5432 -U kg_user -d knowledge_graph -c 'select extname from pg_extension;'

# MinIO bucket
mc ls newminio/knowledge-graph
```

## 12. 常见问题

### 12.1 `extension "vector" is not available`

说明 PostgreSQL 系统没有安装 pgvector。

解决：安装和 PostgreSQL 版本匹配的 pgvector 包，例如：

```bash
sudo apt install postgresql-16-pgvector
```

然后重新进入数据库执行：

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### 12.2 `connection refused`

说明数据库没有在目标 host/port 监听。

检查：

```bash
ss -lntp | grep 5432
ss -lntp | grep 5433
```

如果使用 Docker Compose：

```bash
docker compose ps
```

### 12.3 MinIO 文件恢复了但前端打不开

优先检查：

- `.env` 的 `MINIO_BUCKET` 是否和旧服务器一致。
- `.env` 的 `MINIO_ENDPOINT` 是否能被后端访问。
- `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` 是否正确。
- Bucket 中对象路径是否完整。

检查对象：

```bash
mc find newminio/knowledge-graph --maxdepth 3 | head
```

### 12.4 `pg_restore` 提示对象已存在

如果使用了：

```bash
--clean --if-exists
```

通常可以忽略已存在对象的清理提示。

如果恢复到一个已有数据的数据库，建议先确认是否允许覆盖。最稳妥方式是创建一个全新的空数据库再恢复。

### 12.5 新服务器 bucket 名想换掉

不建议换。

如果必须换，需要确认数据库中保存的对象路径是否包含 bucket 信息，并同步修改相关记录，否则历史文件可能无法访问。

## 13. 推荐迁移顺序

```text
1. 停止旧服务写入
2. 导出 PostgreSQL
3. 导出 MinIO bucket
4. 打包并传输备份
5. 新服务器安装 pgvector
6. 新服务器创建数据库和用户
7. 恢复 PostgreSQL
8. 恢复 MinIO bucket
9. 更新新服务器 .env
10. 执行 alembic upgrade head
11. 启动服务并验证
```

## 14. 快速命令汇总

旧服务器：

```bash
mkdir -p backup

PGPASSWORD='replace-me-postgres-password' pg_dump \
  -h 127.0.0.1 \
  -p 5433 \
  -U kg_user \
  -d knowledge_graph \
  -Fc \
  -f backup/knowledge_graph.dump

mc alias set oldminio http://127.0.0.1:9000 replace-me-minio-access-key replace-me-minio-secret-key
mkdir -p backup/minio
mc mirror oldminio/knowledge-graph backup/minio/knowledge-graph

tar -czf knowledge_graph_backup.tar.gz backup
scp knowledge_graph_backup.tar.gz user@NEW_SERVER:/tmp/
```

新服务器：

```bash
cd /tmp
tar -xzf knowledge_graph_backup.tar.gz

sudo -u postgres psql
```

PostgreSQL 中：

```sql
CREATE USER kg_user WITH PASSWORD 'replace-me-postgres-password';
CREATE DATABASE knowledge_graph OWNER kg_user;
\c knowledge_graph
CREATE EXTENSION IF NOT EXISTS vector;
\q
```

恢复：

```bash
PGPASSWORD='replace-me-postgres-password' pg_restore \
  -h 127.0.0.1 \
  -p 5432 \
  -U kg_user \
  -d knowledge_graph \
  --clean \
  --if-exists \
  /tmp/backup/knowledge_graph.dump

mc alias set newminio http://127.0.0.1:9000 replace-me-minio-access-key replace-me-minio-secret-key
mc mb --ignore-existing newminio/knowledge-graph
mc mirror /tmp/backup/minio/knowledge-graph newminio/knowledge-graph
```
