# Foundation Repo Local Transplant Plan

Last updated: 2026-06-06

本文档用于规划如何从当前 `personal_knowledge_graph` 仓库中，抽取一个更聚焦、更容易收敛的本地独立仓库，作为：

```text
Knowledge Foundation
```

这个新仓库的目标不是复制全部现有功能，而是冻结并整理当前已经相对成熟的“知识供给层 / 知识沉淀层”能力，为后续上层 `Asset` / `Application` 继续演进保留一个干净基座。

---

## 1. 目标

本地移植方案的目标是：

- 从当前仓库中抽取一个 foundation-focused 独立项目；
- 保留当前已经可用的底层知识能力；
- 暂时不把未来 `Asset`、知识交付、内容产品化等能力带进去；
- 让新仓库可以作为一个更小、更稳定、更易收敛的知识基础项目继续演进；
- 不影响当前主仓库继续探索上层 application / asset 功能。

换句话说，新仓库的定位应是：

```text
一个独立可运行、前后端可用、面向知识沉淀与治理的基础项目
```

而不是“当前仓库的完整镜像”。

---

## 2. 新仓库定位

建议新仓库暂定名称：

```text
personal_knowledge_foundation
```

它的核心产品边界建议定义为：

### 2.1 保留的核心能力

- Source ingestion / management
- Note management
- Knowledge search / retrieval
- Memory tree / memory governance
- Wiki draft/stable knowledge layer
- Review suggestions / knowledge governance
- foundation-oriented active agent（保留基础知识消费、查询、阅读、总结能力）
- 基础 agent-assisted knowledge usage（仅保留与 foundation 强相关部分）
- 必要的 connectors / web extraction / RSS / document extraction

### 2.2 暂不纳入的新方向

- Asset / blog / brief / report 等知识产品层
- readiness / export / delivery / publishability
- 面向商业化交付的对象模型
- 未来专用 `blog agent` / `research agent` 产线
- 面向资产生产、交付、导出的 agent workflow
- 任何尚未稳定、强依赖上层产品形态的 experimental workflow

---

## 3. 抽取原则

### 3.1 优先抽“已稳定边界”的部分

适合进入新 foundation repo 的代码，应该满足：

- 语义边界已经清晰；
- 不是为了未来商业化产线临时加的过渡代码；
- 对于没有 `Asset` 的情况下仍然成立；
- 单独存在时仍然有产品价值。

### 3.2 不追求第一次就极致干净

本地移植不必一开始就做到：

- 所有命名完全重构
- 所有目录彻底重排
- 所有历史文档全部清理

第一版更重要的是：

- 形成一个能运行的独立仓库
- 依赖关系尽量清楚
- 未来方便继续删除和收敛

### 3.3 先“复制+整理”，不要先“剪切+替换”

建议第一步是：

```text
复制当前仓库的一个子集到新目录，
在新目录中独立整理，
而不是直接对当前仓库做大删除。
```

这样可以避免：

- 误伤当前主仓库
- 抽取过程中丢失能力
- 一次性做出难以回退的大改动

---

## 4. 建议保留范围

下面是建议带入新 foundation repo 的内容。

### 4.1 后端保留

#### API

建议保留：

- `src/pkg/api/app.py`
- `src/pkg/api/auth.py`
- `src/pkg/api/categories.py`
- `src/pkg/api/sources.py`
- `src/pkg/api/notes.py`
- `src/pkg/api/search.py`
- `src/pkg/api/memory.py`
- `src/pkg/api/wiki.py`
- `src/pkg/api/review.py`
- `src/pkg/api/knowledge.py`
- `src/pkg/api/chat_sessions.py`
- `src/pkg/api/action.py`（明确保留，作为 foundation-oriented active agent 入口）
- `src/pkg/api/agent_profiles.py`（如仍与基础 agent 使用强相关）
- `src/pkg/api/agent_runs.py`（建议保留基础 agent observability）

建议谨慎评估后决定是否保留：

- `src/pkg/api/discovery.py`
- `src/pkg/api/connectors.py`
- `src/pkg/api/system_jobs.py`
- `src/pkg/api/paper_discovery.py`

#### Models

建议保留：

