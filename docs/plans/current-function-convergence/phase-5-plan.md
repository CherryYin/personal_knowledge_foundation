# Phase 5 计划：可靠性、质量与维护

Last updated: 2026-06-02

关联路线图：`docs/plans/current-function-convergence/roadmap.md`

Phase 5 的目标不是继续扩大功能面，而是让前四个阶段收敛后的主路径更可靠、更可解释、更容易维护。

一句话目标：

```text
用户能看懂系统是否成功、为什么失败、为什么命中、下一步该做什么；开发者能稳定验证关键路径。
```

## 设计原则

Phase 5 必须服从路线图约束：**让系统更稳，而不是更大**。

本阶段遵循六条原则：

- **失败可见**：任何后台任务、导入、生成、保存或 Agent 流式执行失败，都应给出用户可理解的状态、原因和下一步。
- **状态一致**：Source processing、RSS、Discovery、Wiki Refresh、Review suggestions、System Jobs、Agent runs 使用一致的状态文案和展示规则。
- **解释优先**：搜索、推荐、Review、Discover 和 Agent 输出需要说明“为什么出现”，而不是只展示结果。
- **队列有出口**：Review / Discover / Wiki Refresh / Agent 生成内容不能无限堆积，必须有 dismiss、archive、retry、mark done 或跳转处理动作。
- **测试覆盖主路径**：优先补 Source → Note、Discover → Source、Note → Wiki Refresh、Agent → Note、Home → action 等关键对象转化路径测试。
- **维护不扰民**：清理、归档、重试和运维入口默认进入 Settings / System Jobs / Advanced，不重新占据主导航。

## 目标范围

### Phase 5 MVP 必做

优先补齐用户最容易困惑或卡住的可靠性缺口：

```text
失败状态
任务可观测性
搜索解释
队列清理
关键路径测试
```

具体包括：

- 统一前端错误展示组件和空状态文案。
- 强化 System Jobs 列表、详情和重试/归档入口。
- 让 Source processing / RSS fetch / Discovery generation / Wiki recompile / Agent runs 的失败状态能被 Home 或 Settings 明确看到。
- 改善 Search result card：展示命中类型、匹配原因、来源摘要和下一步动作。
- 给 Review / Discover / Wiki Refresh 队列增加“为什么出现”和“如何处理”的说明。
- 给可堆积的中间产物补 dismiss / archive / mark done / retry 的一致入口。
- 为 Phase 2-4 的关键对象转化路径补测试。

### Phase 5 Complete 补齐

MVP 稳定后再补：

- Agent workflow streaming 失败恢复与重试体验。
- Agent 输出引用可靠性提示和引用缺失警告。
- Workflow run 的最近使用、rerun 和保存状态提示。
- 重复 Source / Note / Discovery 的检测提示与可能合并建议。
- 过期 connector cache、old discovery items、stale review suggestions 的清理策略。
- Wiki / Memory 长期维护状态：stale、needs review、recently refreshed、missing evidence。
- 面向维护者的 health snapshot：失败 jobs、待重试 imports、缺 embedding 对象、过期队列数量。

### 不做什么

- 不新增低频 connector。
- 不做大规模图谱 UI 重构。
- 不新增完整 observability 平台。
- 不引入新的底层 Inbox / Task / Workflow 数据库抽象。
- 不把所有历史技术债都塞进本阶段。
- 不自动批量合并或删除用户知识对象。
- 不让 Agent 自动修复长期知识；仍需要用户确认。

## 现状判断

### 已有可复用能力

