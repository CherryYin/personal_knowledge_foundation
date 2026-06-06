# 信息输入 → 总结 → Memory → Wiki → Agent 正式架构

Last updated: 2026-06-05

本文档定义 Personal Knowledge Graph 中“信息输入 → 总结 → Memory → Wiki → Agent”的正式分层架构、对象边界、状态流转与实现约束。

目标不是单纯增加功能，而是让系统中的每一种知识形态都具备明确职责：

- 输入负责低摩擦采集。
- 总结负责压缩与提炼，但不直接冒充长期知识。
- Memory 负责沉淀可复用理解。
- Wiki 负责形成稳定、可维护、面向长期使用的知识页面。
- Agent 负责消费、协调、提议和回写，但不应绕过知识治理边界。

---

## 1. 总览

系统主链路应统一为：

```text
信息输入
  -> 证据入库
  -> 总结/提炼
  -> Review 决策
  -> Memory 沉淀
  -> Wiki 稳定化
  -> Agent/Search/Discovery 使用
```

更完整的实际形态：

```text
L0 Input
  Notes / Sources / Chat / RSS / GitHub / arXiv / Web / Files / Calendar

L1 Evidence
  Source / Note / ChatSession / CalendarReminder / Imported raw artifacts

L2 Summary
  Source Summary / Batch Summary / Daily Summary / RSS Summary / Draft synthesis

L2.5 Review
  Keep / Dismiss / Merge / Promote to Memory / Promote to Wiki / Update Profile

L3 Memory
  Source Memory / Topic Memory / Conversation Memory / Personal Memory / Project Memory

L4 Wiki
  Stable topic pages / curated knowledge pages / maintained long-form synthesis

L5 Agent
  Search / Read / Plan / Draft / Review suggestion / Memory use / Wiki use / Discovery
```

一句话定义：

```text
Evidence 保存事实，Summary 压缩材料，Memory 沉淀理解，Wiki 稳定表达，Agent 负责使用与治理协同。
```

---

## 2. 分层定义

## L0 输入层（Input Layer）

### 职责

把外部信息和用户输入低摩擦地带入系统。

### 典型输入

- 用户手写笔记
- 上传文档、Markdown、PDF、网页内容
- RSS 条目
- GitHub 仓库导入
- arXiv 论文导入
- Agent 对话
- 日历、提醒、日志
- 未来的浏览器收藏、邮件、IM、代码仓库等

### 设计原则

- 输入要简单、快速、可批量。
- 输入时不强迫用户做太多结构化决策。
- 输入对象默认不是知识结论。

### 边界

- 输入层不负责做长期知识承诺。
- 输入层可以附带元数据，但不应把“自动总结结果”直接当作稳定知识。

---

## L1 证据层（Evidence Layer）

### 职责

把原始或近原始材料以可追溯、可删除、可重编译的方式保存下来。

### 主要对象

- `Source`
- `Note`
- `ChatSession`
- `CalendarReminder`
- connector cache / import records
- source chunks / embeddings / note embeddings

### 正式定义

#### `Source`

表示“外部材料或导入材料的证据对象”。

适合放入 `Source` 的内容：

- 网页正文
- PDF / 文档抽取文本
- RSS 文章
- GitHub repo 元数据与 README
- arXiv 论文元数据与摘要/全文
- 任意外部来源的材料

`Source` 的关键语义：

- 它是证据，不是系统结论。
- 它强调来源、链接、抓取时间、元数据、可重抓取性。
- 它应支持分块、向量检索、证据回溯。

#### `Note`

表示“用户写下来的内容”。

适合放入 `Note` 的内容：

- 用户观察
- 读书笔记
- 想法草稿
- 任务上下文
- 对 Source 的摘录与个人理解

`Note` 的关键语义：

- 它是用户表达，不是外部证据本体。
- 它可以引用 `Source`，但不能替代 `Source` 的 provenance。
- 它允许更高主观性。

### 强边界要求

必须坚持：

```text
Source = 外部/导入证据
Note = 用户书写内容
```

