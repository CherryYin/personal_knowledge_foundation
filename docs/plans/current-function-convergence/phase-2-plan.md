# Phase 2 计划：补齐对象之间的动作

Last updated: 2026-05-30

关联路线图：`docs/plans/current-function-convergence/roadmap.md`

Phase 2 的目标不是新建一套知识对象模型，而是在 Phase 1 已经收敛的入口之上，把现有 `Source / Note / Memory / Wiki / Review / Discover / Agent` 串成可操作的知识流。

一句话目标：

```text
用户能把外部候选、原始材料、整理笔记和 Agent 输出明确推进到下一个长期知识对象，并且每次写入都有清楚的结果和跳转。
```

## 设计原则

Phase 2 必须服从总路线图的约束：**补齐动作，不重做底层图谱，不自动把所有中间产物入库**。

本阶段遵循四条原则：

- **先闭环，再铺开**：先打通最小对象流，再补 Memory、Wiki、Review 的完整入口。
- **动作必须改变状态或明确跳转**：不做看起来能关联、实际没有持久结果的伪动作。
- **优先 suggestion，不直接覆盖长期知识**：Wiki、Memory、Review 这类高价值对象第一版以建议、候选、证据入口为主。
- **确认后写入**：涉及 durable state 的写入动作应可预览、可取消、结果可跳转。

避免这些误解：

- 不新增 `Inbox`、`KnowledgeItem` 或统一万能对象表。
- 不做复杂图谱可视化；相关对象先以列表、链接和动作区呈现。
- 不让 Discover 自动入库；只有用户 keep/save/import 后才成为 Source。
- 不让 Agent 自动沉淀所有输出；保存到 Note / Memory / Wiki / Review / Source 必须由用户触发。
- 不做“万能 Link”系统；所有关联动作必须说明数据写到哪里。

## 目标范围

### Phase 2 MVP 必做

MVP 只追求一条用户可感知、工程可验证的最小闭环：

```text
Discover -> Source -> Note -> Wiki refresh queue
Agent output -> Note 或 Source + Note
```

具体包括：

- Discover item 可以 `Import as Source`，成功后跳到 Source detail。
- Source detail 可以 `Create Note`，自动保留 `source_ids=[source.id]`。
- Note detail 可以 `Queue Wiki Refresh`，创建 Wiki refresh suggestion，提醒用户检查并更新可能受影响的 Wiki。
- Agent assistant 输出可以 `Save as Note` 和 `Save as Source + Note`。
- Source / Note / Discover / Agent 的 `Ask Agent` 可以携带统一 `object_ref` 上下文。

### Phase 2 Complete 补齐

在 MVP 闭环稳定后，再补齐 roadmap 要求的完整对象流：

- Source detail 增加 Memory 候选或证据入口。
- Note detail 增加 Source 管理、Memory 候选或证据入口。
- Memory detail 增加相关 Sources、Notes、Wiki 的入口。
- Wiki detail 增加从 Source / Note / Memory 进入 refresh queue 的入口。
- Discover item 增加 summarize、ask agent 等辅助动作。
- Review item 增加 approve、apply、dismiss、conditional snooze 等统一动作。
- Agent 输出扩展到 Memory / Wiki / Review 保存路径。

### 不做什么

- 不做复杂图谱可视化重构。
- 不做全自动入库策略。
- 不把所有中间产物都自动变成长期知识。
- 不重写 Action Agent 核心执行框架。
- 不把 Review、Discover、Home 合并成一个新队列。
- MVP 不做通用 `Link any object to any object`。

## 现状判断

### 已有可复用能力

- Source 已有详情页、chunk 查看、编辑、RSS enable/fetch、删除等基础能力。
- Note 已支持 `source_ids`，可作为 Source → Note 的主要落点。
- Wiki 已有 compile、from-memory、source/memory 关联、recompile suggestion 等能力；Phase 2 将其产品语义收敛为 Wiki refresh queue。
- Discover 已有 list/generate/web-search/feedback，`save` 可生成 Source。
- Review suggestions 已有 pending/accepted/rejected/dismissed/applied 状态流。
- Agent / knowledge 已有 `save-document` 和 `remember`，可作为保存输出的起点。

### 主要缺口

