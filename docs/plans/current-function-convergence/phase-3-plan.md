# Phase 3 计划：Home / Today 聚合页强化

Last updated: 2026-06-01

关联路线图：`docs/plans/current-function-convergence/roadmap.md`

Phase 3 的目标不是再做一个 Dashboard，而是把 Phase 1 的入口收敛和 Phase 2 的对象动作聚合到 Home，让用户打开系统后立刻知道今天该处理什么。

一句话目标：

```text
Home 只展示可行动的下一步：新增、待确认、失败、最近生成、值得继续整理。
```

## 设计原则

Phase 3 必须服从路线图约束：**只用简单规则聚合现有数据，不做复杂推荐算法，不新增每日任务系统，不把 Home 做成大而全统计页**。

本阶段遵循四条原则：

- **行动优先**：每张卡片都必须能跳到已有页面继续处理。
- **少即是多**：Home 展示有限数量的高价值事项，不展示纯统计噪音。
- **复用 Phase 2 动作**：Home 不重新发明处理流，只把用户带到 Source、Note、Review、Discover、Wiki Refresh、Agent 等已有入口。
- **规则透明**：第一版只用时间、状态、失败、未确认、最近使用等简单规则。

## 目标范围

### Phase 3 MVP 必做

Home 至少覆盖四类真实数据：

```text
新增
待处理
失败
最近生成
```

具体包括：

- 最近新增 Sources。
- 最近新增 Notes。
- pending Review suggestions。
- pending Wiki Refresh items。
- kept / recommended Discover items。
- 最近 Agent sessions。
- failed / pending System Jobs 或处理失败 Sources。

### Phase 3 Complete 补齐

在 MVP 能稳定行动后，再补齐：

- 最近 Memory updates。
- 可能值得继续整理的 Wiki / Memory。
- 最近被 Agent 使用的知识对象。
- 最近 import 但还没有 Note 的 Sources。
- 最近 Agent 输出但未保存的内容。

### 不做什么

- 不做复杂个性化推荐算法。
- 不新增 `DailyTask` / `TodayItem` 数据表。
- 不新增新的 Inbox 心智。
- 不让 Home 承担 Review、Discover、Knowledge 的完整列表职责。
- 不展示无法点击处理的纯统计项。

## 现状判断

### 已有可复用能力

当前 Home 已有基础雏形：

- `web/src/pages/HomePage.tsx` 已使用 `knowledgeApi.dashboard()` 展示总体 counts。
- 已展示 reminders、pending wiki suggestions、reviewable sources。
- 已有跳转到 Chat、Review、Discover、Memory、Search、Wiki、Documents 等入口。

可直接复用的客户端能力：

- `sourcesApi.list()`：最近 Sources、reviewable Sources、failed/pending Sources。
- `notesApi.list()`：最近 Notes、pending_review Notes、recent generated Notes。
- `discoveryApi.list()`：recommended / kept Discovery items。
- `wikiApi.suggestions()`：Wiki Refresh Queue。
- `reviewApi.suggestions()`：通用 Review suggestions。
- `chatSessionsApi.list()`：最近 Agent sessions。
- `systemJobsApi.list()`：failed / pending jobs。
- `memoryApi.list()`：最近 Memory updates 或 pending_review Memory。
- `knowledgeApi.dashboard()`：顶部简要 counts。

### 主要缺口

- Home 仍偏“入口 + 统计”，下一步行动不够明确。
- 当前 Review 只覆盖 digest/wiki/source reviewable，不够统一。
- Discover kept/recommended 没有进入 Home 的“候选材料”提醒。
- failed jobs / failed sources 未作为风险事项出现。
- 最近 Agent sessions、recent Sources/Notes 没有形成“继续整理”动作。
- Wiki suggestion 需要跟 Phase 2 一样改成 Wiki Refresh Queue 语义。

## Home 信息架构

### 页面结构

Home 推荐分成 5 个区域，按优先级展示：

