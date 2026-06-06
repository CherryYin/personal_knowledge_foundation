<p align="center">
  <img src="assets/seagull.png" alt="Seagull Logo" width="180" />
</p>

<h1 align="center">Seagull — Personal Knowledge Graph</h1>

<p align="center">
  面向个人研究与知识沉淀的知识图谱系统，把 Markdown、PDF、网页、RSS、GitHub 仓库、arXiv 论文等原始资料转成可搜索、可追溯、可对话的知识网络。
</p>

<p align="center">
  <a href="README.md">中文</a> | <a href="README.en.md">English</a>
</p>

## 项目简介

Seagull 是一个 **FastAPI + React** 驱动的个人知识挖掘系统，目标不是简单做“笔记管理”，而是建立一个长期可维护的 **Personal Knowledge Graph**：

- 原始资料可持续导入
- 知识处理链路可追踪
- 检索尽量确定性
- Agent 能在知识库之上完成复杂任务

它适合以下场景：

- 个人研究者整理长期主题资料
- 内容创作者沉淀选题、引用与观点
- AI 应用开发者构建可检索、可写入的个人知识底座
- 团队内部做私有知识助理的原型验证

## 核心能力

- **多源导入**：Markdown、PDF、Office 文档、网页、RSS、GitHub 仓库、arXiv 论文
- **知识分层**：从 Source → Note → Memory / Wiki / Review Suggestion 逐步沉淀
- **混合检索**：SQL 过滤、全文风格搜索、向量语义搜索、混合召回
- **Agent 工作流**：基于 Strands Action Agent 调用项目工具进行搜索、阅读、写入与组织
- **持久化会话**：聊天记录、Agent 配置、技能、运行事件都可保留
- **知识维护机制**：Review Suggestions、Wiki Refresh、Discovery、Memory Graph
- **文件与对象存储**：支持本地内容与 MinIO / S3 兼容对象存储
- **可扩展技能**：支持 Skills 与 Agent Profile，适配不同任务模式

## 架构概览

```text
Raw Sources
  ├─ Markdown / PDF / Web / RSS / GitHub / arXiv
  ↓
Ingestion & Extraction
  ├─ 文本抽取
  ├─ 分块 / 嵌入
  └─ 元数据整理
  ↓
Knowledge Layers
  ├─ Sources
  ├─ Notes
  ├─ Memory Nodes / Edges
  ├─ Wiki Pages
  └─ Reviews / Discovery
  ↓
Retrieval Layer
  ├─ SQL filters
  ├─ Vector search
  ├─ Hybrid retrieval
  ↓
Action Agent
  ├─ Search / Read / Write tools
  ├─ Workflow templates
  └─ User profiles & skills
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
| 任务系统 | Background jobs + system job observability |

## 主要目录

```text
src/pkg/
├── api/                    # FastAPI 路由
├── services/               # 业务逻辑、检索、导入、Agent 工具、后台任务
├── models/                 # SQLAlchemy 模型
├── schemas/                # Pydantic 模型
web/
├── src/pages/              # React 页面
├── src/components/         # 通用组件
└── src/lib/                # 前端 API 与工具函数
alembic/versions/           # 数据库迁移
skills/                     # 可复用技能
scripts/                    # 运维 / 导入辅助脚本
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
| `QWEN_API_KEY` / `AZURE_OPENAI_API_KEY` | LLM 调用凭据 |
| `EMBEDDING_API_KEY` | Embedding 调用凭据 |
| `MINIO_ENDPOINT` | 对象存储地址 |
| `TAVILY_API_KEY` | Web 搜索能力 |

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

## 典型工作流

### 1. 导入资料

- 新建 source
- 上传文件或填写 URL
- 系统抽取正文、元数据、嵌入与切块

### 2. 检索知识

- 按标签、时间、来源、类别过滤
- 使用向量检索查找相似内容
- 用混合检索提高召回质量

### 3. 让 Agent 工作

Agent 可以：

- 搜索知识库
- 阅读 source / note / memory
- 发起工作流提示
- 生成总结、研究草稿、Wiki 更新建议
- 调用 Web 搜索补充外部信息

### 4. 沉淀长期知识

- 把 source 转成 note
- 把 note 连接到 memory graph
- 把成熟主题编译成 wiki page
- 通过 review suggestions 做人工确认

## 中英文切换

当前 README 采用 **双文件切换**：

- 中文：`README.md`
- 英文：`README.en.md`
- 页首通过互链进行切换

这种方式优点：

- GitHub 展示稳定
- 不依赖脚本或站点生成器
- 维护成本低
- 分享仓库时最直观

如果后续你希望做站点化文档，我建议升级为：

- `docs/zh/*`
- `docs/en/*`
- 使用 Docusaurus / VitePress / MkDocs Material 做完整 i18n

## 开发建议

- 新增持久化字段时同步补 Alembic migration
- API 返回结构变动时同步更新 `src/pkg/schemas/` 与 `web/src/lib/api/`
- 调整 Agent 工具、技能、工作流时同步更新 `AGENTS.md`
- 优先做窄范围测试，再做全量验证

## License

Private project.
