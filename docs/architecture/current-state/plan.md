# 现状架构修改 Plan

Last updated: 2026-06-05

本文档基于以下材料综合形成：

- `docs/reference/system/concepts.md`
- `docs/reference/implementation/current-summary.md`
- `docs/plans/current-function-convergence/roadmap.md`
- `docs/plans/current-function-convergence/phase-4-plan.md`
- `docs/plans/current-function-convergence/phase-5-plan.md`
- `docs/plans/current-function-convergence/phase-6-plan.md`
- `docs/roadmaps/product/personal-knowledge-steward.md`
- `docs/roadmaps/risk/priority-matrix.md`
- `docs/roadmaps/risk/remediation-issues.md`
- `docs/plans/knowledge-asset-commercialization/implementation-plan.md`
- 当前后端/前端实现现状

目标不是推翻现有架构，而是：

```text
在现有 Sources / Notes / Memory / Wiki / Review / Discover / Agent 基础上，
先收紧对象边界、统一状态流转、补齐治理中间层，
再为后续知识资产生产与商业化留出清晰升级路径。
```

---

## 1. 结论先行

当前系统已经具备一条可工作的主链路：

```text
Input -> Evidence -> Memory/Wiki -> Agent/Discover/Review
```

但这条链路还存在几个结构性问题：

1. `Source` / `Note` 边界仍然偏模糊。
2. `Review` 是理念中心，但还不是统一架构中心。
3. `MemoryNode` 语义过宽，生命周期字段偏弱。
4. 各类总结能力分散，缺少统一中间层视角。
5. `Wiki` 已接近稳定层，但版本/修订/网络结构还不够硬。
6. `Agent` 已很强，但在知识生命周期中的角色仍不够收敛。
7. 当前架构更强于“知识沉淀”，弱于“知识生产”。
8. 商业化路线要求的 `Asset`、`Claim/Evidence`、`Readiness/Export` 还没有正式架构位置。

因此，当前阶段最合理的策略不是大重构，而是：

```text
先做“知识沉淀架构收敛”，
再在收敛后的稳定基座上增量叠加“知识生产架构”。
```

---

## 2. 当前架构问题总表

## 2.1 Input / Evidence 层问题

### 问题 A：`Source` / `Note` 边界不够硬

现状：

- `Source` 是外部导入材料与证据来源。
- `Note` 是用户表达、整理、阶段性知识。
- 但两者都能承载长文本、摘要、标签、嵌入、检索和后续总结。

影响：

- 用户心智容易混乱：什么该导入为 `Source`，什么该保留为 `Note`。
- Retrieval 会混淆“外部证据”和“用户解释”。
- 后续 Memory/Wiki 编译时难以区分“事实基础”和“用户加工”。

结论：

这是当前架构最优先需要收紧的边界之一。

### 问题 B：Evidence 层对象可追溯性有了，但缺少更强对象语义

现状：

- `Source`、`Note`、`ChatSession` 等对象存在。
- chunks / embeddings / metadata / derived_from 关系已具雏形。
- 但很多对象的“为什么存在”“该如何进入下一层”还主要依赖上层功能解释，而不是模型语义本身。

影响：

- 架构在实现层仍偏 feature-driven。
- 对象间流转更多是“做得到”，不是“应该这样流动”。

---

## 2.2 Review 层问题

### 问题 C：Review 分散在多个模块中，未形成统一治理中心

现状：

- connector import review
- digest review
- conversation memory pending review
- wiki recompile suggestion
- discovery keep/save/dismiss
- profile update suggestions

这些都属于 review，但没有统一 review object / queue / decision model。

影响：

- 用户看到的是多个待审入口，不是一条统一“待我判断”的主路径。
- 后端中 review 语义分散，不利于后续统一优先级、通知、统计、状态机。
- 自动生成内容的治理边界不够硬。

结论：

`Review` 需要从“多个功能中的待处理状态”升级成真正的中间层。

---

## 2.3 Summary / Compile 层问题

### 问题 D：总结能力很多，但没有统一 Summary 层

现状：

系统中已经存在：

- source-level summarization
- source batch memory
- daily summary
- rss summary
- topic compile
- wiki recompile suggestion
- agent 输出草稿