```text
1. Today Focus
2. Needs Review
3. New & Recent
4. Continue Working
5. System Attention
```

### 1. Today Focus

目的：用 3-5 个 action cards 告诉用户今天优先做什么。

来源规则：

- 有 failed jobs / failed sources：优先展示系统失败。
- 有 pending review / wiki refresh：展示待确认。
- 有 kept Discover items：展示候选材料可 import。
- 有最近新增 Source 但无 Note：展示可整理材料。
- 有最近 Agent sessions：展示可继续对话或保存输出。

卡片必须包含：

- 标题。
- 为什么出现。
- 数量或简短对象名。
- 主 CTA。
- 次 CTA 可选。

示例：

```text
3 wiki pages may need refresh
New notes or sources may affect stable knowledge.
[Open Wiki Refresh Queue]
```

### 2. Needs Review

聚合所有需要用户确认后才会改变 durable state 的内容。

包含：

- Digest review。
- Wiki Refresh Queue。
- Review suggestions。
- pending_review Notes。
- pending_review Memory。
- imported_reviewable Sources。

不包含：

- 普通 recommended Discover items。
- 普通最近 Sources / Notes。
- 纯统计 counts。

### 3. New & Recent

展示最近新增但还没有明显下一步的知识对象。

包含：

- 最近新增 Sources。
- 最近新增 Notes。
- 最近 import 的 Sources。
- 最近保存的 Agent 输出 Note / Source。

规则：

- 默认最近 24 小时。
- 如果 24 小时为空，可回退到最近 7 天。
- 每类最多 5 条。

### 4. Continue Working

展示用户可能想继续处理的上下文。

包含：

- 最近 Agent sessions。
- kept Discover items。
- needs_recompile Wiki pages。
- 最近 Memory updates。

规则：

- 最近 7 天。
- 只展示能跳转的 item。
- 不展示过期但无法处理的系统内部状态。

### 5. System Attention

展示需要用户注意的失败或阻塞。

包含：

- failed System Jobs。
- pending/running 太久的 System Jobs。
- failed Source processing。
- extraction/import/sync failures。

规则：

- failed 优先级高于 pending。
- 每条必须跳到 Source detail、System Jobs 或 Settings / Advanced。

## 规则定义

Phase 3 第一版只使用这些简单规则：

| 规则 | 定义 | 用途 |
| --- | --- | --- |
| 最近 24 小时新增 | `created_at` / `ingested_at` / `updated_at` 在 24h 内 | New & Recent |
| 最近 7 天未处理 | status pending/recommended/kept 且 updated_at 在 7d 内 | Needs Review / Continue Working |
| 处理失败 | status failed/error 或 metadata 中失败状态 | System Attention |
| 最近生成但未确认 | pending_review、wiki refresh pending、digest pending | Needs Review |
| 最近被 Agent 使用 | session updated_at 或 object usage metadata | Continue Working |
| 重要但未整理 | imported source without note、wiki needs_recompile、memory pending_review | Today Focus |

## 数据策略

### MVP 推荐：前端聚合

Phase 3 MVP 可以先在 Home 前端并发调用现有 API 聚合：

- 实现快。
- 不新增 schema。
- 便于验证哪些卡片真的有用。

缺点：

- 请求数量较多。
- 去重和排序逻辑分散在前端。

### Complete 推荐：后端聚合 endpoint

当 MVP 卡片稳定后，再新增：

```text
GET /home/today
```

返回结构：

```ts
interface TodayResponse {
  focus: TodayCard[];
  needs_review: TodayCard[];
  new_recent: TodayCard[];
  continue_working: TodayCard[];
  system_attention: TodayCard[];
  generated_at: string;
}

interface TodayCard {
  id: string;
  kind: "source" | "note" | "wiki_refresh" | "review" | "discover" | "memory" | "agent_session" | "system_job";
  title: string;
  description: string;
  reason: string;
  href: string;
  priority: "high" | "medium" | "low";
  timestamp?: string | null;
  count?: number;
}
```

后端 endpoint 只在这些条件满足时再做：

