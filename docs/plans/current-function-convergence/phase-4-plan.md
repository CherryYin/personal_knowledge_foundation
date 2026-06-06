# Phase 4 计划：Agent 工作流模板化

Last updated: 2026-06-01

关联路线图：`docs/plans/current-function-convergence/roadmap.md`

Phase 4 的目标不是让 Agent 增加更多工具，而是把现有 Agent 能力包装成稳定、可重复、可保存的常用知识工作流。

一句话目标：

```text
用户无需写复杂 prompt，也能用固定工作流完成总结、整理、研究、Wiki 更新、Memory 查找和计划制定。
```

## 设计原则

Phase 4 必须服从路线图约束：**不优先新增 Agent tools，不暴露工具名，不让 Agent 自动大规模写入长期知识**。

本阶段遵循五条原则：

- **模板先于工具**：先用固定 prompt、固定输出结构和现有工具跑稳定流程。
- **结果可保存**：每个工作流都明确结果能否保存到 Note、Source + Note、Wiki Refresh Queue、Review 或 Memory candidate。
- **写入需确认**：任何 durable state 写入都必须由用户点击保存或确认。
- **引用可追踪**：Agent 输出必须说明参考了哪些 Source、Note、Memory 或 Wiki。
- **入口简单**：用户看到的是任务名，不是工具名、skill 名或内部 profile 细节。

## 目标范围

### Phase 4 MVP 必做

在 Agent 页面增加 4 个最常用工作流入口：

```text
Summarize Source
Organize Recent Imports
Research Topic
Draft Wiki Refresh
```

每个入口必须具备：

- 固定 prompt 模板。
- 固定输出结构。
- 可选输入字段。
- 明确可保存目标。
- 不自动写入长期知识。

### Phase 4 Complete 补齐

在 MVP 稳定后，再补齐：

- Review Recent Knowledge。
- Find Related Memory。
- Reading / Organizing / Writing Plan。
- Continue From Home Today card。
- Workflow run history / rerun。
- Workflow-specific save affordances。

### 不做什么

- 不新增复杂 Agent tools。
- 不把工具名暴露给普通用户。
- 不让 Agent 自动批量创建 Notes、Memory、Wiki。
- 不做多 Agent 编排。
- 不做完整工作流引擎或 DAG。
- 不新增独立 workflow database，除非后续需要 run history。

## 现状判断

### 已有可复用能力

- `web/src/pages/ChatPage.tsx` 已是 Agent 主入口。
- ChatPage 已支持 `deepResearch` toggle、model/profile 选择、chat sessions、streaming steps、stop/retry。
- Phase 2 已补 Agent 输出保存到 Note / Source + Note。
- Phase 2 已补 Source / Note / Discover / Memory 跳转 Agent 时携带 `object_ref` 和 prompt seed。
- Action API 已支持 `/action/stream`、session persistence、profile/model selection。
- Action Agent 已有搜索知识库、读取资料、写入知识、文档处理等工具能力。
- Skills 已存在，可作为高级扩展，但 Phase 4 MVP 不依赖新增 skill。

### 主要缺口

- ChatPage 仍要求用户自己写复杂 prompt。
- Agent 输出结构不稳定，不同用户输入会产生不同格式。
- 工作流没有明确“用哪些上下文 / 产物保存到哪里”。
- Phase 2 的保存按钮是通用保存，不知道当前输出属于总结、研究、Wiki refresh 还是计划。
- 用户看不到“常用知识任务”的快捷入口。

## 工作流信息架构

Agent 页面推荐新增一个 `Workflows` 区域，放在输入框上方或空会话引导区内。

结构：

```text
Workflow Card
- Name
- One-line use case
- Required input
- Output structure preview
- Save target
- Start button
```

MVP 卡片数量控制在 4 个，避免 Agent 首页变成模板市场。

## MVP 工作流定义

### 1. Summarize Source

用途：总结当前或指定 Source。

输入：

- `source_id` 或从 Source detail 带入的 `object_ref`。
- 可选：用户关注点。

Prompt 模板：