- `src/pkg/services/system_jobs.py` 和 `web/src/lib/api/system-jobs.ts` 已提供 System Jobs 基础能力。
- `web/src/pages/HomePage.tsx` 已能聚合 pending / failed / recent 等高价值入口。
- `web/src/pages/SourceDetailPage.tsx` 已展示 Source status、processing error、RSS fetch 结果等局部状态。
- `web/src/pages/ReviewPage.tsx`、`ReviewSuggestionsPage.tsx`、`WikiSuggestionsPage.tsx` 已承载待确认队列。
- `web/src/pages/DiscoverPage.tsx` 已支持 feedback、keep、save/import 等候选材料动作。
- `web/src/components/SearchResultCard.tsx` 已是搜索结果展示的集中组件。
- `web/src/components/ChatMessage.tsx` 已支持 Agent 输出保存、引用 footer、retry 等动作。
- 测试目录已覆盖 connectors、wiki、memory、review、system jobs、agent memory 等新增能力。

### 主要缺口

- 错误展示分散在各页面，文案、样式和下一步动作不一致。
- System Jobs 更像后台列表，尚未成为用户理解失败和重试的统一入口。
- Source / Discovery / Wiki / Agent 的失败状态不总能回到 Home 或 Settings 形成可处理事项。
- 搜索结果缺少“为什么命中”和“下一步该做什么”的稳定解释。
- Review / Discover / Wiki Refresh 的队列项如果长期不处理，缺少清理或归档策略。
- Agent workflow 输出结构已模板化，但失败恢复、引用质量和保存失败提示还不够明确。
- 关键对象转化路径多，但端到端回归测试仍不够集中。

## 可靠性信息架构

Phase 5 不新增主导航，可靠性信息放进已有区域：

```text
Home
- 只展示需要用户处理的失败 / 卡住 / 待确认事项

Settings / System Jobs
- 展示任务状态、失败原因、重试、归档、最近运行

Object Detail
- 展示该对象自己的 processing / sync / generation 状态

Review
- 展示需要用户接受、忽略、应用或清理的建议

Discover
- 展示候选材料为什么出现，以及 keep / dismiss / import 状态

Agent
- 展示 workflow 运行、streaming、保存和引用相关状态
```

## 统一状态模型

本阶段不强制改数据库 enum，但前端文案和服务层返回建议统一到以下用户心智：

| 用户状态 | 典型内部状态 | 用户应看到 | 主要动作 |
| --- | --- | --- | --- |
| Ready | `completed`, `ready`, `kept`, `accepted` | 已完成 / 可使用 | Open / Save / View |
| Waiting | `pending`, `queued`, `running`, `processing` | 正在处理 / 等待中 | View status / Cancel later |
| Needs Review | `pending_review`, `suggested`, `recommended` | 需要确认 | Accept / Dismiss / Edit |
| Failed | `failed`, exception, non-2xx external response | 失败原因 + 下一步 | Retry / Open job / Ignore |
| Stale | old cache, outdated suggestion, old discovery | 可能过期 | Refresh / Archive |
| Archived | `dismissed`, `rejected`, `archived` | 已归档 / 已忽略 | Undo later |

### 错误展示最低要求

每个用户可见错误至少包括：

```text
What happened
Why it may have happened
What you can do next
Where to inspect details
```

## MVP 工作包

### 1. 统一错误与空状态文案

目标：减少“失败了但不知道怎么办”的体验。

涉及文件：

- `web/src/components/`：新增或复用 `ErrorState` / `EmptyState` / `StatusBadge` 类组件。
- `web/src/pages/HomePage.tsx`。
- `web/src/pages/SourcesPage.tsx` / `SourceDetailPage.tsx`。
- `web/src/pages/DiscoverPage.tsx`。
- `web/src/pages/ReviewPage.tsx` / `WikiSuggestionsPage.tsx`。
- `web/src/pages/AgentWorkspacePage.tsx` / `ChatPage.tsx`。
- `web/src/pages/SettingsPage.tsx` / System Jobs 入口。

实施要求：

- 统一 `failed / pending / running / completed / dismissed` 的 badge 文案。
- 每个空列表提供下一步动作，不只显示 `No items`。
- 失败卡片必须能跳到对象详情或 System Job。
- 不暴露 Python exception 堆栈给普通页面；详情放 Advanced / Job detail。

### 2. System Jobs 可观测性强化

目标：让后台任务成为可靠性入口，而不是内部实现细节。