- 多数对象详情页缺少“下一步动作区”，用户需要自己跳转到其他页面。
- Source → Note、Note → Wiki refresh、Agent 输出 → durable object 的动作不够显性。
- Memory 和 Wiki 的相关 Sources / Notes / Wiki 入口不够完整。
- Discover 和 Review 的动作命名不统一，落点提示不够明确。
- Agent 输出保存动作覆盖不足，保存后缺少明确跳转和引用关系。

## 核心动作语义

### Wiki refresh queue 语义

Phase 2 需要先把现有 wiki recompile suggestion 的产品语义改清楚：

```text
有新材料可能影响某个 Wiki，系统提醒你检查并更新。
```

它不是自动更新，也不是已经生成好的 Wiki diff。

MVP 中 `Queue Wiki Refresh` 只做这些事：

- 创建一条 Wiki refresh suggestion。
- 记录触发来源：Source / Note / Memory。
- 展示 reason 和 evidence preview。
- 标记目标 Wiki `needs_recompile=true` 或进入待确认状态。
- 让用户跳到 Wiki 或 Wiki refresh queue 继续处理。

MVP 中它明确不做这些事：

- 不生成新的 Wiki 正文。
- 不覆盖 Wiki。
- 不代表用户已经应用了更新。
- 不提供内容 diff。

推荐 UI 文案：

| 旧语义 | Phase 2 文案 | 含义 |
| --- | --- | --- |
| Recompile Suggestions | Wiki Refresh Queue | 需要检查的 Wiki 更新提醒队列 |
| Suggest Wiki Update | Queue Wiki Refresh | 把新材料加入某个 Wiki 的待检查队列 |
| Accept | Mark Needs Update | 确认这个 Wiki 需要检查/更新 |
| Mark Applied | Mark Updated | 用户已经手动更新或确认无需继续提醒 |
| Reject | Dismiss | 这条新材料不影响该 Wiki |

真正的 `Draft Wiki Update`、内容 diff 和自动重写 Wiki 正文放到 Phase 4 Agent 工作流模板化，不塞进 Phase 2 MVP。

Phase 2 所有动作必须能回答四个问题：

```text
点击后创建什么？
点击后更新什么字段或状态？
成功后跳到哪里？
失败后用户怎么恢复？
```

### MVP 动作表

| 动作 | 出现场景 | 数据变化 | 成功结果 |
| --- | --- | --- | --- |
| `Import as Source` | Discover item | 调用 discovery save，创建或复用 Source，更新 discovery status/source_id | toast + `View Source` |
| `Create Note` | Source detail | 创建 Note，写入 `source_ids=[source.id]`，内容来自全文或当前 chunk 草稿 | toast + `View Note` |
| `Queue Wiki Refresh` | Note detail | 创建 wiki refresh suggestion，标记目标 Wiki 可能受新材料影响，不直接改 Wiki 正文 | toast + `View Refresh Queue` 或 `View Wiki` |
| `Save as Note` | Agent output | 创建 Note，内容来自 assistant message | toast + `View Note` |
| `Save as Source + Note` | Agent output | 创建 Source + Note，Note 关联 Source | toast + `View Source` / `View Note` |
| `Ask Agent` | Source / Note / Discover | 跳转 Agent，携带 `object_ref` 和 prompt seed，不写入 durable state | 打开 Agent draft |

### Complete 动作表

| 动作 | 出现场景 | 数据变化 | Phase 2 策略 |
| --- | --- | --- | --- |
| `Create Memory Candidate` | Source / Note / Agent | 创建待确认 memory candidate 或 review suggestion | 不直接污染 Memory |
| `Add Evidence to Memory` | Memory detail | 只有存在明确 relation model 时才写入关系 | 无 relation model 时只做相关搜索入口 |
| `Queue Wiki Refresh from Source/Note/Memory` | Wiki detail | 创建 refresh suggestion 或标记 `needs_recompile` | 不直接覆盖正文 |
| `Approve Review Item` | Review item | 标记为 accepted/approved，但不一定写入 | 文案避免叫 Accept |
| `Apply Review Item` | Review item | 写入目标对象并标记 applied | 必须有明确 target object |
| `Dismiss Review Item` | Review item | 标记 dismissed/rejected | 不删除对象 |
| `Snooze Review Item` | Review item | 需要正式 `snoozed_until` 字段或同等可过滤字段 | 没字段就不做 |