这些都在做材料压缩、概念归纳、上卷整理。

影响：

- “总结”是通用行为，但并未被正式建模为中间层。
- 很多功能各自生成文本，但这些文本的地位、可重算性、是否待审并不统一。
- Summary 和 Memory 的边界容易模糊。

结论：

当前不一定要立刻新建 summary 表，但必须先在架构上承认 Summary 是独立层。

---

## 2.4 Memory 层问题

### 问题 E：`MemoryNode` 承担过多语义

现状：

`MemoryNode` 同时承载：

- source memory
- batch memory
- topic memory
- conversation memory
- 以及更广泛的长期上下文语义

当前主要通过：

- `node_type`
- `level`
- `metadata`
- `derived_from_*`

来组合表达语义。

影响：

- 单表结构短期灵活，长期会越来越像“知识杂项容器”。
- 不同 family 的生命周期和治理要求并不相同。
- usage/stale/review 等关键语义还没有实体化到足够程度。

结论：

当前不必拆表，但必须尽快补足更硬的 family / status / lifecycle 语义。

### 问题 F：Memory 生命周期已经开始出现，但还不够系统化

现状：

- usage_count / last_used_at 等信息已有实现趋势。
- stale / duplicate / confidence / merged / archived 等文档中多次提到。
- 但整体仍未形成统一 lifecycle 体系。

影响：

- Memory 易累积，难治理。
- 后续检索排序、维护提醒、归档、升级 wiki 都会受到影响。

---

## 2.5 Wiki 层问题

### 问题 G：Wiki 已接近稳定层，但仍偏“稳定 Markdown 页面”而非真正 wiki

现状：

- 已有 wiki page、wiki recompile suggestion、memory evidence attachment 等能力。
- 但 revision、accept/reject、backlinks、links、aliases 还未形成正式完整体系。

影响：

- Wiki 的“稳定层”角色还不够硬。
- AI 生成更新与稳定内容之间的边界仍主要靠约定，而不是完备状态机。
- 页面之间的网络性不足，难以支撑更高层知识生产。

结论：

Wiki 当前应优先补“安全更新 + 页面网络”，而不是继续扩写页面本体能力。

### 问题 H：Wiki 和 Memory 的边界虽有方向，但仍可能互相侵蚀

现状：

- 文档中将 Wiki 定义为稳定、结构化、长期知识页。
- Memory 是系统长期上下文。
- 但实现层上两者都在承接“系统生成的高层文本”。

影响：

- 容易让某些 wiki 退化为高级 memory summary。
- 容易让某些 memory 变成未成文的 wiki page。

结论：

必须继续强化：

```text
Memory = 系统内部长期理解单元
Wiki = 稳定、可维护、面向长期阅读的知识页
```

---

## 2.6 Agent 层问题

### 问题 I：Agent 能力强，但架构角色不够收敛

现状：

- Agent 能搜索知识、读 Memory、读 Note/Source、生成文档、执行 workflow。
- Agent 还会注入 workspace profile，并记录 memory usage。

影响：

- 从工具能力看，Agent 很强。
- 但从架构角色看，Agent 仍偏“工具调用器 + 聊天入口”。
- 它尚未被清晰定义为“知识流水线中的协调者”。

结论：

后续需要让 Agent 明确围绕：

- 检索
- 汇总
- 提议
- 审核辅助
- 起草
- 回写轨迹

而不是持续横向扩工具集合。

### 问题 J：Workflow 已存在，但更像 prompt 模板系统，而非业务编排层

现状：

- 前端已有 `agent-workflows.ts` 之类模板目录。
- 用户可从上下文触发固定工作流。

影响：

- 这很适合提高使用效率。
- 但 workflow 当前更多是 prompt scaffolding，而不是知识生产/审核/发布的正式业务状态机。

结论：

后续应避免让 workflow 模板替代真正的业务架构。

---

## 2.7 商业化升级相关问题

### 问题 K：当前架构缺少 `Asset` 层

现状：

商业化计划明确提出首个一等对象应是：

```text
Source-Driven Blog Post
```

而当前系统的高层稳定对象主要是：

- Memory
- Wiki
- Document / exported file

