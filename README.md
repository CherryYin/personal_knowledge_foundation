<p align="center">
  <img src="assets/seagull.png" alt="Seagull Logo" width="180" />
</p>

<h1 align="center">Seagull — Your Knowledge Workspace</h1>

<p align="center">
  一个面向个人研究与知识沉淀的知识图谱系统，把 Markdown、PDF、网页、RSS、GitHub 仓库、arXiv 论文等资料转成可检索、可组织、可对话的个人知识网络。
</p>

<p align="center">
  <a href="README.md">中文</a> | <a href="README.en.md">English</a>
</p>

## 项目定位

Seagull 是一个 **FastAPI + React** 驱动的个人知识管理与研究辅助系统。它不是单纯的“笔记应用”，而是试图把外部资料、个人笔记、记忆节点、Wiki 页面和 Agent 工作流连接起来，形成一个长期可维护的个人知识图谱。

当前仓库已经实现的重点是：

- 多种资料导入与存储
- 笔记、资料、Memory、Wiki、Review 的基础工作流
- 基于 SQL / 向量 / 混合方式的检索
- 支持工具调用的 Action Agent
- 用户、权限、会话、Agent Profile、Skills 等基础能力

## 当前已实现功能

### 资料与内容管理

- **Sources**：创建、编辑、删除、上传原始资料
- **Notes**：创建、编辑、上传、导出、删除个人笔记
- **Memory Tree**：维护记忆节点与关联上下文
- **Wiki**：查看 Wiki 页面、刷新建议与规则
- **Review**：处理 digest 和 review suggestions
- **Calendar Reminders API**：后端已支持提醒事项 CRUD，首页已消费提醒数据

### 外部导入与连接器

- 直接导入网页 URL，并抽取正文内容
- Web 目录文章发现与子文章导入
- RSS 自动发现、抓取和汇总
- GitHub 仓库搜索与导入
- arXiv 论文搜索与导入

### 检索与 Agent

- SQL 条件过滤
- 向量语义检索
- 混合检索
- Action Agent 流式对话
- Agent Profiles
- Skills 管理
- Agent run 事件与状态记录

### 用户与系统能力

- 用户注册、登录、管理员审批
- 用户记忆与用户设置
- 后台任务循环：RSS 抓取、RSS 汇总、用户画像、定时总结、连接器趋势收集
- MinIO / S3 兼容对象存储

## 当前前端页面

当前前端已经提供这些主要页面入口：

- `Home`
- `Handbook`
- `Search`
- `Sources`
- `Notes`
- `Memory`
- `Wiki`
- `Review`
- `Agent Chat`
- `Settings`
- `Admin Users`
- `User Profile`
- `Agent Profiles`

说明：

- 后端已有部分能力接口，但前端入口还在逐步补齐
- 例如 `calendar reminders` 当前已经被首页调用，但还没有完整独立的 Calendar 页面
- 仓库里存在部分开发中页面/能力，README 这里仅描述已经接近可用或已接入主流程的部分

## 系统结构

```text
Raw Sources
  ├─ Markdown / PDF / Web / RSS / GitHub / arXiv
  ↓
Ingestion & Extraction
  ├─ 文本抽取
  ├─ 分块与嵌入
  └─ 元数据整理
  ↓
Knowledge Objects
  ├─ Sources
  ├─ Notes
  ├─ Memory Nodes / Edges
  ├─ Wiki Pages
  ├─ Review Suggestions
  └─ Chat Sessions / Agent Runs
  ↓
Retrieval & Agent
  ├─ SQL retrieval
  ├─ Vector retrieval
  ├─ Hybrid retrieval
  └─ Action Agent + Skills + Profiles
```

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | FastAPI, SQLAlchemy Async, Alembic |
| 前端 | React 19, TypeScript, Vite, Tailwind CSS 4 |
| 数据库 | PostgreSQL 16, pgvector |
| 对象存储 | MinIO / S3-compatible |
| Agent | Strands Agents |
| 文档抽取 | Docling, OCR |
| 检索 | SQL + 向量 + 混合检索 |
| 异步任务 | 后台循环任务 + system jobs |