不要把用户整理后的长文随意塞进 `Source`，也不要把外部网页正文长期只存在 `Note` 里。

---

## L2 总结层（Summary Layer）

### 职责

把证据压缩成可浏览、可筛选、可进一步晋升的中间产物。

### 典型产物

- source summary
- source batch summary
- daily summary
- rss summary
- conversation extraction draft
- topic synthesis draft
- wiki draft material

### 正式定义

Summary 是“中间理解产物”，不是最终长期知识。

它的作用是：

- 降低阅读成本
- 提供候选主题
- 提供 review 输入
- 为 memory compile 提供压缩材料

### 强约束

Summary 默认不等于长期知识，除非经过明确 review / promote。

### 设计原则

- 可以多种类型并存。
- 允许自动生成。
- 必须保留证据引用线索。
- 必须可丢弃、可重算。

### 当前实现映射

现有实现中属于 Summary 层的能力包括但不限于：

- `src/pkg/services/source_memory.py` 中的 source-level summarization 逻辑
- `src/pkg/services/daily_summarizer.py`
- `src/pkg/services/rss_summarizer.py`
- topic compile 之前的候选聚合
- wiki recompile suggestions 的草稿材料

### 架构建议

后续应把 Summary 视为独立层，而不是散落在各 service 里的“顺手生成文本”。

建议统一抽象出以下字段或对象语义：

- `summary_type`
- `source_ids` / `note_ids` / `chat_session_ids`
- `status`: `draft`, `review_pending`, `dismissed`, `promoted`
- `generated_by`: `llm`, `rule`, `hybrid`
- `superseded_by`

---

## L2.5 审核层（Review Layer）

### 职责

控制什么可以成为 durable knowledge。

### 为什么必须独立成层

如果没有统一 review，系统会快速生成大量 summary / memory / wiki draft，最后知识库会变成“自动生成文本堆积区”。

Review 层的作用是：

- 阻止低质量自动产物直接污染长期知识
- 让用户明确决定哪些内容值得沉淀
- 统一 Keep / Merge / Promote / Dismiss 等操作

### 统一动作

- `keep_as_evidence`
- `dismiss`
- `merge`
- `promote_to_memory`
- `promote_to_wiki`
- `update_profile`
- `archive`

### 统一约束

任何自动生成且打算进入长期层的对象，都应先处于以下之一：

- `review_pending`
- `user_confirmed`
- `rejected`

### 重点原则

```text
自动化可以提议，但不能默认代替知识治理决策。
```

---

## L3 记忆层（Memory Layer）

### 职责

把可复用、可跨任务调用的理解沉淀为系统长期工作记忆。

### 正式定义

Memory 不是原始材料，也不是最终发布页面。

Memory 是系统经过编译、归纳、组织后的“可复用理解单元”。

它应具备：

- 可检索
- 可引用证据
- 可追踪来源
- 可合并/拆分/失效
- 可支持 agent 推理与长期使用

### Memory 家族

建议明确区分以下 family：

- `knowledge`
  - source memory
  - topic memory
  - project memory
  - domain memory
- `conversation`
  - 从聊天中提取的长期上下文
- `personal`
  - 用户偏好、目标、风格、长期兴趣
- `operational`
  - 对系统运行有帮助的工作性记忆

### Memory 与 Summary 的区别

- Summary 是对材料的压缩结果。
- Memory 是被系统认可为“以后还值得反复拿出来用”的理解对象。

### Memory 与 Wiki 的区别

- Memory 面向系统内部使用、组织和推理。
- Wiki 面向稳定表达、长期维护和用户浏览。

### Memory 的结构要求

无论是否继续使用单表 `MemoryNode`，都建议把以下语义变成硬字段而不是主要依赖 `metadata`：

- `family`
- `status`: `active`, `pending_review`, `stale`, `archived`, `rejected`, `merged`
- `confidence_score`
- `last_used_at`
- `usage_count`
- `last_verified_at`
- `superseded_by`
- `review_decision`