影响：

- Blog draft、research brief、knowledge pack 暂无正式架构位置。
- 容易把“内容资产”误塞进 Wiki 或 Document。
- 无法形成清晰的 asset lifecycle、readiness、export、review 流程。

结论：

现阶段不一定马上开发 Asset，但必须在架构修改 plan 中预留位置。

### 问题 L：当前架构缺少 `Claim / Evidence` 精度层

现状：

- 目前系统强于 page-level provenance。
- 弱于 claim-level support。

影响：

- 对博客 MVP 影响有限。
- 对 research brief、付费资产、可信内容生产会成为结构性瓶颈。

结论：

Claim/Evidence 不一定是第一步开发项，但必须在 Wiki 稳定后进入下一阶段计划。

### 问题 M：当前架构缺少 `Readiness / Export / Delivery` 的正式位置

现状：

- 已有 `process_document` 和导出文件能力。
- 但导出仍偏“文件生成”，还不是“资产交付生命周期”。

影响：

- 后续商业化时，导出、发布、状态流转会缺少正式依附对象。
- 难形成发布前检查、版本管理、交付审计。

结论：

后续需要从“导出功能”升级为“资产交付层”。

---

## 3. 修改原则

本阶段不采用“新建所有新模型再重构全站”的做法。

采用以下原则：

### 原则 1：先收敛知识沉淀主链路

优先把以下主链路做顺：

```text
Input -> Evidence -> Review -> Summary/Compile -> Memory -> Wiki -> Agent Use
```

### 原则 2：先补边界和状态机，再补新功能

优先做：

- 对象语义收紧
- review 统一化
- lifecycle 硬字段化
- wiki 安全更新机制

不优先做：

- 新入口堆叠
- 大而全资产系统
- 复杂商业包装

### 原则 3：商业化能力按“升级路径”预埋，而不直接压进主链

采用渐进式升级：

```text
Knowledge Base
  -> Stable Memory/Wiki
  -> Blog Asset
  -> Claim/Evidence Upgrade
  -> Research Brief
  -> Export/Delivery
```

### 原则 4：产品收敛优先于对象膨胀

尽量避免当前阶段再新增过多用户可见的一等对象名称，先把已有对象的心智讲清楚。

---

## 4. 当前阶段建议架构

建议把当前正式架构收敛表达为：

```text
L0 Input
L1 Evidence
L2 Review
L2.5 Summary/Compile
L3 Memory
L4 Wiki
L5 Agent / Discover / Search / Writing
```

说明：

- `Summary/Compile` 当前先作为逻辑层，不一定立刻独立成数据库模型。
- `Agent / Discover / Search / Writing` 先仍视为消费与协同层。
- `Asset / Claim / Evidence / Export` 暂时作为下一阶段升级层，不强行塞进现有主架构。

这样做的原因：

- 与 `docs/reference/system/concepts.md` 兼容。
- 与现有功能收敛路线图兼容。
- 与商业化计划兼容，因为给未来升级留出了自然位置。

---

## 5. 分阶段修改计划

## Phase 1：收紧 Evidence 边界

目标：

```text
先让用户和系统都清楚：什么是 Source，什么是 Note。
```

行动：

1. 在架构文档与产品文案中统一命名：
   - `Source = 外部/导入证据`
   - `Note = 用户表达/整理/确认后的内容`
2. 检查 `Source -> Note`、`Agent -> Note`、`Digest -> Note` 等入口文案，减少语义混淆。
3. 为后续 retrieval / compile 明确区分 evidence-type 和 user-authored-type。
4. 保持现有表结构，先不做大迁移。

验收标准：

- 用户在产品层面能理解 `Source` 与 `Note` 的差别。
- 文档、页面说明、保存动作文案趋于一致。
- 后续 memory/wiki 编译逻辑可以显式区分 evidence 输入与 user-authored 输入。

## Phase 2：把 Review 升级为统一中间层

目标：

```text
让“待我判断的内容”成为真正的产品主路径与治理中心。
```

行动：

1. 统一 review item 的概念命名与状态集合。
2. 尽量复用现有 suggestion / review 数据结构，而不是立刻重做。
3. 在前端将待审内容尽可能收敛到统一 Review 入口。
4. 补“为什么进入 review”“可做什么动作”的统一解释。

