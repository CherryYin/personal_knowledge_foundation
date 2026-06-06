# Agent / Tool / Code / Skill 架构

Last updated: 2026-06-06

本文档定义 Personal Knowledge Graph 中 Agent 相关能力的正式分层架构，回答以下问题：

- Agent 在系统中的正式角色是什么；
- Tool 应该承担什么职责；
- Code 和 Skill 分别属于什么层；
- 当前 active agent 与后续 blog agent / research agent 应如何分工；
- 为什么不应该把所有新功能持续堆进一个通用 Agent。

本文档的目标不是把现有实现一次性重构，而是先统一后续演进的架构心智与实现边界。

---

## 1. 结论先行

建议将 Agent 相关架构正式表达为四层：

```text
Agent
  -> Tool
    -> Code
    -> Skill
```

一句话定义：

```text
Agent 决定做什么，Tool 提供可调用能力，Code 负责硬执行，Skill 负责软策略。
```

这比把 Agent 直接理解为“会很多功能的聊天体”，或者把 Skill 直接当成 Tool，都更稳定。

---

## 2. 为什么需要这套分层

如果没有这套分层，系统很容易出现以下问题：

### 问题 A：把 Agent 变成万能入口

结果会是：

- 所有功能都堆到一个 Agent 上；
- 用户心智混乱，不知道它到底是知识助手、写作助手、研究助手还是发布助手；
- prompt、工具、业务流程、持久化动作混在一起；
- 后续很难做审计、权限、成本控制和角色扩展。

### 问题 B：把 Skill 当 Tool

结果会是：

- 一段 prompt 或 workflow 模板，被误当成正式能力接口；
- 输入输出边界不稳定；
- 难以复用、审计、测试和治理。

### 问题 C：把真正应该落在 Code 的逻辑塞进 Skill

结果会是：

- 关键业务逻辑埋在 prompt 里；
- review、asset、export、readiness 之类的状态无法可靠控制；
- 工程能力和智能行为无法清晰协作。

因此，需要明确：

```text
Agent 不直接等于能力实现，
Skill 也不直接等于系统能力。
```

---

## 3. 正式分层定义

## 3.1 Agent 层

### 定义

Agent 是：

```text
面向某类任务目标的智能执行角色。
```

它关心的是：

- 当前任务目标是什么；
- 当前上下文需要哪些能力；
- 应该调用哪些 Tool；
- 输出应该进入哪里；
- 什么时候停止；
- 什么时候进入 review / draft / asset 流程。

### Agent 不应直接承担的职责

Agent 不应直接承担：

- 底层数据访问细节；
- 复杂业务状态机本体；
- 持久化规则的唯一实现；
- 所有功能的统一超集角色。

### 正确心智

Agent 更像：

```text
任务协调者 / 智能操作角色
```

而不是：

```text
系统里所有能力的混合总入口
```

---

## 3.2 Tool 层

### 定义

Tool 是：

```text
Agent 可调用的标准能力接口。
```

它关心的是：

- 能力名称是什么；
- 输入输出是什么；
- 能做什么，不能做什么；
- 调用成本和副作用是什么；
- 是否允许某类 Agent 使用；
- 是否需要记录审计轨迹。

### Tool 的核心价值

Tool 的存在，是为了把：

```text
Agent 的任务决策
```

和：

```text
底层能力实现
```

解耦开来。

这样带来的好处包括：

- 不同 Agent 可以复用同一组 Tool；
- Code 可以持续重构，而不一定影响 Agent 心智；
- Skill 可以优化 Agent 的使用方式，而不需要改 Tool 边界；
- 权限、预算、审计都更容易挂在 Tool 这一层。

### Tool 的正式边界

Tool 应该是“能力接口”，而不是“任意 prompt 片段”。

例如：

- `search_sources`
- `read_note`
- `retrieve_memory`
- `search_wiki`
- `create_blog_draft`
- `attach_references`
- `export_markdown`

这些都适合成为 Tool。

而类似：

- “请尽量用更像 Paul Graham 的方式写作”
- “先总结再归纳再发散”
- “注意保留证据意识”

这些不应该是 Tool，它们更适合作为 Skill 或策略约束。

---

## 3.3 Code 层

### 定义

Code 是：

```text
真正执行系统能力的硬实现层。
```

包括但不限于：

- services
- retrievers
- exporters
- ingestion pipelines
- API handlers
- DB queries
- workflow/use-case services
- status / readiness / review logic

