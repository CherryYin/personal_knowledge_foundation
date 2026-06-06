# Phase 1 计划：导航降噪与入口重组

Last updated: 2026-05-29

关联路线图：`docs/plans/current-function-convergence/roadmap.md`

Phase 1 的目标不是新增功能，也不是重构底层模型，而是让现有系统的入口、命名、分组和主路径更收敛。

一句话目标：

```text
用户打开系统后，能快速理解 Home、Knowledge、Review、Discover、Agent、Settings 分别负责什么，并且不会被低频功能、技术状态和重复入口干扰。
```

## 设计原则

Phase 1 必须服从总路线图的核心约束：**不推倒重来，不新做 MVP，不新增底层抽象，先基于现有功能收敛**。

因此本阶段的 `Home / Knowledge / Review / Discover / Agent / Settings` 先定义为 **6 个主工作区 / 导航分组**，不强制要求它们全部变成新的可点击 landing page。

尤其要避免这些误解：

- `Knowledge` 可以先是导航分组，不必马上新建 `/knowledge` 页面。
- `Agent` 可以先复用现有 `/chat` 作为用户入口，不必马上新建 `/agent` 页面。
- `Inbox` 本阶段不新增，避免引入新心智。
- `Discover` 继续使用现有个性化推荐能力，但不新增独立推荐系统。
- `Home` 只做摘要、提醒和跳转，不替代 Review / Discover / Knowledge。

## 目标范围

### 做什么

- 盘点现有页面、导航项、旧路由和隐藏入口。
- 将现有入口重新归类到 6 个主工作区：Home、Knowledge、Review、Discover、Agent、Settings。
- 明确 `Search`、`Documents`、`Calendar`、`Completed`、`Dashboard / Stats` 的归属，避免计划遗漏现有模块。
- 降低低频、技术性、调试型功能的可见度。
- 清理重复入口和含义重叠的页面命名。
- 统一页面标题、说明文案、空状态文案和主要动作文案。
- 保留现有能力，但调整它们在产品心智中的位置。

### 不做什么

- 不新增数据库表。
- 不新增一套 Inbox / KnowledgeItem 抽象。
- 不新增一级 `Inbox` 入口或 `Review > Inbox` tab。
- 不强制新增 `/knowledge`、`/agent` 等 landing page。
- 不重写 Review、Discover、Memory、Wiki、Agent 的核心业务逻辑。
- 不新增推荐算法或 connector。
- 不删除已有能力，只废弃或隐藏不适合主路径的入口。
- 不在 Phase 1 里解决所有对象转化动作，转化动作放到 Phase 2。
- 不把 Agent 工作流模板化提前塞进 Phase 1，工作流化放到 Phase 4。

## 预期结构

Phase 1 完成后，用户看到的主工作区应该接近：

```text
Home
Knowledge
Review
Discover
Agent
Settings
```

每个区域的职责清晰：

| 区域 | 用户问题 | 包含能力 |
| --- | --- | --- |
| Home | 今天我该处理什么？ | 最近新增、待处理摘要、失败提醒、最近生成内容、日常辅助入口 |
| Knowledge | 我已经沉淀了什么？ | Search、Sources、Notes、Documents、Memory、Wiki |
| Review | 系统建议我确认什么？ | Digest、Wiki suggestions、Memory review、Profile suggestions、Imported source review |
| Discover | 系统发现了哪些候选材料？ | Personalized recommendations、RSS、Web、GitHub、arXiv、Trends |
| Agent | 我想让系统帮我完成什么知识任务？ | Chat / Action Agent 用户入口 |
| Settings | 系统如何配置和排错？ | Models、Profiles、Skills、Connectors、Jobs、Workspace、Advanced、Admin |

## 现有路由归属表

Phase 1 的第一交付物是把当前路由和导航项逐个归类。下面是初始决策表，实施前应对照 `web/src/App.tsx` 和 `web/src/components/Layout.tsx` 校准。