- Home 前端聚合已经验证有用。
- 请求数量明显影响首屏。
- 多页面需要复用 Today cards。
- 需要统一排序和去重。

## 分阶段实施计划

### P3.0 — Home 数据盘点和卡片协议

目标：定义 Home 只展示可行动卡片，不展示纯统计噪音。

工作内容：

- 盘点 Home 已有 API 调用和缺失数据源。
- 定义 `TodayCard` 前端类型。
- 定义统一卡片 UI：标题、原因、CTA、时间、priority。
- 保留现有 dashboard counts，但降级为摘要，不作为主要内容。

验收标准：

- Home 的每个模块都能解释“为什么我现在该处理它”。
- 所有卡片都有 `href`。

### P3.1 — Needs Review 聚合

目标：把需要确认的事项统一展示。

工作内容：

- Digest pending。
- Wiki Refresh Queue pending。
- Review suggestions pending。
- imported_reviewable Sources。
- pending_review Notes / Memory。

验收标准：

- Home 至少展示 3 类待确认事项。
- 每个事项能跳到对应 Review 或对象页面。
- Wiki 相关文案使用 `Wiki Refresh Queue`，不再叫 Recompile Suggestions。

建议文件：

- `web/src/pages/HomePage.tsx`
- `web/src/lib/api/review.ts`
- `web/src/lib/api/wiki.ts`
- `web/src/lib/api/memory.ts`

### P3.2 — New & Recent 聚合

目标：让最近进入系统的知识对象有明确下一步。

工作内容：

- 最近 Sources。
- 最近 Notes。
- 最近 import 的 Sources。
- 最近保存的 Agent output Notes / Sources。
- 对最近 Source 提供 `Create Note` 或跳 Source detail。
- 对最近 Note 提供 `Queue Wiki Refresh` 或跳 Note detail。

验收标准：

- Home 覆盖最近 Sources 和最近 Notes。
- 每条 recent item 都能跳到详情页继续 Phase 2 动作。

建议文件：

- `web/src/pages/HomePage.tsx`
- `web/src/lib/api/sources.ts`
- `web/src/lib/api/notes.ts`

### P3.3 — Discover / Continue Working 聚合

目标：让候选材料和最近会话成为可继续处理的入口。

工作内容：

- 展示 kept Discover items。
- 展示 top recommended Discover items。
- 展示最近 Agent sessions。
- 展示 needs_recompile Wiki pages。
- 每条提供明确 CTA：Import、Open Discover、Continue Chat、Open Wiki Refresh Queue。

验收标准：

- Home 至少展示一个 Discover 入口和一个 Agent session 入口。
- Discover items 不直接变成长期知识；仍跳转 Discover 处理。

建议文件：

- `web/src/pages/HomePage.tsx`
- `web/src/lib/api/discovery.ts`
- `web/src/lib/api/chat-sessions.ts`
- `web/src/lib/api/wiki.ts`

### P3.4 — System Attention 聚合

目标：把失败和阻塞状态从后台拉到用户可处理的位置。

工作内容：

- 展示 failed System Jobs。
- 展示 pending/running 太久的 System Jobs。
- 展示处理失败 Sources。
- 提供跳转到 System Jobs、Source detail 或 Settings / Advanced。

验收标准：

- Home 能展示至少一种失败状态。
- 失败卡片可以跳转到可处理页面。
- 没有失败时不展示空噪音，最多展示轻量 “All clear”。

建议文件：

- `web/src/pages/HomePage.tsx`
- `web/src/lib/api/system-jobs.ts`
- `web/src/lib/api/sources.ts`

### P3.5 — 排序、去重和空状态

目标：让 Home 真的像日常入口，而不是列表堆叠。

排序建议：

```text
failed > pending review > wiki refresh > kept discovery > recent source/note > recent agent session
```

去重规则：

- 同一个 Source 同时出现在 recent 和 failed：只放 System Attention。
- 同一个 Wiki 同时出现在 needs_recompile 和 pending refresh：优先显示 Wiki Refresh Queue。
- 同一个 Agent session 只显示一次。