涉及文件：

- `src/pkg/api/system_jobs.py`。
- `src/pkg/services/system_jobs.py`。
- `src/pkg/models/system_job.py`。
- `web/src/lib/api/system-jobs.ts`。
- `web/src/pages/SettingsPage.tsx` 或独立 System Jobs 页面。
- `web/src/pages/HomePage.tsx`。

实施要求：

- 列表展示：status、kind、target、last error、started/finished time、duration。
- 支持按 `failed / running / queued / completed` 过滤。
- 失败项提供 retry 或跳转到相关对象；如果暂不支持 retry，明确显示“Open source/detail to retry”。
- Home 只展示少量高优先 failed/running stuck jobs。
- Job detail 可以展示 raw details，但默认折叠。

### 3. Source / RSS / Discovery / Wiki 状态入口

目标：用户可以从对象页或 Home 看到处理是否卡住。

涉及文件：

- `src/pkg/api/sources.py`、`src/pkg/services/sync_pipeline.py`、`src/pkg/services/rss_fetcher.py`。
- `src/pkg/services/discovery.py`、`src/pkg/services/wiki_recompile.py`。
- `web/src/pages/SourceDetailPage.tsx`、`SourcesPage.tsx`。
- `web/src/pages/DiscoverPage.tsx`。
- `web/src/pages/WikiSuggestionsPage.tsx`、`WikiDetailPage.tsx`。
- `web/src/pages/HomePage.tsx`。

实施要求：

- Source detail 清晰展示 extraction / chunking / embedding / RSS fetch 状态。
- Source list 可筛选 failed / pending / needs review。
- Discovery generation 失败展示 provider、query、错误类型和下一步。
- Wiki Refresh Queue 展示 trigger、evidence count、失败原因和 stale 时间。
- Home 的失败卡片必须能跳转到最合适处理页。

### 4. 搜索结果可解释性

目标：让用户知道为什么这个结果出现，以及下一步能做什么。

涉及文件：

- `src/pkg/services/retriever.py`。
- `src/pkg/services/memory_retriever.py`。
- `src/pkg/api/knowledge.py` 或 search API。
- `web/src/lib/api/search.ts` / `knowledge.ts`。
- `web/src/components/SearchResultCard.tsx`。
- `web/src/pages/SearchPage.tsx`。

实施要求：

- 展示 result type：Source / Note / Memory / Wiki / Document。
- 展示 match reason：title match、content snippet、semantic similarity、linked source、recent item 等。
- 展示 confidence / score 时使用用户可懂文案，不直接暴露内部分数为核心。
- 每个结果提供下一步动作：Open、Ask Agent、Create Note、Queue Wiki Refresh。
- 对没有结果的搜索，给出扩展查询或进入 Agent Research Topic 的建议。

### 5. 队列清理与归档

目标：Review / Discover / Wiki Refresh 不无限堆积。

涉及文件：

- `src/pkg/api/review.py`、`src/pkg/services/review_suggestions.py`。
- `src/pkg/api/discovery.py`、`src/pkg/services/discovery.py`。
- `src/pkg/api/wiki.py`、`src/pkg/services/wiki_recompile.py`。
- `web/src/pages/ReviewPage.tsx`、`ReviewSuggestionsPage.tsx`。
- `web/src/pages/DiscoverPage.tsx`。
- `web/src/pages/WikiSuggestionsPage.tsx`。

实施要求：

- 每个待处理项说明产生原因和推荐动作。
- 支持 dismiss / archive，并在 UI 中区别“已拒绝”和“暂不处理”。
- 对 stale items 显示过期提示。
- 支持批量清理低风险 stale items，但必须可确认。
- 不自动删除 Sources / Notes / Memory / Wiki 正文。

### 6. Agent workflow 可靠性

目标：Phase 4 的工作流入口不仅能跑，还能在失败或保存时清楚反馈。

涉及文件：