| 当前入口 | 当前路径 | Phase 1 归属 | 处理方式 | 备注 |
| --- | --- | --- | --- | --- |
| Home | `/` | Home | 保留主入口 | 日常摘要、提醒和跳转 |
| Search | `/search` | Knowledge | 移入 Knowledge 分组 | 核心检索能力，不再放在 Steward 顶层 |
| Sources | `/sources` | Knowledge | 保留二级入口 | 原始材料和证据 |
| Source Detail | `/sources/:id` | Knowledge | 保留详情页 | Phase 2 再补强对象转化动作 |
| Notes | `/notes` | Knowledge | 保留二级入口 | 个人表达和保存内容 |
| Note Detail | `/notes/:id` | Knowledge | 保留详情页 | Phase 2 再补强对象转化动作 |
| Documents | `/documents` | Knowledge | 保留二级入口 | 生成长文、文档产物或长期材料 |
| Writing redirect | `/writing` | Knowledge | 保留 redirect | 跳转到 `/documents` |
| Wiki | `/wiki` | Knowledge | 保留二级入口 | 稳定知识页 |
| Wiki Detail | `/wiki/:id` | Knowledge | 保留详情页 | 保持现状 |
| Wiki Rules | `/wiki/rules` | Knowledge / Settings | 暂保留在 Wiki 内 | 如果偏配置，后续可移 Settings |
| Memory | `/memory` | Knowledge | 从 Intelligence 移入 Knowledge | 长期上下文，不作为单独主工作区 |
| Review | `/review` | Review | 保留主工作区 | 待确认队列中心 |
| Digest Review | `/review/digest` | Review | 保留二级入口 | Digest keep/delete 等确认动作 |
| Wiki Suggestions | `/review/wiki-suggestions` | Review | 保留二级入口 | Wiki 更新建议 |
| Review Suggestions | `/review/suggestions` | Review | 保留二级入口 | 通用建议队列 |
| Legacy Digest | `/digest` | Review | 保留 redirect | 跳转到 `/review/digest` |
| Discover | `/discover` | Discover | 保留主工作区 | 候选材料与个性化推荐池 |
| Chat | `/chat` | Agent | 显示名收敛为 Agent / Agent Chat | Phase 1 不新增 `/agent` |
| Calendar | `/calendar` | Home / Daily | 暂作为 Home 辅助入口 | 不保留独立 Life 大组 |
| Completed | `/completed` | Home / Daily | 暂作为 Home 辅助入口 | 已完成事项和日常回顾材料 |
| Completed Todos redirect | `/completed-todos` | Home / Daily | 保留 redirect | 跳转到 `/completed` |
| Dashboard / Stats | `/stats` | Settings / Advanced | 降级为系统或统计入口 | 避免和 Home 抢定位 |
| Settings | `/settings` | Settings | 保留主工作区 | 配置和高级能力入口 |
| Skills | `/settings/skills` | Settings | 保留二级入口 | 高级配置，不进主路径 |
| Legacy Skills | `/skills` | Settings | 保留 redirect | 跳转到 `/settings/skills` |
| Agent Profiles | `/settings/agents` | Settings | 保留二级入口 | Agent 配置，不是 Agent 日常入口 |
| Legacy Profiles | `/profiles` | Settings | 保留 redirect | 跳转到 `/settings/agents` |
| Workspace | `/settings/workspace` | Settings / Advanced | 保留二级入口 | 工作区配置、运行状态或调试，不放 Agent 主路径 |
| Legacy Workspace | `/workspace` | Settings / Advanced | 保留 redirect | 跳转到 `/settings/workspace` |
| User Profile | `/settings/profile` | Settings | 保留二级入口 | 用户画像配置和查看 |
| Legacy Profile | `/profile` | Settings | 保留 redirect | 跳转到 `/settings/profile` |
| Admin Users | `/admin/users` | Settings / Admin | 保留管理员入口 | 仅管理员可见 |

## 主工作区分组方案

### Home

定位：摘要、提醒和跳转，不直接替代 Review、Discover 或 Knowledge。

包含：

- 最近新增内容摘要。
- 待处理 Review 数量或预览。
- Discover 高价值候选摘要。
- 失败任务或需要注意的 system jobs 摘要。
- Calendar / Completed 等日常辅助入口。

不包含：

- 完整 Review 队列。
- 完整 Discover 推荐流。
- 复杂统计 Dashboard。
- 无法行动的纯数据面板。

### Knowledge

定位：已经保存、可搜索、可回看、可沉淀的知识工作区。

二级入口：

```text
Search
Sources
Notes
Documents
Memory
Wiki
```

说明：

- `Search` 是知识检索能力，应从顶层散点入口收回 Knowledge。
- `Documents` 必须明确归属，避免成为被遗漏的第七类知识对象。
- `Memory` 是长期上下文，不再放在 Intelligence 这种抽象分组下。
- Phase 1 只收敛入口；Source → Note、Note → Wiki、Agent Output → Durable Artifact 等动作放到 Phase 2。

### Review

定位：只收纳“需要用户确认后才会改变 durable state 的内容”。