验收标准：

- 用户能把 Review 理解为一个统一入口，而不是多个分散待办。
- 新生成的长期候选内容默认优先进入 review，而不是直达稳定层。

## Phase 3：承认并收敛 Summary/Compile 层

目标：

```text
把“各种总结”统一理解为中间层，而不是多个散落功能。
```

行动：

1. 文档中正式加入 `Summary/Compile` 逻辑层。
2. 梳理当前 source summary、rss summary、daily summary、topic compile、wiki recompile 的角色。
3. 约束：自动生成文本默认是 candidate，不是 durable knowledge。
4. 如果需要，后续再决定是否引入统一 summary model。

验收标准：

- 各种 summary 类功能都能被归入同一层解释。
- Summary 与 Memory 的边界更清晰。

## Phase 4：强化 Memory 语义与生命周期

目标：

```text
让 Memory 真正成为长期理解层，而不是汇总杂项层。
```

行动：

1. 为 `MemoryNode` 增加更硬的 family / status / lifecycle 字段。
2. 减少关键治理语义长期停留在 `metadata` 中。
3. 统一 usage / stale / duplicate / merge / archived 等状态解释。
4. 保持单表，但收紧合法 node family 和 level 组合。

验收标准：

- Memory 的状态和治理语义可被明确查询、排序、展示。
- conversation/personal/source/topic memory 的差异更清楚。

## Phase 5：把 Wiki 补成真正稳定层

目标：

```text
让 Wiki 成为安全更新、可维护、可链接的稳定知识层。
```

行动：

1. 优先引入 revision/draft/accepted/rejected 机制。
2. AI 更新默认进入 draft revision，而不是直接修改稳定内容。
3. 增加 wiki links / backlinks 的最小网络结构。
4. 强化 stale/refresh/evidence 状态展示。

验收标准：

- AI 不能静默覆盖稳定 wiki 内容。
- Wiki 页面之间可形成基本网络。
- Wiki 与 Memory 的边界更清晰。

## Phase 6：重新定义 Agent 在主链中的职责

目标：

```text
让 Agent 成为知识流水线协调者，而不是只会调很多工具的聊天体。
```

行动：

1. 明确 Agent 的主要职责：检索、汇总、提议、起草、辅助审核。
2. 将更多“写入长期层”的行为默认变成 draft/review-first。
3. Workflow 继续保留，但不承担核心业务状态机职责。
4. 强化 AgentRun / Review / Memory/Wiki 之间的追踪关系。

验收标准：

- Agent 输出更少直接落长期层，更多进入待审/草稿路径。
- 用户能理解 Agent 是“帮我流转知识流程”，而不是“自动替我决定”。

---

## 6. 下一阶段升级接口（先不立刻开发）

在上述六个阶段完成后，再进入下一个架构升级面：

### Upgrade A：Asset 层

新增正式内容资产对象：

- blog_post
- research_brief
- knowledge_pack
- consulting_report

### Upgrade B：Claim / Evidence 层

让长期高价值内容从 page-level provenance 升级到 claim-level support。

### Upgrade C：Readiness / Export / Delivery 层

让导出不再只是文件功能，而是资产生命周期的一部分。

这三层与商业化计划强相关，但都不建议在当前主链路尚未收敛时提前大规模实现。

---

## 7. 实施优先级

最高优先级：

1. `Source` / `Note` 边界收紧。
2. `Review` 统一化。
3. `MemoryNode` 生命周期字段补强。
4. Wiki revision/draft-first 更新机制。

中优先级：

1. Summary/Compile 逻辑层收敛。
2. Agent 角色与 workflow 定位收敛。
3. Wiki links/backlinks 最小网络。

后续优先级：

1. Asset 层。
2. Claim/Evidence。
3. Readiness/Export/Delivery。

---

## 8. 一句话策略

最后用一句话总结当前修改策略：

```text
先把“知识沉淀主链路”收紧成一个清晰、可治理、可维护的系统，
再把“知识生产与商业化能力”作为建立在其上的升级层逐步加上去。
```