空状态：

```text
All clear. Import something new, review kept discoveries, or ask the agent to continue a knowledge task.
```

验收标准：

- Home 首屏不超过 5 个主要 action cards。
- 同一个对象不会重复出现在多个高优先级区域。
- 空状态仍给出可行动入口。

## 前端改造清单

| 文件 | 改造内容 | 优先级 |
| --- | --- | --- |
| `web/src/pages/HomePage.tsx` | 核心 Today card 聚合和布局 | P0 |
| `web/src/lib/api/notes.ts` | 确认 list 支持 status/limit，必要时补排序参数 | P0 |
| `web/src/lib/api/sources.ts` | 确认 recent/review/failed 查询能力 | P0 |
| `web/src/lib/api/discovery.ts` | 读取 kept/recommended items | P0 |
| `web/src/lib/api/review.ts` | pending review suggestions | P0 |
| `web/src/lib/api/system-jobs.ts` | failed/pending jobs | P1 |
| `web/src/lib/api/chat-sessions.ts` | recent sessions | P1 |
| `src/pkg/api/home.py` | Complete 阶段可选后端聚合 endpoint | P2 |
| `src/pkg/schemas/home.py` | Complete 阶段 Today response schema | P2 |

## 文案规范

### 页面标题

```text
Today's Steward Desk
```

可保留现有标题，但副标题应更行动化：

```text
Start with what needs review, what recently changed, and what failed.
```

### 卡片文案

- `Needs Review`：需要用户确认才会改变长期知识。
- `Wiki Refresh Queue`：新材料可能影响稳定 Wiki。
- `New Sources`：最近进入系统、可整理成 Note 的材料。
- `Recent Notes`：最近保存、可继续沉淀到 Wiki / Memory 的笔记。
- `Kept Discoveries`：已保留但还未 import 的候选材料。
- `System Attention`：失败或阻塞的后台处理。

## 验收清单

### MVP 验收

- Home 至少覆盖新增、待处理、失败、最近生成四类真实数据。
- Home 上每张卡片都有明确 CTA 和跳转。
- Home 展示 pending Wiki Refresh Queue，而不是 Recompile Suggestions。
- Home 能展示最近 Sources 和 Notes。
- Home 能展示 pending Review / Digest / Wiki Refresh 事项。
- Home 能展示 kept or recommended Discover 入口。
- Home 能展示 failed jobs 或 failed sources；没有失败时不展示噪音。

### Complete 验收

- Home 展示最近 Memory updates。
- Home 展示最近 Agent sessions。
- Home 能提示可能值得继续整理的 Wiki / Memory。
- Home 对同一对象去重。
- Home 首屏不超过 5 个主要 action cards。
- 如果新增 `/home/today`，前后端 schema 和测试齐全。

## 风险与处理

- **Home 变成统计仪表盘**：counts 只做摘要，主内容必须是 action cards。
- **请求过多导致慢首屏**：MVP 先前端聚合；稳定后再做 `/home/today`。
- **Review / Discover 混淆**：Review 是确认后会改变长期状态，Discover 是候选材料池。
- **Wiki 语义倒退**：所有 Home 文案必须使用 `Wiki Refresh Queue`。
- **空状态无行动**：空状态必须提供 Import / Discover / Ask Agent 入口。
- **推荐算法过早复杂化**：只使用简单时间和状态规则，不做个性化排序。

## Phase 3 结束后的衔接

Phase 3 完成后，再进入 Phase 4：Agent 工作流模板化。

Phase 4 可以复用 Home 暴露出的高价值入口：

- 从 Home 的 recent Sources 启动“总结当前 Source”。
- 从 Home 的 Wiki Refresh Queue 启动“生成 Wiki update draft”。
- 从 Home 的 kept Discoveries 启动“研究候选材料”。
- 从 Home 的 recent Agent sessions 启动“继续整理最近对话”。