二级入口：

```text
All
Digest
Sources
Memory
Wiki
Profile
Suggestions
```

准入标准：

- 需要用户接受、拒绝、保留、忽略或稍后处理。
- 用户的确认会影响 Note、Memory、Wiki、Profile、Source review state 等长期对象。
- 只是普通推荐、普通最近内容、普通搜索结果，不应进入 Review。

说明：

- 普通 Discover item 留在 Discover，不默认塞进 Review。
- 普通最近 Source 留在 Knowledge / Home 摘要，只有 imported but needs review / failed / pending 的 Source 才进入 Review 视角。
- Phase 1 只做入口和命名归类；统一动作和落点放到 Phase 2。

### Discover

定位：外部候选材料池和个性化推荐入口，不是长期知识库。

二级入口：

```text
Recommended
RSS
Web
GitHub
arXiv
Trends
```

说明：

- 继续使用现有个性化排序、Memory 相似度和 keep/save/dismiss 反馈。
- 不新增独立推荐系统。
- `Home` 后续只复用 Discover 的少量高价值候选，不另起推荐系统。
- Discover item 只有被 keep/save/import 后才进入 Source 或其他长期对象。

### Agent

定位：普通用户发起知识任务的入口。

Phase 1 入口策略：

```text
/chat -> 显示为 Agent 或 Agent Chat
```

说明：

- Phase 1 不新增 `/agent` 页面。
- Phase 1 不新增工作流模板页。
- `Agent Profiles`、`Skills`、`Workspace`、raw run logs、tool logs 归入 Settings / Advanced。
- Phase 4 再做 `Read / Organize / Research / Plan / Review` 等工作流模板化。

### Settings

定位：配置、运行状态、调试和高级能力。

二级入口：

```text
Models
Agent Profiles
Skills
Connectors
Jobs
Workspace Profile
System Dashboard
Admin
Advanced
```

说明：

- `Dashboard / Stats` 降级到 Settings / Advanced，避免和 Home 抢定位。
- `Workspace` 如果主要展示配置、运行状态、工具日志，就属于 Settings / Advanced，而不是 Agent 主路径。
- 普通用户配置和开发调试入口要分开。

## 入口处理策略

### 保留主工作区

满足以下条件的入口可留在主工作区：

- 每天或每周可能使用。
- 用户不需要理解内部技术概念。
- 能回答一个清晰的用户问题。
- 能把用户带向下一步行动。

候选：

- Home
- Knowledge
- Review
- Discover
- Agent
- Settings

### 合并为二级入口

满足以下条件的入口应合并到某个区域下：

- 重要但不是独立主心智。
- 是某类对象的具体视图。
- 和其他对象共同组成一个工作区。

候选：

- Search → Knowledge
- Sources → Knowledge
- Notes → Knowledge
- Documents → Knowledge
- Memory → Knowledge
- Wiki → Knowledge
- Calendar → Home / Daily
- Completed → Home / Daily
- RSS → Discover
- GitHub → Discover
- arXiv → Discover
- Skills → Settings
- Jobs → Settings

### 移入 Advanced

满足以下条件的入口应移入 Advanced：

- 主要服务开发、调试或运维。
- 用户必须理解内部实现才能使用。
- 使用频率低。
- 错误操作可能造成困惑或数据噪音。

候选：

- Raw agent events
- Connector cache 调试
- 复杂 import 参数
- Embedding / processing 内部状态
- 后台 job 原始日志
- 低频修复工具入口
- System Dashboard / Stats

### 废弃可见入口但保留能力

满足以下条件的入口可以不再出现在主导航，但路由或能力暂时保留：

- 与新分组重复。
- 只是旧命名或旧路径。
- 有历史链接兼容需求。

策略：

- 保留 redirect。
- 页面顶部提示新位置。
- 文档更新新入口。

## 文案与命名统一

### 统一命名

推荐使用：

- `Source`：原始材料和证据。
- `Note`：用户确认过的个人表达。
- `Document`：生成长文、文档产物或可长期回看的成品内容。
- `Memory`：系统长期上下文。
- `Wiki`：稳定知识页。
- `Review`：待确认内容。
- `Discover`：候选材料和个性化推荐。
- `Agent`：知识任务助手。

避免混用：

- 不要把所有生成内容都叫 memory。
- 不要把 Discover item 表达成已经保存的知识。
- 不要把 Review suggestion 表达成最终结论。
- 不要把 Agent tools 暴露成普通用户必须理解的入口。
- 不要用 `Dashboard` 指代 Home；如果保留，应叫 `System Dashboard` 或放入 Advanced。