- `web/src/lib/agent-workflows.ts`。
- `web/src/pages/ChatPage.tsx`。
- `web/src/components/ChatMessage.tsx`。
- `src/pkg/api/action.py`。
- `src/pkg/services/action_agent.py`。
- `src/pkg/services/agent_runs.py`。

实施要求：

- streaming 中断时显示 stopped / failed / retry，而不是像普通回答结束。
- 保存为 Note / Source + Note 失败时展示原因。
- workflow prompt 输出缺少要求 sections 时，UI 可以提示“结构不完整，可 retry”。
- Agent 引用缺失时提示“未找到明确引用”，避免假装引用可靠。
- 最近 workflow 可 rerun，但不新增 workflow database；先复用 session / prompt。

### 7. 关键路径测试补强

目标：让 Phase 1-4 的收敛主路径可回归。

优先测试：

- Source → Create Note。
- Source → Queue Wiki Refresh。
- Note → Attach Source。
- Note → Queue Wiki Refresh。
- Discover → Save/Import Source。
- Review suggestion → accept / dismiss / apply。
- Wiki suggestion → queue / apply state transition。
- Agent output → Save as Note。
- Home card → expected route / state。
- System Job failed item → listed and inspectable。
- Search result includes match explanation。

测试建议：

- 后端优先补 API / service 单元测试。
- 前端如果没有成熟测试框架，不在 Phase 5 强行引入大型 E2E；可先把类型、API client 和路由 state 逻辑保持简单可测。
- 继续用 `npm --prefix web run build` 作为前端类型/构建门槛。

## Complete 工作包

### 重复内容提示

- Source import 时提示 URL / title / normalized content 相似项。
- Discovery keep/import 时提示可能已有 Source。
- Note 创建时提示可能已有同源 Note。
- 合并只做建议，不自动执行。

### 过期中间产物清理

- Connector cache：过期后可 purge。
- Discovery items：old dismissed / ignored 可 archive。
- Review suggestions：长期 stale 可 bulk dismiss。
- Agent run events：可按保留策略压缩或归档。

### Wiki / Memory 长期维护

- Wiki 显示 last refreshed、evidence count、pending refresh suggestions。
- Memory 显示 last touched、source evidence、pending review。
- 缺 evidence 的长期知识对象进入 review，而不是静默保留。

### 维护者 health snapshot

展示：

```text
Failed jobs
Stuck sources
Pending embeddings
Stale discoveries
Pending reviews
Wiki refresh backlog
Agent run failures
Missing references
```

入口建议放在 `Settings > System` 或 `Settings > Advanced`。

## 前端实现方案

### MVP：轻量组件与页面局部改造

不新增复杂状态管理库。先用：

```ts
type UserFacingStatus =
  | "ready"
  | "waiting"
  | "needs_review"
  | "failed"
  | "stale"
  | "archived";

interface StatusPresentation {
  label: string;
  tone: "default" | "muted" | "success" | "warning" | "danger";
  description?: string;
}
```

建议集中到：

```text
web/src/lib/status.ts
web/src/components/StatusBadge.tsx
web/src/components/StateMessage.tsx
```

页面只消费统一文案，不各自拼状态字符串。

### Complete：可靠性 dashboard

如果 Settings 中 System Jobs 与 Health snapshot 信息增长，再抽成：

```text
web/src/pages/SystemHealthPage.tsx
GET /system/health
```

但这不是 MVP。

## 后端实现方案

### MVP：复用现有 API

优先在现有 API 响应中补：

- `status`。
- `status_reason`。
- `last_error`。
- `next_actions`。
- `related_object`。
- `created_at / updated_at / finished_at`。

避免新建大而全的 reliability service。

### Complete：统一 health summary

当 Home / Settings 多处重复聚合失败状态时，再新增：

```text
GET /system/health
```

返回少量高层摘要，不替代具体对象 API。

## ChatPage / Agent 改造清单