### Code 层负责什么

Code 层负责：

- 真正读写系统数据；
- 真正执行业务规则；
- 真正做状态流转；
- 真正调用模型、检索器、外部接口；
- 真正返回结构化结果。

### Code 不应依赖什么心智

Code 不应把关键规则隐式地依赖在：

- prompt wording
- 某个 agent profile 的偶然行为
- 某段 skill 文本是否被加载

也就是说，凡是涉及：

- 持久化
- review
- asset lifecycle
- export
- publishability
- evidence governance

的核心规则，都应该优先落在 Code 层，而不是藏在 Skill 里。

---

## 3.4 Skill 层

### 定义

Skill 是：

```text
指导 Agent 如何更好使用能力的任务策略与领域行为模板。
```

它主要解决的是：

- 任务应该如何拆解；
- 回答时要注意什么；
- 写作/研究/总结时优先关注什么；
- 某个领域中的常见结构与策略；
- 某类工作流的推荐顺序与注意事项。

### Skill 的典型内容

例如：

- source-based synthesis 的提示策略；
- blog drafting 的结构建议；
- evidence-aware writing 的注意事项；
- review assistant 的检查原则；
- 某种领域研究任务的惯用步骤。

### Skill 的正确定位

Skill 是：

```text
软策略层
```

不是：

```text
硬业务规则层
```

Skill 可以提升 Agent 表现，但不应该替代系统规则。

例如：

- Skill 可以说“生成 Blog Draft 时优先保留来源意识”；
- 但“是否允许导出”“是否进入 review”“是否能写入 Asset”不应只靠 Skill 决定。

---

## 4. 四层之间的关系

四层关系可以表达为：

```text
Agent 负责任务角色与决策
Tool 负责标准能力接口
Code 负责系统执行与状态控制
Skill 负责行为策略与任务引导
```

更完整一点：

```text
Agent
  选择和组织 Tool
Tool
  暴露稳定能力边界
Code
  实现能力与业务规则
Skill
  指导 Agent 如何使用 Tool 与组织任务
```

这里特别要注意：

- Skill 不直接取代 Tool；
- Tool 不直接等于 Code；
- Agent 不直接等于业务流程本体。

---

## 5. 当前系统中的推荐角色分工

## 5.1 当前 active agent 的角色

当前 active agent 的推荐正式定位是：

```text
日常知识助手
```

它主要负责：

- 日常知识查询；
- 搜索 sources / notes / memory / wiki；
- 阅读和理解已有知识；
- 做轻量总结、整理、提议；
- 做轻量辅助写作；
- 协助用户完成日常研究和知识使用任务。

它不应被继续演化成：

- 博客生产总编排器；
- 研究报告产线中枢；
- 所有资产生产流程的统一宿主。

原因不是它做不到，而是这样会破坏角色清晰度。

---

## 5.2 后续新增专用 Agent 的原则

当某一类能力满足以下条件时，可以考虑新增专用 Agent：

- 任务目标明显不同；
- 需要独特的工具组合；
- 需要独特的输出结构；
- 需要不同的 review / lifecycle；
- 需要不同的成本或模型策略；
- 用户进入时心智已经不是“日常问知识”。

也就是说，不是“每个功能都单独建 agent”，而是：

```text
每个职责域 / 产线 / 治理模型，可以有自己的 Agent。
```

---

## 5.3 推荐的 Agent 角色分层

当前及后续可以考虑的角色包括：

### `active agent`

定位：

```text
面向日常知识使用的通用助手
```

### `blog agent`

定位：

```text
面向 blog draft 生产、改写、补 references、发布前检查的专用助手
```

### `research agent`

定位：

```text
面向 research brief、论点组织、证据补链、结构化研究输出的专用助手
```

### 可选 `discovery agent`

定位：

```text
面向主题发现、趋势观察、候选材料筛选的专用助手
```

这样做的关键价值是：

- 让当前 active agent 保持轻；
- 让生产型能力有独立演化空间；
- 让不同 agent 使用不同 tool / skill / model / budget policy 成为自然设计。

---

## 6. 为什么“不同功能加不同 Agent”是合理但需要克制的

这个方向整体上是合理的，但要有边界。

合理之处在于：

- 角色更清楚；
- 任务更聚焦；
- 工具权限更容易控制；
- 预算和模型策略更容易隔离；
- 审计和 review 更容易挂接到特定产线。

但如果过度拆分，也会出现问题：

