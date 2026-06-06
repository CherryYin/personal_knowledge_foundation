# Foundation Repo Copy Checklist

Last updated: 2026-06-06

本文档是 `foundation-repo-transplant-plan.md` 的执行版清单。

目标不是再讨论原则，而是明确：

```text
创建本地 foundation repo 时，哪些文件必须复制，
哪些文件可选复制，哪些文件暂不复制。
```

默认目标：

- 新 repo 是完整可运行项目；
- 前后端都保留；
- active agent 保留；
- 但仅保留 foundation-oriented 的知识沉淀、治理、查询、消费能力；
- 暂不带入 asset/application 层与高实验性功能。

---

## 1. 复制粒度说明

清单分三类：

### 1.1 必须复制

没有这些内容，新 repo 很难形成完整可运行 foundation 项目。

### 1.2 建议复制

这些内容能显著提升 foundation repo 的完整性，但如果抽取时发现依赖太复杂，可以在第一版先裁掉。

### 1.3 暂不复制

这些内容不是 foundation 第一版最小闭环必需，或者更偏上层产品化、实验性、未来扩展。

---

## 2. 必须复制：工程基础

### 2.1 根目录工程文件

必须复制：

- [ ] `pyproject.toml`
- [ ] `poetry.lock`
- [ ] `package.json`
- [ ] `package-lock.json`
- [ ] `docker-compose.yml`
- [ ] `alembic.ini`
- [ ] `.gitignore`
- [ ] `.env.example`
- [ ] `README.md`
- [ ] `README.en.md`

建议复制后立即重写或收敛：

- [ ] `AGENTS.md`

### 2.2 后端基础目录

必须复制：

- [ ] `src/pkg/`
- [ ] `alembic/`
- [ ] `tests/`

### 2.3 前端基础目录

必须复制：

- [ ] `web/`

---

## 3. 必须复制：后端 API

### 3.1 核心 foundation API

必须复制：

- [ ] `src/pkg/api/app.py`
- [ ] `src/pkg/api/deps.py`
- [ ] `src/pkg/api/auth.py`
- [ ] `src/pkg/api/categories.py`
- [ ] `src/pkg/api/sources.py`
- [ ] `src/pkg/api/notes.py`
- [ ] `src/pkg/api/search.py`
- [ ] `src/pkg/api/memory.py`
- [ ] `src/pkg/api/wiki.py`
- [ ] `src/pkg/api/review.py`
- [ ] `src/pkg/api/knowledge.py`

### 3.2 active agent 相关 API

必须复制：

- [ ] `src/pkg/api/action.py`
- [ ] `src/pkg/api/chat_sessions.py`
- [ ] `src/pkg/api/agent_profiles.py`
- [ ] `src/pkg/api/agent_runs.py`

### 3.3 暂不复制的 API（第一版默认排除）

默认不复制：

- [ ] `src/pkg/api/paper_discovery.py`

建议先不复制，除非你明确要保留：

- [ ] `src/pkg/api/discovery.py`
- [ ] `src/pkg/api/connectors.py`
- [ ] `src/pkg/api/system_jobs.py`
- [ ] `src/pkg/api/calendar_reminders.py`
- [ ] `src/pkg/api/models.py`
- [ ] `src/pkg/api/skills.py`

---

## 4. 必须复制：后端 Models

### 4.1 foundation 核心 models

必须复制：

- [ ] `src/pkg/models/user.py`
- [ ] `src/pkg/models/category.py`
- [ ] `src/pkg/models/source.py`
- [ ] `src/pkg/models/note.py`
- [ ] `src/pkg/models/memory.py`
- [ ] `src/pkg/models/memory_edge.py`
- [ ] `src/pkg/models/wiki.py`
- [ ] `src/pkg/models/review.py`
- [ ] `src/pkg/models/chat_session.py`
- [ ] `src/pkg/models/agent_profile.py`
- [ ] `src/pkg/models/agent_run.py`

### 4.2 建议复制的 supporting models

建议复制：

- [ ] `src/pkg/models/skill.py`

按实际依赖决定是否复制：

- [ ] `src/pkg/models/system_job.py`
- [ ] `src/pkg/models/connector_cache.py`
- [ ] `src/pkg/models/connector_trend.py`
- [ ] `src/pkg/models/stats.py`

### 4.3 暂不复制的 models

默认不复制：

- [ ] `src/pkg/models/paper_discovery.py`
- [ ] `src/pkg/models/paper_discovery_seen.py`
- [ ] application/future asset 相关新增模型

---

## 5. 必须复制：后端 Services

### 5.1 foundation 核心 services