### 页面说明模板

每个主工作区顶部都应该能用一句话解释：

- Home：查看最近新增、待处理摘要和需要继续推进的内容。
- Knowledge：浏览和搜索已经保存的材料、笔记、文档、记忆和知识页。
- Review：确认系统建议保留、整理、更新或忽略的内容。
- Discover：查看系统发现的外部候选材料和个性化推荐。
- Agent：让助手基于你的知识完成阅读、整理、研究、写作和复盘。
- Settings：配置模型、连接器、技能、后台任务和高级选项。

### 空状态文案原则

空状态不只说“没有数据”，要告诉用户下一步，但不能承诺 Phase 1 尚未实现的快捷动作。

推荐文案方向：

- Sources 为空：上传文件、导入网页，或从 Discover 保存候选材料。
- Review 为空：当前没有需要确认的内容，可以去 Discover 查看候选材料，或回到 Knowledge 浏览已有内容。
- Discover 为空：先配置 RSS / Connectors，或在 Sources 中搜索 GitHub / arXiv 后刷新推荐。
- Memory 为空：先从已有 Source / Note 中整理长期上下文；更顺手的创建动作会在 Phase 2 补齐。
- Wiki 为空：先从已有 Memory / Note 创建稳定知识页；更顺手的更新动作会在 Phase 2 补齐。
- Agent 为空：从一个具体问题开始，或让 Agent 总结一个已有 Source。

## 轻量实现建议

### 前端优先改动

- 调整 `web/src/components/Layout.tsx` 的导航分组和排序。
- 检查 `web/src/App.tsx` 中所有路由是否已在归属表中覆盖。
- 将 `Search`、`Documents`、`Memory` 移入 Knowledge 心智。
- 将 `Calendar`、`Completed` 作为 Home / Daily 辅助入口处理，不继续保留独立 `Life` 大组。
- 将 `Dashboard / Stats` 降级到 Settings / Advanced。
- 将 `/chat` 的显示名收敛为 Agent 或 Agent Chat。
- 保留旧路径 redirect，例如 `/skills`、`/profiles`、`/workspace`、`/digest`、`/writing`。
- 为关键页面统一标题、副标题和空状态。
- 在 Knowledge 相关页面使用一致的 SectionNav。
- 在 Discover 页面明确写出“候选材料 / 推荐池”的定位。
- 在 Review 页面明确写出“待确认，不是最终知识”的定位。
- 将 Settings / Advanced 内部入口分组，避免系统配置散落。

### 后端优先改动

Phase 1 原则上不需要大改后端。

只在必要时做：

- 为页面聚合补一个轻量 count API。
- 为导航徽标提供现有对象的数量统计。
- 保留旧路径兼容。

如果任何后端改动会引入新持久化模型、迁移或核心业务语义变化，应推迟到后续 Phase 或重新评审。

### 文档同步

需要同步检查：

- `docs/plans/current-function-convergence/roadmap.md`
- `docs/roadmaps/product/personal-knowledge-steward.md`
- `docs/reference/system/concepts.md`
- `docs/reference/implementation/current-summary.md`
- `AGENTS.md`

只有当 Phase 1 实际改变了用户可见导航、Agent 行为、外部 connector 组织或运行方式时，才更新 `AGENTS.md`。

## 验收清单

### 信息架构验收

- [ ] `web/src/App.tsx` 中所有用户可访问路由都已在“现有路由归属表”中有归属。
- [ ] 主侧边栏不再以 `Steward / Intelligence / Life / System` 作为主要产品心智，或明确作为过渡状态。
- [ ] 主工作区收敛到 Home、Knowledge、Review、Discover、Agent、Settings。
- [ ] `Search`、`Sources`、`Notes`、`Documents`、`Memory`、`Wiki` 归入 Knowledge 心智。
- [ ] `RSS`、`Web`、`GitHub`、`arXiv`、`Trends` 归入 Discover 心智。
- [ ] `Skills`、`Models`、`Agent Profiles`、`Jobs`、`Connectors`、`Workspace` 归入 Settings 心智。
- [ ] `Calendar`、`Completed` 不再作为独立 `Life` 主工作区扩张，暂归 Home / Daily 辅助入口。
- [ ] `Dashboard / Stats` 不再和 Home 抢定位，降级为 Settings / Advanced 中的系统或统计入口。
- [ ] 技术性或低频入口不再出现在日常主路径。
- [ ] 旧路径仍有 redirect 或清楚的新位置提示。

