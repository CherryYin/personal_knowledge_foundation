# 现状架构修改 Progress / Closure

Last updated: 2026-06-06

本文档用于对 `docs/architecture/current-state/plan.md` 的执行情况做阶段性收口，说明：

- 哪些内容已经完成；
- 哪些内容只做了第一版/最小版；
- 哪些内容被明确延后；
- 当前是否已经具备进入 `docs/plans/knowledge-asset-commercialization/implementation-plan.md` 的条件。

---

## 1. 总体结论

`current-architecture-modification` **已经完成了主干收敛工作，但还没有做到文档意义上的 100% 全量完成**。

更准确地说：

```text
主链路收敛：已完成
深层治理与下一阶段升级接口：部分完成 / 明确延期
```

当前状态可以概括为：

- `Phase 1 ~ Phase 4`：已完成；
- `Phase 5`：已完成最小治理版；
- `Phase 6`：已完成第一版角色收敛，但未形成完整追踪闭环。

因此，这一轮工作可以视为：

```text
current-architecture-modification 已阶段性完成，
可以作为后续 knowledge-asset-commercialization implementation 的基座。
```

---

## 2. 本轮修改真正达成了什么

本轮不是在做“新架构重建”，而是在做“现有架构收敛”。

收敛后的主链路已经可以更清楚地表达为：

```text
Input -> Evidence -> Review -> Summary/Compile -> Memory -> Wiki -> Agent Use
```

与修改前相比，系统现在更明确地区分了：

- 什么是外部证据；
- 什么是用户表达；
- 什么是自动总结草稿；
- 什么是长期 Memory；
- 什么是稳定 Wiki；
- 什么内容应该先进入 review / draft，而不是直接写入长期层。

这意味着当前系统已经从“功能很多但边界偏松”，进入到“主链路已经基本成型、可继续往上叠生产层”的状态。

---

## 3. 分 Phase 完成情况

## Phase 1：收紧 Evidence 边界

### 状态

**已完成。**

### 已落地内容

- 统一了 `Source` / `Note` 的产品心智：
  - `Source = 外部/导入证据`
  - `Note = 用户表达/整理/确认后的内容`
- 调整了相关页面、入口和 workflow 文案，降低语义混淆。
- 在后端增加了针对 `Source` 的最小守卫，避免把明显的用户写作/整理内容错误地当成外部证据存入 `Source`。
- 对 schema 和接口语义做了补充说明，帮助后续 retrieval / compile 更清楚地区分 evidence 与 user-authored input。

### 结果

这一阶段已经把最关键的“证据 vs 用户表达”边界显著收紧，为后续 Memory / Wiki / Asset 体系打下了基础。

---

## Phase 2：把 Review 升级为统一中间层

### 状态

**已完成。**

### 已落地内容

- 统一了多个 review/suggestion 入口的文案与用户心智。
- 明确保留 `dismissed` 与 `rejected` 的语义差异，不再混用。
- 将 Wiki suggestion 状态冲突从数据库异常泄漏的 `500` 改为用户可理解的 `409 Conflict`。
- 前端 Review 相关页面可以更一致地展示状态与冲突原因。
- Review 已从“多个功能里的待处理状态”更接近“统一治理中间层”。

### 结果

这一阶段基本实现了：

```text
待我判断的内容 = 一个统一产品入口
```

虽然底层还没有收敛为单一 review model，但从产品语义和状态治理上，已经完成第一版统一。

---

## Phase 3：承认并收敛 Summary / Compile 层

### 状态

**已完成。**

### 已落地内容

- 正式把 `Summary / Compile` 作为一个逻辑中间层来表达。
- 对 source summary、rss summary、daily summary、topic compile、wiki compile 等能力进行了统一解释。
- 明确自动生成文本默认是：
  - draft
  - candidate
  - intermediate artifact
  - 而不是 durable knowledge。
- 为写作类 artifact / summary draft / wiki compiled 等输出增加了更明确的标签与页面解释。

### 结果

这一阶段的重要收获是：

```text
总结不再被误认为“已经沉淀好的知识”，
而是被放回到“待判断、待提升、待沉淀”的中间层。
```

这对后续资产生产尤其重要，因为 blog / brief / pack 之类的产物也会大量依赖这种中间层语义。

---

## Phase 4：强化 Memory 语义与生命周期

### 状态

**已完成。**

### 已落地内容

- 新增并接入了统一的 Memory lifecycle helper。
- 为 Memory 提供了更清楚的：
  - status
  - usage_count
  - last_used_at
  - stale
  - merged_into / merged_from
  - role / family
- 在前后端都统一展示了 Memory 的基础治理语义。
- 在不拆表的前提下，显著降低了 `MemoryNode` 作为“杂项容器”的失控风险。

### 结果

这一阶段完成后，Memory 已经更接近“长期理解层”，而不是“高层摘要杂物箱”。

虽然很多状态仍通过 helper + metadata 承载，而不是完全落到硬字段，但从收敛策略上，这已经是合理的一步。

---

## Phase 5：把 Wiki 补成真正稳定层

### 状态

**已完成最小治理版，但未做深。**

### 已落地内容

- 增加了 `draft / stable` 的最小角色表达。
- 增加了 Wiki compile origin 的基础表达。
- 对 stable wiki 直接编辑增加了警示与标记。
- 增加了 `clone as draft` 路径，让修改更符合 draft-first。
- 在 Wiki 建议和页面中加强了“先 draft、后稳定”的引导。