必须复制：

- [ ] `src/pkg/services/auth.py`
- [ ] `src/pkg/services/activity.py`
- [ ] `src/pkg/services/storage.py`
- [ ] `src/pkg/services/embedding.py`
- [ ] `src/pkg/services/llm.py`
- [ ] `src/pkg/services/chunking.py`
- [ ] `src/pkg/services/sync_pipeline.py`
- [ ] `src/pkg/services/document_extractor.py`
- [ ] `src/pkg/services/web_extractor.py`
- [ ] `src/pkg/services/web_directory.py`
- [ ] `src/pkg/services/retriever.py`
- [ ] `src/pkg/services/memory_retriever.py`
- [ ] `src/pkg/services/memory_tree.py`
- [ ] `src/pkg/services/memory_edges.py`
- [ ] `src/pkg/services/memory_lifecycle.py`
- [ ] `src/pkg/services/memory_role.py`
- [ ] `src/pkg/services/source_memory.py`
- [ ] `src/pkg/services/wiki_recompile.py`
- [ ] `src/pkg/services/wiki_lifecycle.py`
- [ ] `src/pkg/services/review_suggestions.py`
- [ ] `src/pkg/services/user_profiler.py`

### 5.2 active agent 相关 services

必须复制：

- [ ] `src/pkg/services/action_agent.py`
- [ ] `src/pkg/services/tools.py`
- [ ] `src/pkg/services/tools_web.py`
- [ ] `src/pkg/services/tools_document.py`
- [ ] `src/pkg/services/agent_runs.py`
- [ ] `src/pkg/services/agent_memory.py`

### 5.3 建议复制的采集/连接能力

建议复制：

- [ ] `src/pkg/services/connectors.py`
- [ ] `src/pkg/services/rss_fetcher.py`
- [ ] `src/pkg/services/rss_discovery.py`
- [ ] `src/pkg/services/rss_summarizer.py`

### 5.4 暂不复制的 services

默认不复制：

- [ ] `src/pkg/services/discovery.py`
- [ ] `src/pkg/services/discovery_imports.py`
- [ ] `src/pkg/services/discovery_profile.py`
- [ ] `src/pkg/services/discovery_scoring.py`
- [ ] `src/pkg/services/system_jobs.py`
- [ ] `src/pkg/services/paper_discovery.py`
- [ ] `src/pkg/services/paper_discovery_jobs.py`
- [ ] `src/pkg/services/paper_discovery_seen.py`
- [ ] `src/pkg/services/paper_query_builder.py`
- [ ] `src/pkg/services/paper_trends.py`
- [ ] `src/pkg/services/paper_providers/`
- [ ] `src/pkg/services/application/`

---

## 6. 必须复制：Schemas

原则：

- 复制所有被“必须复制 API / models / services”直接使用到的 schema
- 不强求按文件名先筛一次，而是以后端实际 import 为准补齐

第一批必须关注：

- [ ] `src/pkg/schemas/source.py`
- [ ] `src/pkg/schemas/note.py`
- [ ] `src/pkg/schemas/wiki.py`
- [ ] `src/pkg/schemas/memory.py`
- [ ] `src/pkg/schemas/review.py`
- [ ] `src/pkg/schemas/knowledge.py`
- [ ] `src/pkg/schemas/agent_profile.py`
- [ ] `src/pkg/schemas/agent_run.py`
- [ ] `src/pkg/schemas/user.py`（如存在）
- [ ] `src/pkg/schemas/category.py`（如存在）

建议按需补齐：

- [ ] `src/pkg/schemas/connector.py`
- [ ] `src/pkg/schemas/system_job.py`
- [ ] `src/pkg/schemas/discovery.py`
- [ ] `src/pkg/schemas/skill.py`

默认不复制：

- [ ] `src/pkg/schemas/paper_discovery.py`
- [ ] `src/pkg/schemas/application/`

---

## 7. 必须复制：前端页面与组件

### 7.1 必须复制的页面

必须复制：

- [ ] `web/src/App.tsx`
- [ ] `web/src/pages/ChatPage.tsx`
- [ ] `web/src/pages/SearchPage.tsx`
- [ ] `web/src/pages/SourcesPage.tsx`
- [ ] `web/src/pages/SourceDetailPage.tsx`
- [ ] `web/src/pages/NotesPage.tsx`
- [ ] `web/src/pages/NoteDetailPage.tsx`
- [ ] `web/src/pages/MemoryTreePage.tsx`
- [ ] `web/src/pages/WikiPage.tsx`
- [ ] `web/src/pages/WikiDetailPage.tsx`
- [ ] `web/src/pages/ReviewPage.tsx`
- [ ] `web/src/pages/ReviewSuggestionsPage.tsx`
- [ ] `web/src/pages/DigestPage.tsx`
- [ ] `web/src/pages/SettingsPage.tsx`