| 区域 | 改造内容 | 优先级 |
| --- | --- | --- |
| Streaming | 区分 stopped / failed / completed | P0 |
| Retry | retry 保留 workflow prompt 与上下文 | P0 |
| Save actions | 保存失败展示明确原因 | P0 |
| References | 引用缺失或不完整时提示 | P1 |
| Workflow output | 检查 required sections 是否齐全 | P1 |
| Recent workflow | 从已有 session rerun | P2 |

## System Jobs 改造清单

| 区域 | 改造内容 | 优先级 |
| --- | --- | --- |
| List | status / kind / target / time / last error | P0 |
| Filters | failed / running / queued / completed | P0 |
| Detail | raw payload / traceback / related object | P1 |
| Actions | retry / archive / open related object | P1 |
| Home | failed/stuck top items | P0 |
| Health snapshot | aggregate counters | P2 |

## Search 改造清单

| 区域 | 改造内容 | 优先级 |
| --- | --- | --- |
| Result card | type badge + match reason | P0 |
| Snippet | highlight or show evidence text | P0 |
| Actions | Open / Ask Agent / Queue Wiki Refresh | P1 |
| Empty state | query suggestions + Research Topic workflow | P1 |
| Backend | return explanation-friendly fields | P1 |

## 与 Phase 1-4 的衔接

### 来自 Phase 1

- 导航已经收敛到 Home / Knowledge / Review / Discover / Agent / Settings。
- Phase 5 不新增主入口，只优化这些入口内的可靠性反馈。

### 来自 Phase 2

- 对象转化路径已经变多，Phase 5 负责让每条路径失败可见、保存可确认、测试可覆盖。

### 来自 Phase 3

- Home 已成为下一步聚合入口，Phase 5 负责把 failed / stuck / stale 事项送到 Home，但不把 Home 变成完整运维面板。

### 来自 Phase 4

- Agent workflow 已模板化，Phase 5 负责验证 streaming、引用、保存、retry 和 rerun 的质量。

## 验收清单

### MVP 验收

- 用户能在 Home 或 Settings 看到关键失败任务。
- 失败项展示原因和下一步动作。
- Source / RSS / Discovery / Wiki Refresh 的主要失败状态有入口可查。
- Search result card 能说明结果类型和命中原因。
- Review / Discover / Wiki Refresh 队列项能 dismiss / archive 或明确跳转处理。
- Agent workflow streaming 失败、停止和保存失败有不同提示。
- 关键对象转化路径有后端测试覆盖。
- 前端构建通过。

### Complete 验收

- 支持 stale / duplicate / missing evidence 等长期维护提示。
- Settings 或 Advanced 中有 health snapshot。
- 可清理过期中间产物，不误删长期知识对象。
- Agent workflow 可从最近 session 可靠 rerun。
- 搜索空状态能引导到更好的查询或 Research Topic workflow。
- Wiki / Memory 维护状态可见。

## 风险与处理

- **把可靠性做成新功能膨胀**：只处理现有主路径的状态、错误、解释和测试，不新增低频能力。
- **Home 变成运维面板**：Home 只放少量需要用户处理的失败 / stuck 卡片，详情去 Settings / System Jobs。
- **错误信息吓到用户**：普通页面展示用户文案，raw details 默认折叠到 Advanced。
- **队列清理误删知识**：只 archive/dismiss 中间产物，不自动删除 Source / Note / Memory / Wiki 正文。
- **测试范围失控**：优先 API / service 测试和构建检查，不强行引入大型 E2E。
- **引用解释过度承诺**：用“available references / likely match / no explicit reference”这类谨慎文案。

## Phase 5 结束后的衔接

Phase 5 完成后，系统应进入维护节奏，而不是继续扩功能。

后续可以按季度或月度做：

- connector 质量巡检。
- wiki / memory stale review。
- search quality sample review。
- agent workflow output quality review。
- failed jobs 和过期队列清理。
- 用户实际使用路径的入口降噪。

如果之后要进入新阶段，优先考虑：

```text
质量度量、长期知识维护、搜索评估、Agent workflow 评估，而不是新增更多对象类型。
```