### Memory 的内容要求

每个 Memory 应尽量包含：

- 标题
- 简短摘要
- 主体内容
- 证据指针
- 派生关系
- 置信度/状态
- 更新时间

### Memory 的核心能力

- compile from evidence
- merge duplicate memory
- detect stale memory
- detect contradictions
- promote to wiki
- serve agent retrieval

### Conversation Memory 的特别约束

Conversation Memory 只应保存以下内容：

- 稳定用户偏好
- 重复出现的长期目标
- 明确确认过的个人事实
- 持续性工作约束

不应保存：

- 一次性闲聊
- 短期上下文噪声
- 未确认的猜测性结论

---

## L4 Wiki 层（Wiki Layer）

### 职责

把成熟且值得长期维护的知识整理为稳定页面。

### 正式定义

Wiki 是“高置信、可维护、面向长期阅读与浏览”的知识页面。

### 适合进入 Wiki 的内容

- 稳定主题总结
- 项目知识页面
- 用户长期方法论
- 某领域沉淀后的结构化页面
- 经过 review 的专题综述

### 不适合直接进入 Wiki 的内容

- 刚导入的原始材料
- 自动生成但无人审阅的总结
- 尚未稳定的 topic memory
- 一次性对话结论

### Wiki 的关键属性

- 稳定表达
- 结构化章节
- 可维护
- 可标记过时
- 依赖 memory / evidence 但不等于它们

### Wiki 与 Memory 的关系

推荐采用单向治理模型：

```text
Evidence -> Summary -> Memory -> Wiki
```

可以允许 Wiki 反向触发“需要重新编译某些 memory”的建议，但不要让 Wiki 成为另一个 memory 容器。

### Wiki 的状态建议

- `draft`
- `review_pending`
- `stable`
- `stale`
- `archived`

---

## L5 Agent 层（Agent Layer）

### 职责

消费知识、协调流程、生成提议、辅助治理，而不是绕过治理边界直接制造长期事实。

### Agent 的正式角色

Agent 应是：

- evidence / memory / wiki 的使用者
- summary / review / compile 的协助者
- discovery / recommendation 的执行者
- 用户工作流的编排器

Agent 不应默认成为：

- 最终知识裁决者
- 无 review 的长期记忆写入者
- 无 provenance 的内容制造器

### Agent 的标准工作路径

```text
用户任务
  -> 搜索 Evidence / Memory / Wiki
  -> 阅读关键证据
  -> 形成回答或草稿
  -> 必要时提议创建 Summary / Memory / Wiki Draft
  -> 把 durable change 交给 Review 决策
```

### Agent 与各层的关系

#### Agent × Evidence

- 检索原始资料
- 引用证据
- 必要时回读完整内容

#### Agent × Summary

- 生成草稿总结
- 汇总候选主题
- 生成 review 提案

#### Agent × Memory

- 检索 memory
- 读取 memory
- 记录 memory usage
- 提议 merge / stale / promote

#### Agent × Wiki

- 查询稳定知识页
- 起草 wiki draft
- 提示 wiki stale
- 引用 wiki 作为高置信回答背景

### Agent 的治理约束

Agent 对 durable artifact 的写操作应遵循：

- 默认写入 draft / pending 区
- 显式记录来源对象
- 显式记录 run / action / trigger
- 允许用户审阅

---

## 3. 正式状态流转

推荐统一采用如下主状态机：

```text
Input Created
  -> Evidence Stored
  -> Summary Drafted
  -> Review Pending
  -> (Dismissed | Merged | Promoted to Memory | Promoted to Wiki Draft)
  -> Memory Active
  -> Wiki Stable
  -> (Stale | Archived | Recompiled)
```

对不同对象可裁剪，但不应破坏这个总方向。

---

## 4. 关键边界定义

## 4.1 Source vs Note

```text
Source = 外部材料证据
Note = 用户写下来的内容
```

判断规则：

- 来自外部世界、需要保留来源与抓取信息的，放 `Source`
- 来自用户本人表达、整理、思考、计划的，放 `Note`