必须保留的基础页面：

- [ ] 登录/auth 相关页面
- [ ] Layout / HomePage（如首页仍作为主入口）

### 7.2 建议复制的页面

建议复制：

- [ ] `web/src/pages/UserProfilePage.tsx`
- [ ] `web/src/pages/AgentWorkspacePage.tsx`（如保留 agent observability）

### 7.3 暂不复制的页面

默认不复制：

- [ ] `web/src/pages/DiscoverPage.tsx`
- [ ] `web/src/pages/SystemJobsPage.tsx`
- [ ] `web/src/pages/WritingPage.tsx`
- [ ] paper discovery 相关页面
- [ ] 未来 asset/application 页面

---

## 8. 必须复制：前端 API / lib / components

### 8.1 必须复制的 API client

必须复制：

- [ ] `web/src/lib/api/`

但复制后需要裁剪：

- [ ] 删除或停用 discovery / system-jobs / paper-discovery 等未保留模块 client

### 8.2 必须复制的通用组件与 lib

必须复制：

- [ ] `web/src/components/`
- [ ] `web/src/lib/`

但复制后需要裁剪：

- [ ] 删除仅服务于未保留页面的组件
- [ ] 删除仅服务于未保留功能的 status / helper / workflow 工具

### 8.3 active agent 相关前端逻辑

必须复制：

- [ ] `web/src/lib/agent-workflows.ts`
- [ ] Chat 相关组件
- [ ] chat session / agent API 依赖

复制后必须裁剪：

- [ ] 去掉资产生产、导出交付类 workflow
- [ ] 去掉不再适用于 foundation repo 的 workflow prompt

---

## 9. Alembic / 测试复制策略

### 9.1 Alembic

建议复制：

- [ ] `alembic/versions/` 整体复制

原因：

- 当前模型链较长，单独裁 migration 风险高
- 第一版先保证可迁移，再逐步瘦身

但后续要做：

- [ ] 删除与未保留模型强绑定的 migration，或在新 repo 中重整 migration 基线

### 9.2 Tests

建议复制：

- [ ] `tests/` 整体复制

复制后第一轮保留：

- [ ] source / note / wiki / memory / review / chat / action / retrieval 相关测试

复制后第一轮删除或跳过：

- [ ] paper discovery 相关测试
- [ ] discovery 相关测试（若模块不保留）
- [ ] system jobs 相关测试（若模块不保留）

---

## 10. 暂不复制：文档与本地文件

### 10.1 暂不复制的文档

默认不复制：

- [ ] commercialization 相关 plans
- [ ] asset/application 相关文档
- [ ] 历史阶段推进文档
- [ ] paper discovery / experimental docs

### 10.2 暂不复制的本地内容

默认不复制：

- [ ] `data/`
- [ ] `.env`
- [ ] `.pytest_cache/`
- [ ] `.ruff_cache/`
- [ ] `web/node_modules/`
- [ ] 大型图片与临时资源

---

## 11. 推荐执行顺序

### Step 1：创建新目录

建议目录：

- [ ] `../personal_knowledge_foundation`

### Step 2：整体复制工程骨架

先复制：

- [ ] 根目录工程文件
- [ ] `src/`
- [ ] `web/`
- [ ] `alembic/`
- [ ] `tests/`

### Step 3：按清单裁剪

先删：

- [ ] paper discovery
- [ ] discovery（如决定不保留）
- [ ] system jobs（如决定不保留）
- [ ] writing/documents 页面
- [ ] future application / asset docs

### Step 4：跑通后端

- [ ] 安装 Python 依赖
- [ ] 跑 migration
- [ ] 启动 FastAPI
- [ ] 修后端 import 与 router 注册

### Step 5：跑通前端

- [ ] 安装 web 依赖
- [ ] 启动前端
- [ ] 修 App 路由与导航
- [ ] 修 API client 与页面依赖

### Step 6：收边界

- [ ] 更新 README
- [ ] 更新 AGENTS.md
- [ ] 把产品文案统一成 foundation 项目
- [ ] 清理 active agent 的非 foundation workflow

---

## 12. 一句话总结

Foundation repo 的复制清单原则是：

```text
保留前后端完整运行所需的知识沉淀、治理、检索、查询、消费闭环，
包括 foundation-oriented active agent；
暂不带入 asset/application 层、高实验性功能与未来产品化产线。
```