## 统一上下文协议

### object_ref

所有跨页面动作使用统一对象引用：

```ts
{
  object_type: "source" | "note" | "memory" | "wiki" | "discover" | "review" | "agent_message";
  object_id: string;
  title?: string;
  url?: string | null;
}
```

用途：

- `Ask Agent` 跳转时携带上下文。
- 保存动作成功后返回结果。
- 后续 Home / Today 可以统计最近被处理的对象。

### action_result

所有写入动作返回或在前端归一化为：

```ts
{
  object_type: "source" | "note" | "memory" | "wiki" | "review";
  object_id: string;
  title?: string;
  url: string;
  status: "created" | "updated" | "reused" | "queued";
}
```

## 分阶段实施计划

### P2.0 — MVP 动作协议和基础组件

目标：先把动作语义、上下文传递和结果反馈定下来，避免后续页面各做一套。

工作内容：

- 新增或整理前端通用组件：`ObjectActionsCard`、`ActionResultToast`、`AskAgentButton`。
- 定义 `object_ref` 和 `action_result` 前端类型。
- 统一 Ask Agent 的跳转格式，优先用 location state，必要时再加 query 参数。
- 给保存类动作统一成功反馈：toast + created/reused object link。
- 不新增后端模型；只补缺失的 frontend API client 方法。

验收标准：

- Source / Note / Discover / Chat 可以复用同一套动作反馈。
- Ask Agent 能从对象页带上下文进入 Agent draft。
- 保存类动作成功后都有明确跳转目标。

### P2.1 — Discover -> Source

目标：让 Discover 从候选池明确流向 Source，不和 Review 混淆。

工作内容：

- 将现有 keep/save/dismiss 文案收敛为：`Keep for later`、`Import as Source`、`Ignore`。
- `Import as Source` 复用现有 `feedback(action="save")`。
- 保存成功后展示 Source 跳转。
- `Ask Agent` 只带上下文，不自动保存。
- `Summarize` MVP 暂缓；Complete 阶段可走 Agent prompt。

验收标准：

- Discovery item 可以明确 import 为 Source。
- Ignore 不删除对象，只更新状态。
- Keep 后仍留在 Discover 的 kept 视图，不进入长期知识。

建议测试：

- `tests/test_discovery.py`：save/keep/dismiss 行为保持。
- 前端手动验证 Discover import 后跳转 Source。

### P2.2 — Source -> Note

目标：让 Source 成为知识流的可处理起点。

工作内容：

- 在 Source detail 增加 `Create Note` 主动作。
- 支持从全文或当前 chunk 生成 Note 草稿。
- 创建 Note 时自动填充 `source_ids=[source.id]`。
- 增加 `Ask Agent`，携带 source title、id、url 和可选 chunk。
- Memory 动作 MVP 暂缓，只保留 Complete 计划。

验收标准：

- Source 可以明确转为 Note。
- Source 上下文能一键带入 Agent。
- 创建后的 Note 能跳回原 Source。

建议测试：

- `tests/test_api_notes.py`：创建带 `source_ids` 的 Note。
- 前端手动验证 Source detail 创建 Note 成功路径。

### P2.3 — Note -> Wiki Refresh Queue

目标：让 Note 能把“可能影响某个 Wiki 的新材料”放入明确的 Wiki refresh queue，但不直接覆盖长期 Wiki 正文。

工作内容：

- 在 Note detail 展示已关联 Sources，并可跳转。
- 增加 `Attach Source` 的最小实现：通过 Note patch 更新 `source_ids`，不做通用 Link 系统。
- 增加 `Queue Wiki Refresh`，调用 wiki suggestion trigger_type=`note`。
- MVP 优先使用“选择 Wiki -> 创建 refresh suggestion”的确定性流程；自动匹配 Wiki 只作为后续增强。
- 增加 `Ask Agent`，携带 note title、id 和内容摘要。
- Memory 动作 MVP 暂缓，只保留 Complete 计划。

验收标准：

- Note 可以明确关联 Source。
- Note 可以创建 Wiki refresh suggestion 或进入 Wiki refresh queue。
- Refresh suggestion 成功后能跳到 Wiki refresh queue 或目标 Wiki。

建议测试：