```text
You are summarizing a saved source for durable personal knowledge.
Use the provided source context and search/read tools if needed.
Do not invent facts. Cite referenced Source/Note IDs when available.

Output exactly these sections:

## Summary
## Key Ideas
## Related Knowledge
## Questions
## Recommended Actions
## Save Recommendation
```

输出结构：阅读类。

保存目标：

- `Save as Note`。
- `Save as Source + Note` 仅当输出是完整生成文档时显示。
- `Queue Wiki Refresh` 可在 Complete 阶段补。

### 2. Organize Recent Imports

用途：整理最近导入但还未沉淀的 Sources / Notes。

输入：

- 默认最近 7 天 imported Sources。
- 可选：主题过滤词。

Prompt 模板：

```text
Organize recently imported knowledge items.
Group related sources/notes into topics.
Identify duplicates, missing notes, and wiki refresh candidates.
Do not write anything automatically.

Output exactly these sections:

## Clustered Topics
## Duplicates
## Suggested Links
## Suggested Updates
## Changes To Apply
```

输出结构：整理类。

保存目标：

- `Save as Note`。
- `Send to Review` Complete 阶段再做。
- `Queue Wiki Refresh` Complete 阶段再做。

### 3. Research Topic

用途：基于已有知识和可选 web/search 能力研究一个主题。

输入：

- 必填：research question。
- 可选：scope、depth、whether to use web。

Prompt 模板：

```text
Research this topic using my existing knowledge first.
If web search is available and requested, use it for gaps.
Separate existing knowledge from new findings.
Cite Source/Note/Wiki/Memory references when available.
Do not save automatically.

Output exactly these sections:

## Question
## Existing Knowledge
## New Findings
## Evidence
## Open Questions
## Suggested Next Steps
```

输出结构：研究类。

保存目标：

- `Save as Note`。
- `Save as Source + Note` when it is a report.

### 4. Draft Wiki Refresh

用途：从 Wiki Refresh Queue 或指定 Wiki 生成更新草稿。

输入：

- `wiki_id` 或 Wiki refresh suggestion。
- 可选：source/note/memory trigger。

Prompt 模板：

```text
Draft a wiki refresh proposal.
The existing wiki is stable knowledge; do not overwrite it.
Use new source/note/memory evidence to propose changes.
Separate proposed changes from the current wiki content.

Output exactly these sections:

## Current Wiki Summary
## New Evidence
## Proposed Updates
## Open Questions
## Suggested Diff
## Apply Recommendation
```

输出结构：Wiki 更新草稿。

保存目标：

- `Save as Note`。
- `Queue Wiki Refresh` if not already queued.
- Direct `Apply to Wiki` 不进 MVP；后续必须有用户 diff 确认。

## Complete 工作流定义

### Review Recent Knowledge

输出结构：

```text
## Recently Added
## Needs Review
## Potential Duplicates
## Wiki Refresh Candidates
## Recommended Actions
```

保存目标：Save as Note / Send to Review。

### Find Related Memory

输出结构：

```text
## Query
## Related Memory
## Evidence
## Gaps
## Suggested Memory Updates
```

保存目标：Create Memory Candidate / Save as Note。

### Reading / Organizing / Writing Plan

输出结构：计划类：

```text
## Goal
## Context
## Today
## This Week
## Risks
## Follow-ups
```

保存目标：Save as Note / Calendar follow-ups later。

## 前端实现方案

### MVP：前端模板驱动

Phase 4 MVP 先在前端定义 workflow catalog：

```ts
interface AgentWorkflowTemplate {
  id: string;
  title: string;
  description: string;
  promptTemplate: string;
  outputSections: string[];
  saveTargets: Array<"note" | "source_note" | "wiki_refresh" | "review" | "memory_candidate">;
  requiredInput?: string;
}
```

工作流点击后：

1. 打开一个轻量表单或直接填充 prompt。
2. 将模板渲染到 ChatPage input。
3. 用户仍可编辑 prompt。
4. 用户点击 Send 后走现有 `/action/stream`。
5. 输出后使用 Phase 2 保存按钮。

不新增后端 API。

### Complete：后端模板 registry