### 文案验收

- [ ] 每个主工作区都有一句清楚说明。
- [ ] 空状态都包含下一步动作。
- [ ] 空状态不承诺当前尚不存在的快捷动作。
- [ ] Discover 明确是候选材料池。
- [ ] Review 明确是待确认队列。
- [ ] Review 的准入标准是“确认后会改变 durable state”。
- [ ] Memory 明确是长期上下文，不是普通笔记。
- [ ] Agent 明确是任务助手，不是工具列表。
- [ ] Dashboard 如果保留，命名为 System Dashboard 或放入 Advanced。

### 产品体验验收

- [ ] 用户不需要从多个地方寻找同一种待处理内容。
- [ ] 用户不会在主路径中看到大量调试、日志、缓存或内部状态。
- [ ] Home 只做摘要、提醒和跳转，不复制完整 Review 或 Discover。
- [ ] Review 不收纳普通 Discover item 或普通最近内容，避免变成垃圾桶。
- [ ] Discover 推荐不会被表达成已经进入长期知识库。
- [ ] Agent 日常入口和 Agent 配置 / 调试入口分开。

### 技术验收

- [ ] 不引入新的持久化模型。
- [ ] 不改变现有核心业务语义。
- [ ] 前端路由和导航改动有基本 smoke check。
- [ ] 如果有 redirect，旧入口仍可访问或能跳到新位置。
- [ ] 没有把已有功能误删，只是调整可见层级。

## 风险与控制

### 风险：导航改名导致用户找不到旧功能

控制：

- 保留旧路由 redirect。
- 在旧页面或新页面提供短期提示。
- Settings / Advanced 中保留完整入口。

### 风险：只改导航但主路径仍不清楚

控制：

- 每个主工作区必须回答一个用户问题。
- 每个页面必须有清楚下一步动作。
- 避免纯统计或纯展示页面占据主路径。
- 所有现有路由必须进入归属表，不能遗漏。

### 风险：Discover 推荐被误解为长期知识

控制：

- 页面文案明确 Discover 是候选池。
- 推荐卡片强调 keep / save / dismiss 的含义。
- 保存后再进入 Source 或其他长期对象。
- Home 只展示 Discover 摘要，不新建推荐系统。

### 风险：Review 变成所有待处理内容的垃圾桶

控制：

- Review 只收纳“确认后会改变 durable state”的内容。
- 普通 Discover item 留在 Discover。
- 普通最近内容留在 Home 摘要或 Knowledge。
- 统一 Review 子入口命名，避免来源、对象、动作状态混在一起。

### 风险：Review 和 Home 职责重叠

控制：

- Home 只聚合和提醒下一步。
- Review 负责集中处理待确认内容。
- Home 卡片点击后跳转 Review 或具体对象页。

### 风险：Settings 承载过多导致混乱

控制：

- Settings 内部分组。
- Advanced 明确放低频和调试功能。
- 普通用户配置和开发调试入口分开。

### 风险：Phase 1 偷偷变成新功能工程

控制：

- 不新增 landing page 作为硬要求。
- 不新增 Inbox。
- 不新增推荐系统。
- 不新增 Agent workflow 模板。
- 不新增持久化模型。

## 推荐执行顺序

```text
1. 对照 App.tsx / Layout.tsx 校准现有路由归属表
2. 明确 Search / Documents / Calendar / Completed / Dashboard 的最终归属
3. 调整侧边栏主工作区和二级入口分组
4. 保留和校验旧路径 redirect
5. 调整页面标题、副标题和空状态文案
6. 明确 Discover / Review / Home 的边界文案
7. 整理 Settings / Advanced 内部入口
8. 更新相关文档
9. 做前端 smoke check
```

## Phase 1 完成定义

Phase 1 完成不以“功能更多”为标准，而以“系统更清楚”为标准。

完成定义：

```text
现有能力仍然都在，但普通用户主要面对 Home、Knowledge、Review、Discover、Agent、Settings 六个主工作区；Search、Documents、Memory 等现有对象入口被正确归入 Knowledge；Calendar、Completed 被处理为 Home / Daily 辅助入口；Dashboard、Jobs、Skills、Agent Profiles、Workspace 等低频或配置能力退到 Settings / Advanced；页面命名、说明和空状态都能引导用户进入下一步。
```

Phase 1 完成后，再进入 Phase 2：补齐对象之间的动作，让 Source、Note、Memory、Wiki、Review、Discover 和 Agent 输出真正流动起来。