- `tests/test_api_notes.py`：patch `source_ids` 保持兼容。
- `tests/test_api_wiki.py`：note trigger 创建 wiki suggestion。

### P2.4 — Agent output -> Durable Object MVP

目标：Agent 输出不再只停留在 Chat Session 中。

工作内容：

- 在 ChatPage 每条 assistant 输出旁增加 `Save` 动作组。
- MVP 只支持 `Save as Note` 和 `Save as Source + Note`。
- `Save as Source + Note` 可复用 `/knowledge/save-document`，但前端文案必须解释会同时创建 Source 和 Note。
- `Save as Note` 优先复用现有 notes API；如需要临时保存，可明确叫 `Save as Temporary Note`。
- 保存成功后返回并展示创建对象链接。
- `Save to Memory`、`Queue Wiki Refresh`、`Send to Review` 进入 Complete 阶段。

验收标准：

- Agent assistant 输出可以由用户手动保存为 durable object。
- 保存动作都需要用户点击确认。
- 保存后的对象能在对应页面找到。

建议测试：

- `tests/test_api_action.py`：不破坏 streaming/session。
- `tests/test_api_notes.py` 或新增 knowledge API 测试：保存输出创建对象。

### P2.5 — Memory / Wiki 相关对象入口

目标：让长期知识对象能看到自己的上下游证据和可更新入口。

工作内容：

- Memory detail 或 MemoryTree 选中节点面板增加相关 Sources、Notes、Wiki 入口。
- 如果没有可靠 relation model，先用相关搜索 / retriever 入口，不展示成“已关联”。
- Wiki detail 展示 Sources、Memories，并补齐 Notes 入口或“相关 Notes 搜索”。
- Wiki detail 增加 `Queue Refresh from Source / Note / Memory`。
- Memory detail 增加 `Queue Wiki Refresh`，调用 trigger_type=`memory`。

验收标准：

- Memory detail 能进入相关 Sources、Notes、Wiki。
- Wiki detail 能从 Source / Note / Memory 创建 refresh suggestion。
- 用户能区分“已关联证据”和“相关搜索结果”。

建议测试：

- `tests/test_memory_tree.py` 或 `tests/test_memory_edges.py`：不破坏现有 memory graph。
- `tests/test_api_wiki.py`：memory trigger 和 wiki source/memory relation。

### P2.6 — Review 状态和落点统一

目标：让 Review 成为“确认后写入 durable state”的统一处理台，而不是另一个杂物箱。

工作内容：

- 统一 review item 操作：`Approve`、`Apply`、`Dismiss`。
- `Approve` 表示用户同意建议，可能只更新 suggestion 状态。
- `Apply` 表示已经写入目标对象，必须有明确 target object。
- `Dismiss` 表示拒绝或忽略，不删除对象。
- `Snooze` 只有在存在正式 `snoozed_until` 或同等可过滤字段时实现；否则不做。
- `Link` 不做通用关系系统，只做具体落点动作，例如 `Apply to Wiki`、`Attach to Note`。
- 对 Wiki refresh suggestions 保持现有后端兼容：UI 的 `Mark Needs Update` 映射到 accepted，并使 `wiki.needs_recompile=true`；`Mark Updated` 映射到 applied，并使 `wiki.needs_recompile=false`。

验收标准：

- Review item approve/apply 后能明确落到现有知识对象或目标对象状态。
- Approve 和 Apply 语义不同，UI 文案不误导用户。
- Wiki refresh suggestion 的 Mark Needs Update / Mark Updated 映射不破坏现有 accepted/applied 后端流程。
- 没有正式 snooze 字段时，界面不出现 Snooze。

建议测试：

- `tests/test_review_suggestions.py`：approve/apply/dismiss 状态流和 reviewer_note。
- `tests/test_api_wiki.py`：Wiki refresh queue 的 Mark Needs Update / Mark Updated 映射后影响 wiki stale state。

### P2.7 — Agent 保存路径扩展

目标：在 Agent 保存 MVP 稳定后，补齐 roadmap 要求的 Memory / Wiki / Review 保存目标。

工作内容：

- `Create Memory Candidate`：保存为待确认 memory candidate 或 review suggestion，不直接污染 Memory。
- `Queue Wiki Refresh`：从 assistant output 创建 wiki refresh suggestion，不直接覆盖 Wiki 正文。
- `Send to Review`：只有存在明确 suggestion type 和目标落点时才开放。
- 如多个保存 API 调用过于分散，再考虑新增 `POST /agent-output/save` 统一封装。