## 4.2 Summary vs Memory

```text
Summary = 压缩材料
Memory = 可复用理解
```

判断规则：

- 可随时丢弃重算的，更像 Summary
- 需要被系统长期调用和维护的，才进入 Memory

## 4.3 Memory vs Wiki

```text
Memory = 系统内部知识组织单元
Wiki = 面向长期阅读的稳定页面
```

判断规则：

- 以检索、组合、推理为主，放 Memory
- 以稳定表达、长期浏览、人工维护为主，放 Wiki

## 4.4 Agent vs Knowledge Governance

```text
Agent 可以提议知识变更，但不应绕过 Review 成为最终裁决者。
```

---

## 5. 推荐实现约束

## 5.1 统一 artifact 元模型

未来建议所有中间/长期产物都能回答这几个问题：

- 它属于哪一层？
- 它由谁生成？
- 它基于哪些 evidence？
- 它当前是否待审？
- 它是否已被更高层产物吸收？
- 它是否已过时？

## 5.2 统一可追溯性要求

任何 Summary / Memory / Wiki Draft 都应保存：

- 来源对象 ID 列表
- 生成时间
- 生成方式
- 触发动作
- 上游对象版本线索

## 5.3 统一“自动生成默认非最终”原则

默认规则应是：

```text
所有自动生成内容默认是候选，不是最终稳定知识。
```

## 5.4 统一 lifecycle 管理

对 Memory 和 Wiki 至少应支持：

- stale detection
- usage tracking
- merge / supersede
- archive
- recompile suggestion

---

## 6. 与当前代码的映射

当前仓库中，以下模块分别大致对应本架构中的关键位置：

- 输入/证据入口
  - `src/pkg/api/sources.py`
  - `src/pkg/api/notes.py`
  - `src/pkg/api/action.py`
  - `src/pkg/services/sync_pipeline.py`
  - `src/pkg/services/web_extractor.py`
  - `src/pkg/services/web_directory.py`
  - `src/pkg/services/connectors.py`
  - `src/pkg/services/rss_fetcher.py`

- 总结/提炼
  - `src/pkg/services/source_memory.py`
  - `src/pkg/services/daily_summarizer.py`
  - `src/pkg/services/rss_summarizer.py`
  - `src/pkg/services/wiki_recompile.py`

- Memory
  - `src/pkg/models/memory.py`
  - `src/pkg/services/memory_tree.py`
  - `src/pkg/services/agent_memory.py`
  - `src/pkg/services/memory_edges.py`
  - `src/pkg/services/memory_retriever.py`
  - `src/pkg/services/source_memory.py`

- Wiki
  - `src/pkg/api/wiki.py`
  - `src/pkg/services/wiki_recompile.py`
  - `src/pkg/models/wiki.py`

- Agent
  - `src/pkg/services/action_agent.py`
  - `src/pkg/services/tools.py`
  - `src/pkg/services/tools_web.py`
  - `src/pkg/services/tools_document.py`
  - `web/src/lib/agent-workflows.ts`

---

## 7. 当前阶段最重要的收敛方向

基于本架构，接下来最重要的不是继续加更多 summary/memory 功能，而是做以下收敛：

1. 明确 `Source` / `Note` 的产品边界。
2. 把 Summary 明确为独立层，而不是多个 service 各自生成的“附带文本”。
3. 把 Review 变成统一治理入口。
4. 收紧 `MemoryNode` 语义，补足 family / status / lifecycle 字段。
5. 保持 `Memory -> Wiki` 的单向升级关系，避免两者重新混成一层。
6. 让 Agent 参与 knowledge governance，但不要绕过 governance。

---

## 8. 核心原则摘要

最后用几条最重要的原则收束：

```text
输入不是知识。
证据不是总结。
总结不是记忆。
记忆不是 wiki。
agent 不是最终裁决者。
```

以及：

```text
自动化负责提议，用户负责决定，系统负责追溯。
```