## 主要目录

```text
src/pkg/
├── api/                    # FastAPI 路由
├── services/               # 检索、导入、工具、后台任务、连接器
├── models/                 # SQLAlchemy 模型
├── schemas/                # Pydantic 模型
web/
├── src/pages/              # 前端页面
├── src/components/         # 复用组件
└── src/lib/                # API 客户端与工具函数
alembic/versions/           # 数据库迁移
skills/                     # 可复用 skills
tests/                      # 测试
```

## 快速开始

### 1. 启动基础设施

```bash
docker compose up -d
```

默认会启动：

- PostgreSQL：`localhost:5433`
- MinIO API：`http://127.0.0.1:9000`
- MinIO Console：`http://127.0.0.1:9001`

### 2. 安装后端依赖

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

### 3. 配置环境变量

```bash
cp .env.example .env
```

重点配置项：

| 变量 | 说明 |
|---|---|
| `DATABASE_URL` | PostgreSQL 连接串 |
| `JWT_SECRET_KEY` | JWT 密钥，至少 32 字符 |
| `ADMIN_INIT_PASSWORD` | 管理员初始化密码 |
| `LLM_PROVIDER` | 模型提供商 |
| `QWEN_API_KEY` / `AZURE_OPENAI_API_KEY` | LLM 凭据 |
| `EMBEDDING_API_KEY` | Embedding 凭据 |
| `MINIO_ENDPOINT` | 对象存储地址 |
| `TAVILY_API_KEY` | Web 搜索凭据 |

### 4. 初始化数据库

```bash
alembic upgrade head
```

### 5. 启动后端

```bash
pkg serve
```

默认地址：

- API：`http://localhost:8000`
- Swagger：`http://localhost:8000/docs`

### 6. 启动前端

```bash
cd web
npm install
npm run dev
```

默认地址：

- Frontend：`http://localhost:5173`

## 常用开发命令

### 后端

```bash
.venv/bin/python -m pytest
.venv/bin/python -m pytest tests/test_connectors.py
python -m py_compile src/pkg/api/app.py
pkg serve
```

### 前端

```bash
cd web
npm run dev
npm run build
```

## 典型使用流程

### 1. 导入资料

- 在 `Sources` 中上传文件或填写 URL
- 让系统抽取正文、元数据、嵌入与切块
- 通过连接器补充 GitHub / arXiv / RSS 外部资料

### 2. 沉淀知识

- 从 Source 提炼出自己的 Note
- 把高频主题整理进 Memory
- 把更稳定的知识整理到 Wiki

### 3. 检索与问答

- 用 Search 搜索资料、笔记、主题
- 在 Agent Chat 中让 Agent 进行总结、对比、整理和草拟
- 对重要输出做人审，再沉淀回知识库

### 4. 维护系统

- 定期查看 Review 队列
- 关注 Wiki refresh 建议
- 管理员审批用户和系统配置

## API 概览

当前主要后端路由包括：

- `/auth`
- `/sources`
- `/notes`
- `/search`
- `/action`
- `/chat-sessions`
- `/agent-profiles`
- `/agent-runs`
- `/skills`
- `/knowledge`
- `/categories`
- `/memory`
- `/wiki`
- `/review`
- `/connectors`
- `/calendar/reminders`

## 文档语言切换

README 采用双文件切换：

- 中文：`README.md`
- 英文：`README.en.md`

页首提供互链，适合 GitHub 直接浏览。

## 当前状态说明

这个仓库目前是一个**持续演进中的产品型代码库**。已有不少能力已经落地，但前后端还存在一部分：

- 页面入口尚未完全覆盖所有后端能力
- 某些功能仍在补齐交互或整理阶段
- 个别页面存在开发中的 TypeScript 问题

因此 README 更强调“当前已实现并已接入主流程的能力”，避免写成超前路线图。

## License

Private project.