验收标准：

- Agent 输出可以进入 Memory / Wiki / Review 的确认流程。
- 所有保存动作都需要用户确认。
- 保存后对象能在对应页面找到或在 Review 中处理。

## 推荐实现顺序

```text
P2.0 动作协议和基础组件
P2.1 Discover -> Source
P2.2 Source -> Note
P2.3 Note -> Wiki Refresh Queue
P2.4 Agent output -> Note / Source + Note
P2.5 Memory / Wiki 相关对象入口
P2.6 Review 状态和落点统一
P2.7 Agent 保存路径扩展
```

原因：

- 前四步形成最小闭环，能最快验证 Phase 2 是否真的让对象流动起来。
- Memory / Wiki / Review 的关系和状态语义更重，放在基础闭环稳定后更安全。
- Agent 保存先做最确定的 Note / Source + Note，再扩展到候选和 Review。

## API 设计建议

优先复用现有 API；只有明显缺口才新增 endpoint。

### MVP 可直接复用

- `PATCH /discovery/{item_id}/feedback`：keep/save/dismiss。
- `POST /notes`：创建 Note，可携带 `source_ids`。
- `PATCH /notes/{note_id}`：更新 Note 关联和内容。
- `POST /wiki/suggestions`：Note 触发 Wiki refresh suggestion。
- `POST /knowledge/save-document`：保存 Agent 文档输出为 Source + Note。

### Complete 可复用

- `POST /wiki/suggestions`：Source / Note / Memory 触发 Wiki refresh suggestion。
- `PATCH /wiki/suggestions/{suggestion_id}`：处理 Wiki refresh suggestion 状态；UI 的 Mark Needs Update / Mark Updated 需要映射到现有后端状态。
- `PATCH /review/suggestions/{suggestion_id}`：处理 Review suggestion 状态，UI 文案需要映射到现有后端状态。
- `POST /knowledge/remember`：如继续使用，文案必须明确是 temporary Note，不要叫 Memory。

### 可能新增

- `GET /memory/{node_id}/related`：返回相关 Sources、Notes、Wiki。
- `POST /memory/{node_id}/evidence`：只有存在明确 evidence/relation 语义时才新增。
- `POST /review/suggestions/{id}/snooze`：仅在有 `snoozed_until` 字段后新增。
- `POST /agent-output/save`：仅当 ChatPage 保存逻辑需要统一封装时新增。

## 前端页面改造清单

| 页面 | MVP 动作 | Complete 动作 | 优先级 |
| --- | --- | --- | --- |
| `web/src/pages/DiscoverPage.tsx` | Import as Source、Keep、Ignore、Ask Agent | Summarize | P0 |
| `web/src/pages/SourceDetailPage.tsx` | Create Note、Ask Agent | Create Memory Candidate、Queue Wiki Refresh | P0 |
| `web/src/pages/NoteDetailPage.tsx` | Linked Sources、Attach Source、Queue Wiki Refresh、Ask Agent | Create Memory Candidate | P0 |
| `web/src/pages/ChatPage.tsx` | Save as Note、Save as Source + Note | Memory / Wiki / Review save paths | P0 |
| `web/src/pages/WikiDetailPage.tsx` | none | Sources/Memories/Notes evidence、Queue Refresh from object、Ask Agent | P1 |
| `web/src/pages/MemoryTreePage.tsx` | none | Related Sources/Notes/Wiki、Queue Wiki Refresh、Ask Agent | P1 |
| `web/src/pages/ReviewPage.tsx` | none | Approve、Apply、Dismiss、conditional Snooze | P1 |
| `web/src/pages/ReviewSuggestionsPage.tsx` | none | Align wording and target object feedback | P1 |
| `web/src/pages/WikiSuggestionsPage.tsx` | none | Rename to Wiki Refresh Queue and align marked-needs-update/marked-updated wording | P1 |

## 文案规范

### Discover item

- `Keep for later`：保留候选，只进入 Discover kept 视图，不入库。
- `Import as Source`：创建或复用 Source。
- `Ignore`：不再推荐，不删除历史。

### Source detail