### 未完成内容

以下内容仍未正式完成：

- 完整的 `WikiRevision` / revision history 模型；
- 正式的 accepted / rejected revision workflow；
- wiki links / backlinks 的完整网络结构；
- 更强的 stale / refresh / evidence governance。

### 为什么没有继续深挖

这是**有意为之**。

因为当前产品里的 wiki 还不是最终的“真正可长期阅读的 wiki 内容层”，后续大概率还会改写其内容结构和呈现方式。在这种情况下，如果现在就大量投入 revision/backlink/network 的深层建设，投入产出比不高。

### 结果

因此，Phase 5 的结论不是“Wiki 已彻底成熟”，而是：

```text
Wiki 已具备最小稳定层治理能力，
足以支撑下一阶段，但不值得在当前版本继续深挖。
```

---

## Phase 6：重新定义 Agent 在主链中的职责

### 状态

**部分完成。**

### 已落地内容

- Agent workflow 文案与部分语义已经向以下定位收敛：
  - 检索
  - 汇总
  - 提议
  - 起草
  - 辅助审核
- 更多自动生成内容已被引导为 draft / candidate / review-first，而不是直接沉入长期层。
- 已经开始弱化“workflow 模板 = 业务状态机”的误解。

### 未完成内容

以下目标还没有完整实现：

- `AgentRun -> Review -> Memory/Wiki artifact` 的系统级追踪闭环；
- Agent 对长期知识流转的统一审计视图；
- 更清楚的“哪些 agent 输出能直接存，哪些只能进入 review/draft”的通用机制。

### 结果

这意味着 Agent 的“理念收敛”已经开始，但还没有彻底完成产品和数据结构层面的闭环。

因此，Phase 6 当前更适合被视为：

```text
方向已定，第一版已落地，完整收敛留待下一轮。
```

---

## 4. 哪些内容是明确延期的

以下内容并不是“忘了做”，而是被明确判断为**不应在这一轮继续展开**：

### 4.1 深度 Wiki 化

包括：

- WikiRevision 正式模型
- wiki backlinks / graph network
- alias / subject normalization
- 更强的 page governance

原因：当前 wiki 还不是最终形态，先做最小治理即可。

### 4.2 Asset / Claim / Export 正式层

包括：

- BlogPost / ResearchBrief / KnowledgePack 等正式 `Asset` 对象
- Claim / Evidence 精度层
- Readiness / Export / Delivery 生命周期

原因：这些属于下一阶段商业化主线，不应提前压进当前收敛工作里。

### 4.3 Agent 完整审计闭环

包括：

- agent 输出与 review item 的强绑定
- agent 输出与 wiki/memory 落点的全链路追踪
- 更系统的 run-to-artifact lineage

原因：这一层值得做，但已经超出“先把知识沉淀主链路收紧”的最小目标。

---

## 5. 现在是否可以进入 commercialization implementation

### 结论

**可以。**

前提是要用正确方式进入。

不是说：

```text
当前架构已经完美，因此可以无风险地直接堆商业化功能。
```

而是说：

```text
当前主链路已经足够清晰，
可以作为商业化实现的第一阶段基座。
```

### 为什么可以进入下一阶段

因为商业化实现最需要的几个基础前提，现在已经基本具备：

1. **Evidence 边界更清楚**
   - 有利于后续 asset 引用来源、构建支持链。

2. **Review 已成为更强中间层**
   - 有利于后续 blog draft / brief draft / export readiness 的治理。

3. **Summary / Compile 被降级为中间层而非稳定知识**
   - 有利于避免把自动生成内容直接包装成正式资产。

4. **Memory 与 Wiki 边界更清楚**
   - 有利于后续把资产层放在 Wiki 之上，而不是继续混塞在 Memory/Wiki 里。

5. **Wiki 已有最小 draft-first 能力**
   - 有利于未来继续延伸到 asset drafting / publishing。

### 需要注意的现实限制

进入下一阶段时，仍要明确以下限制：

- 当前 wiki 不是最终长期可读知识层，不宜成为商业资产的最终承载对象。
- 当前还没有 claim-level evidence，因此高可信内容生产仍需控制范围。
- Agent 的生产闭环仍不完整，因此第一批商业化实现宜以 service-first / workflow-light 的方式推进，而不是重度依赖 agent orchestration。

这与 `knowledge-asset-commercialization-implementation-plan` 的方向是兼容的。

---

## 6. 推荐的收口判断

因此，建议正式把当前工作的状态定义为：

```text
current-architecture-modification: phase-closure complete
```

更具体一点：

```text
- 主干收敛：完成
- 深挖治理：部分完成
- 商业化前置条件：已具备
- 深层 wiki / asset / claim / export：留待下一阶段
```

这比“还没做完，继续无限修”更合理，也比“已经全部完工”更准确。

---

## 7. 推荐下一步

当前最合理的下一步不是继续深挖当前 plan，而是转入：

```text
knowledge-asset-commercialization-implementation-plan
```

建议进入方式：

1. 先做最小 `Asset` 层；
2. 明确 blog draft 的对象位置与 review 流程；
3. 保持 service-first，而不是先做复杂 agent 编排；
4. 将 claim/evidence、readiness/export 作为后续升级层逐步加上。

---

## 8. 一句话收口

```text
这轮 current-architecture-modification 已经完成了“知识沉淀主链路收敛”的核心目标，
现在最合理的动作不是继续深挖旧链路，而是基于这个基座进入下一阶段的知识资产实现。
```