- Agent 太多；
- 用户入口太碎；
- 很多所谓新 Agent 其实只是 prompt 变体；
- 维护成本快速上升。

因此，推荐的原则是：

```text
按职责域拆 Agent，
不要按每一个页面或每一个按钮拆 Agent。
```

---

## 7. Tool 的设计原则

后续设计 Tool 时，建议遵循以下原则：

### 原则 1：Tool 要有稳定输入输出

Tool 不是一句自然语言能力描述，而应尽量有稳定、可理解、可约束的输入输出结构。

### 原则 2：Tool 要表达能力边界

Tool 要清楚说明：

- 它做什么；
- 不做什么；
- 是否有副作用；
- 是否会写入长期层；
- 是否需要 review。

### 原则 3：Tool 要能被多个 Agent 复用

如果一个 Tool 只能服务某个非常偶然的 prompt 说法，那它通常不是一个好的 Tool。

### 原则 4：关键业务能力优先落在 Tool + Code

涉及以下内容时，应优先做成正式 Tool / Code：

- 资产创建
- evidence 提取
- references 挂接
- readiness 检查
- export
- review 决策辅助

而不是只做一个“请模型帮我完成”的 Skill。

---

## 8. Skill 的设计原则

后续设计 Skill 时，建议遵循以下原则：

### 原则 1：Skill 描述任务策略，不替代系统规则

Skill 适合描述：

- 任务分解顺序；
- 输出结构建议；
- 写作风格建议；
- 证据意识提醒；
- review 时应注意的问题。

Skill 不适合承担：

- 是否允许写库；
- 是否允许导出；
- 是否进入某个生命周期状态；
- 是否算 ready_to_publish。

### 原则 2：Skill 应可被多个任务复用

好的 Skill 应该是跨多次任务、跨多个 Agent 仍然成立的行为模板，而不是一次性 prompt 草稿。

### 原则 3：Skill 应增强 Agent，而不是隐藏产品行为

用户应该理解系统为什么会做某件事，而不是因为某个 Skill 文本藏在后台里，系统就悄悄表现出某种规则。

---

## 9. 对知识资产商业化实施的直接影响

这套架构对后续 `knowledge-asset-commercialization-implementation-plan` 有直接影响。

最重要的约束包括：

### 9.1 Blog 生产链第一阶段应优先走 Tool / Code / Service

也就是说：

- `create_blog_draft`
- `attach_references`
- `check_asset_readiness`
- `export_markdown`

这类能力应优先做成：

```text
稳定 Tool + 可测试 Code
```

而不是仅做成一个 prompt workflow。

### 9.2 Blog Agent 可以存在，但不应抢占 active agent 的角色

也就是说：

- 当前 active agent 继续服务于日常知识任务；
- `blog agent` 是后续新增的专用角色；
- 它可以调用更偏资产产线的 Tool；
- 它可以绑定更特定的 Skill；
- 但它不应把所有逻辑重新塞回一个大而全 Agent。

### 9.3 Review / Asset / Export 规则应放在 Code，而不是 Skill

这决定了商业化实现要尽量避免：

- “靠 Skill 提醒模型记得加 references”
- “靠 prompt 约定模型不要直接发布”
- “靠 Agent 性格决定是否进入 review”

这些都不稳定。

真正稳定的方式应是：

```text
业务规则 = Code
行为优化 = Skill
角色组织 = Agent
能力接口 = Tool
```

---

## 10. 实施建议

在正式进入知识资产商业化实施前，建议把 Agent 相关演进策略统一为：

### 第一步：保持 active agent 定位稳定

不要因为要做 blog / research 产线，就立刻把当前 active agent 改造成全能生产器。

### 第二步：新产线优先加专用 Tool / Code

先把正式能力建出来，再决定是否加专用 agent 入口。

### 第三步：专用产线成熟后，再加专用 Agent

例如：

- blog draft loop 跑顺后，加 `blog agent`
- research brief loop 跑顺后，加 `research agent`

### 第四步：Skill 始终作为增强层，而不是系统规则层

Skill 应持续优化，但不替代产品架构和系统治理。

---

## 11. 一句话总结

最后用一句话总结这套架构：

```text
Agent 是任务角色，Tool 是能力接口，Code 是系统执行，Skill 是行为策略；
active agent 服务日常知识使用，生产型能力优先长成专用 Tool / Code，再根据产线需要演化出专用 Agent。
```