- 操作提示：`Turn this source into a note, or ask the agent to work with it.`
- 成功：`Created note from source.`

### Note detail

- 操作提示：`Attach sources or queue a wiki refresh if this note may affect stable knowledge.`
- 成功：`Wiki refresh queued.`

### Review item

- `Approve`：用户同意建议，但未必已经写入目标对象。
- `Apply`：已经写入目标对象。
- `Dismiss`：拒绝本条建议。
- `Snooze`：稍后再看；只有存在正式 snooze 支持时显示。

### Wiki refresh queue

- 页面标题：`Wiki Refresh Queue`。
- 页面说明：`New material may affect these wiki pages. Review the evidence, update the page if needed, then mark it updated.`
- `Mark Needs Update`：确认这条材料可能影响 Wiki，并保持/设置 `needs_recompile=true`。
- `Mark Updated`：用户已经手动更新或确认无需继续提醒，并清除对应 stale 状态。
- `Dismiss`：这条材料不影响该 Wiki。

### Agent output

MVP：

- `Save as Note`
- `Save as Source + Note`

Complete：

- `Create Memory Candidate`
- `Queue Wiki Refresh`
- `Send to Review`

## 数据和迁移判断

Phase 2 默认不新增统一大表，但允许为明确动作增加最小字段或关系表。

不新增：

- `InboxItem`
- `KnowledgeItem`
- 通用 object graph 表
- 通用 any-to-any link 系统

允许按需新增：

- Review `snoozed_until`：只有要正式支持 Snooze 才加。
- Memory evidence/relation：只有要展示“已关联证据”而不是“相关搜索结果”才加。
- Agent output save record：只有需要追踪已保存消息和重复保存状态才加。

如果发生迁移，应同步更新：

- `src/pkg/models/`
- `src/pkg/schemas/`
- `alembic/versions/`
- 对应 API 测试
- 本文档和 `AGENTS.md`

## 验收清单

### MVP 验收

- Discovery item 可以明确 import 为 Source，并能跳到 Source detail。
- Source detail 可以创建 Note，并自动保留 source 关联。
- Note detail 可以创建 Wiki refresh suggestion 或进入 Wiki refresh queue。
- Agent assistant 输出可以保存为 Note。
- Agent assistant 输出可以保存为 Source + Note。
- Ask Agent 可以从 Source / Note / Discover 携带对象上下文进入 Agent。
- 所有 MVP 写入动作成功后都有用户可见的结果和跳转。

### Complete 验收

- Source detail 可以触发 Memory 或 Wiki 后续动作。
- Note detail 可以管理关联 Sources，并触发 Memory 后续动作。
- Memory detail 可以进入相关 Sources、Notes、Wiki。
- Wiki detail 可以从 Source / Note / Memory 触发 refresh queue。
- Review item approve/apply 后能明确落到现有知识对象或目标对象状态。
- Agent assistant 输出可以进入 Memory / Wiki / Review 的确认流程。
- 用户能区分“已关联对象”和“相关搜索结果”。

## 风险与处理

- **动作太多导致页面拥挤**：MVP 每页只展示 1-2 个主动作，其余进入 Complete。
- **后端缺关系模型**：没有持久关系时只展示“相关搜索”，不叫“已关联”。
- **Memory 被污染**：第一版使用 `Create Memory Candidate`，不直接写 Memory node。
- **Agent 保存语义混乱**：MVP 只做 Note 和 Source + Note；Memory / Wiki / Review 走候选或 suggestion。
- **Review 和 Discover 混淆**：Discover 是候选，Review 是确认后改变 durable state；不要把普通 Discover item 默认塞进 Review。
- **Wiki 直接覆盖风险**：第一版优先 suggestion / needs_recompile，不直接覆盖正文。
- **Snooze 伪实现**：没有正式可过滤字段时不展示 Snooze。

## Phase 2 结束后的衔接

Phase 2 完成后，再进入 Phase 3：Home / Today 聚合页强化。

届时 Home 可以复用 Phase 2 产生的真实动作入口：

- 最近 import 的 Sources。
- 最近创建但未整理的 Notes。
- pending Review / Wiki refresh suggestions。
- kept 但未 import 的 Discover items。
- 最近 Agent 输出但未保存的内容。
- 失败或待处理的知识转化动作。