- `src/pkg/models/source.py`
- `src/pkg/models/note.py`
- `src/pkg/models/memory.py`
- `src/pkg/models/memory_edge.py`
- `src/pkg/models/wiki.py`
- `src/pkg/models/review.py`
- `src/pkg/models/category.py`
- `src/pkg/models/user.py`
- `src/pkg/models/chat_session.py`
- `src/pkg/models/agent_profile.py`
- `src/pkg/models/agent_run.py`
- 如实际需要，再保留：
  - `src/pkg/models/skill.py`
  - `src/pkg/models/system_job.py`
  - `src/pkg/models/connector_*`
  - `src/pkg/models/paper_discovery*`

#### Services

明确建议保留：

- `src/pkg/services/sync_pipeline.py`
- `src/pkg/services/document_extractor.py`
- `src/pkg/services/web_extractor.py`
- `src/pkg/services/web_directory.py`
- `src/pkg/services/retriever.py`
- `src/pkg/services/memory_retriever.py`
- `src/pkg/services/memory_tree.py`
- `src/pkg/services/memory_edges.py`
- `src/pkg/services/memory_lifecycle.py`
- `src/pkg/services/memory_role.py`
- `src/pkg/services/source_memory.py`
- `src/pkg/services/wiki_recompile.py`
- `src/pkg/services/wiki_lifecycle.py`
- `src/pkg/services/review_suggestions.py`
- `src/pkg/services/storage.py`
- `src/pkg/services/embedding.py`
- `src/pkg/services/llm.py`
- `src/pkg/services/auth.py`
- `src/pkg/services/activity.py`
- `src/pkg/services/user_profiler.py`

按需求评估保留：

- `src/pkg/services/action_agent.py`
- `src/pkg/services/tools.py`
- `src/pkg/services/tools_web.py`
- `src/pkg/services/tools_document.py`
- `src/pkg/services/agent_runs.py`
- `src/pkg/services/agent_memory.py`（如其仍主要沉淀 foundation knowledge）
- `src/pkg/services/connectors.py`
- `src/pkg/services/rss_fetcher.py`
- `src/pkg/services/rss_discovery.py`
- `src/pkg/services/rss_summarizer.py`
- `src/pkg/services/system_jobs.py`
- `src/pkg/services/discovery*.py`
- `src/pkg/services/paper_*`

#### Schemas

建议保留与上述 API/Models 对应的 schema 文件。

### 4.2 前端保留

建议保留的页面：

- `SearchPage`
- `SourcesPage`
- `SourceDetailPage`
- `NotesPage`
- `NoteDetailPage`
- `MemoryTreePage`
- `WikiPage`
- `WikiDetailPage`
- `ReviewPage`
- `ReviewSuggestionsPage`
- `DigestPage`（若仍作为 review 层摘要管理保留）
- `ChatPage`（明确保留，作为 foundation-oriented active agent UI）
- 基础设置 / 登录 / 分类 / profile 页面

建议后续再决定是否带入：

- `DiscoverPage`
- `SystemJobsPage`
- `AgentWorkspacePage`
- `WritingPage`
- paper discovery 相关页面

### 4.3 文档保留

建议保留：

- README
- 启动与开发说明
- 数据模型相关文档
- foundation / knowledge-layering 相关架构文档
- 当前 `AGENTS.md` 中与 foundation 相关的部分，抽出成新仓库版本

建议不必带太多历史阶段文档。

### 4.4 Active Agent 保留原则

新 foundation repo 建议明确保留一个：

```text
foundation-oriented active agent
```

它的职责应限制为：

- 搜索 sources / notes / memory / wiki
- 阅读和理解系统内知识
- 做基础问答
- 做轻量总结和梳理
- 辅助用户完成知识消费与查询任务

它不应承担：

- blog / brief / report 生产
- asset draft generation
- readiness / export / delivery
- 面向知识产品化的正式产线编排

也就是说，新仓库应保留：

- active agent 本身
- chat/session/profile/run 基础设施
- foundation-oriented tools

但要主动裁剪：

- 面向资产生产的 workflow
- 面向导出交付的 tool
- 与未来 application layer 强绑定的 agent prompt 或 skill

---

## 5. 建议排除范围

第一版 foundation repo 建议排除以下内容或至少默认不迁入：

### 5.1 未来上层产品化方向