如果模板需要跨设备、profile 或权限复用，再新增：

```text
GET /agent/workflows
POST /agent/workflows/{id}/start
```

但这不是 MVP。

## ChatPage 改造清单

| 区域 | 改造内容 | 优先级 |
| --- | --- | --- |
| Empty state | 展示 4 个 workflow cards | P0 |
| Input area | 增加 selected workflow chip | P0 |
| Prompt seed | workflow 点击后填入模板 prompt | P0 |
| Existing object_ref | Source/Note/Discover/Home 带入上下文时推荐对应 workflow | P0 |
| Message actions | 保留 Save as Note / Save as Source + Note | P0 |
| Output guidance | 在 prompt 中强制固定 markdown sections | P0 |
| Workflow history | 记录最近使用的 workflow | P2 |

## 与 Phase 2 / Phase 3 的衔接

### 来自 Phase 2

- Source detail 的 `Ask Agent` 默认推荐 `Summarize Source`。
- Note detail 的 `Ask Agent` 默认推荐 `Organize Recent Imports` 或 `Draft Wiki Refresh`。
- Discover item 的 `Ask Agent` 默认推荐 `Research Topic`。
- Wiki Refresh Queue 进入 Agent 时默认推荐 `Draft Wiki Refresh`。

### 来自 Phase 3

- Home 的 recent Source 卡片可进入 `Summarize Source`。
- Home 的 Wiki Refresh Queue 卡片可进入 `Draft Wiki Refresh`。
- Home 的 kept Discoveries 可进入 `Research Topic`。
- Home 的 recent Agent sessions 可继续已有对话。

## 保存策略

Phase 4 不新增自动写入策略。

| 工作流 | 默认保存 | 可选保存 | 不做 |
| --- | --- | --- | --- |
| Summarize Source | Save as Note | Save as Source + Note | 自动创建 Memory |
| Organize Recent Imports | Save as Note | Send to Review later | 自动批量 link |
| Research Topic | Save as Note | Save as Source + Note | 自动 import web findings |
| Draft Wiki Refresh | Save as Note | Queue Wiki Refresh | 直接覆盖 Wiki |
| Find Related Memory | Save as Note | Create Memory Candidate | 直接写 active Memory |
| Plan | Save as Note | Calendar later | 自动创建任务系统 |

## 验收清单

### MVP 验收

- Agent 页面展示 4 个固定 workflow cards。
- 点击 workflow 后能生成可编辑 prompt。
- 每个 workflow 输出结构稳定。
- Source/Note/Discover 带来的 prompt seed 可以与 workflow 模板结合。
- Agent 输出仍可保存为 Note 或 Source + Note。
- 工作流 prompt 明确要求引用 Source/Note/Memory/Wiki。
- 不发生自动写入 durable state。

### Complete 验收

- 支持 7 个 roadmap 工作流入口。
- Home / Source / Note / Discover / Wiki Refresh 可以带上下文启动合适 workflow。
- Draft Wiki Refresh 能产出稳定的 Proposed Updates / Suggested Diff。
- Find Related Memory 能说明相关 Memory 和证据来源。
- 结果保存到 Review / Memory candidate 时需要用户确认。

## 风险与处理

- **模板太多导致选择困难**：MVP 只放 4 个主工作流，其余放 More 或后续。
- **输出仍不稳定**：在 prompt 中强制 “Output exactly these sections”。
- **用户以为会自动保存**：卡片和 prompt 都写明 “Do not save automatically”。
- **Wiki 草稿被误认为已应用**：使用 `Draft Wiki Refresh`，不叫 `Update Wiki`。
- **工具名泄漏**：UI 只展示任务名；工具使用只在 prompt 内自然描述。
- **重复造 workflow 系统**：MVP 只做前端 catalog，不加数据库。

## Phase 4 结束后的衔接

Phase 4 完成后，进入 Phase 5：可靠性、质量与维护。

Phase 5 可以重点验证：

- workflow streaming 失败如何恢复。
- workflow 输出引用是否可靠。
- 保存失败如何提示。
- Agent 长任务如何显示进度。
- 同一 workflow 多次运行是否结构稳定。