- `Asset` 相关规划和实现
- blog / brief / export / delivery
- publish-ready / commercialization 相关文档与代码
- 面向资产生产的 agent workflow / tool / skill

### 5.2 高实验性或尚未稳定的分支功能

视当前稳定性决定是否排除：

- paper discovery 全套功能
- discovery 中偏产品探索的部分
- system jobs 中仅为上层产线监控服务的逻辑
- 尚未完成收敛的新模块

### 5.3 开发噪音与本地文件

建议排除：

- `data/`
- 本地 `.env`
- 缓存目录
- node_modules
- 大型测试资源文件
- 不再需要的历史计划文档

---

## 6. 本地移植步骤建议

### Phase A：定义抽取清单

目标：确定新仓库的最小内容边界。

任务：

- 列出必须保留的目录与文件
- 列出明确排除的目录与文件
- 确定是否保留 action agent / discovery / paper discovery / system jobs
- 确定前端第一版保留哪些页面

### Phase B：复制到新目录

目标：创建本地独立目录，不动原仓库。

建议目录：

```text
../personal_knowledge_foundation
```

任务：

- 新建目录
- 复制保留范围内文件
- 初始化新的 git repo
- 补新的 `.gitignore`

### Phase C：跑通最小项目

目标：保证新仓库至少能安装、启动、迁移、进入主页面。

任务：

- 校验 Python / Node 依赖
- 校验 Alembic migration 链
- 校验前端构建入口
- 修正缺失 imports / feature references
- 去掉明显依赖已排除模块的导航和路由

### Phase D：收边界

目标：把新仓库更明确地命名为 foundation 项目。

任务：

- 更新 README
- 更新 AGENTS.md
- 更新前端导航与产品文案
- 清理与 application / asset 相关的文案

---

## 7. 三种移植粒度选项

### Option A：最小可运行版

只保留最核心知识能力：

- Sources
- Notes
- Search
- Memory
- Wiki
- Review

优点：

- 最容易收敛
- 风险最小
- 最能形成清晰 foundation 产品

缺点：

- 会舍弃一部分目前已有的辅助功能

### Option B：平衡版

在最小版基础上增加：

- connectors
- web extraction
- RSS
- foundation-oriented active agent
- 必要的 system observability

优点：

- 与现有产品连续性更强
- 仍然可以保持 foundation 定位

缺点：

- 依赖关系更复杂
- 清理成本更高

### Option C：接近当前完整版

除了明确上层 application / asset 外，大部分都带过去。

优点：

- 迁移快
- 功能损失少

缺点：

- 很容易把“基金座项目”再次做成大而杂项目
- 后续收敛价值下降

建议优先选择：

```text
Option A 或 Option B
```

不建议第一版就走 Option C。

---

## 8. 推荐方案

结合当前代码状态，我建议采用：

```text
Option B：平衡版
```

原因：

- 当前仓库的真正价值不只是 CRUD，而是已经具备较强的知识采集、检索、沉淀能力；
- 如果抽得过小，会失去 foundation 项目的完整产品感；
- 如果抽得过大，又会把复杂度原封不动带过去；
- 平衡版最适合做一个“独立可用但仍可继续收敛”的本地新 repo。

---

## 9. 第一版建议保留的最终范围（推荐）

推荐第一版 foundation repo 保留：

- 后端：source / note / memory / wiki / review / search / auth / categories / base chat session / active agent / foundation-oriented agent support
- 服务：ingestion / extraction / retrieval / provenance / wiki / memory / review / connectors / RSS / web extraction
- 前端：Search / Sources / Notes / Memory / Wiki / Review / Active Agent Chat / 基础 Settings
- 文档：README + architecture + development guide + foundation 边界说明

推荐第一版暂不带入：

- application / asset 规划与实现
- paper discovery
- system jobs（如不是 foundation 最小闭环必需）
- discover 中偏探索产品层的部分
- future commercialization docs

---

## 10. 一句话总结

本地移植的最佳策略不是复制整个仓库，而是：

```text
抽一个 foundation-focused 的平衡版仓库，
保留知识采集、检索、沉淀、治理的核心能力，
暂不带入 asset/application 层和高实验性功能，
先形成一个更小、更稳定、更易收敛的独立基座项目。
```
