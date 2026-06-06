# 现有功能收敛路线图

Last updated: 2026-05-29

这份路线图聚焦一件事：**不推倒重来，不新做 MVP，而是在现有功能基础上做产品收敛、入口重组、体验降噪和闭环补强**。

当前系统已经具备较完整的知识与日常管家能力，包括 Sources、Notes、Memory、Wiki、Review、Discover、RSS、Web、GitHub、arXiv、Document Processing、Action Agent、Skills、Profiles、Jobs 和 Retrieval。接下来的重点不是继续扩功能，而是让这些能力更少打扰用户、更容易流动、更稳定地进入日常使用。

## 核心判断

现在不应该问：

```text
还缺什么新功能？
```

而应该问：

```text
现有功能里，哪些应该成为主路径？
哪些应该退到后台？
哪些应该被合并展示？
哪些只是实现细节？
```

产品收敛目标：

- 主路径减少：用户不需要理解所有内部对象和后台流程。
- 对象连接增强：Source、Note、Memory、Wiki、Review、Discover、Agent 之间可以自然流动。
- 自动化退到后台：系统主动准备结果，但只把需要判断的内容推到用户面前。
- Agent 工作流化：让 Agent 从“会很多工具”变成“常见任务做得稳定”。
- Home / Today 负责下一步：用户打开系统就知道今天该处理什么。

## 产品分层

### 主路径功能

这些能力应该被用户经常看到，并服务于日常闭环：

- Home / Today
- Knowledge
- Review
- Discover
- Agent

主路径不等于把所有对象平铺出来。Sources、Notes、Memory、Wiki 可以继续存在，但应被组织到 Knowledge 之下；RSS、Web、GitHub、arXiv 可以继续存在，但应被组织到 Discover 之下。

### 支撑功能

这些能力重要，但不应该频繁占据用户心智：

- Embeddings
- Background jobs
- Connector cache
- Source processing status
- Agent run events
- Model provider details
- Skill loading
- Workspace profile injection
- Document extraction pipeline

建议出现位置：

- Settings
- Advanced
- Source Detail
- Agent Run Detail
- System Jobs

### 自动化功能

这些能力应该尽量后台运行，只在结果有价值或需要确认时提醒用户：

- RSS fetching
- RSS summarization
- Discovery generation
- Review suggestion generation
- Wiki recompilation suggestions
- Source summarization
- Connector trend collection
- Memory retrieval
- Document extraction

用户感知应从“我要管理后台任务”变成：

```text
系统已经为我准备好需要确认或继续处理的内容。
```

### 高级功能

这些能力保留，但默认收进 Settings / Advanced：

- Agent profile 细节配置
- Skill 管理细节
- Connector 参数调试
- Raw event logs
- 复杂 import 设置
- 趋势采集调试入口
- 脚本型运维工具

## 用户心智收敛

不急着新增 `Inbox Item` 或 `Knowledge Item` 等底层模型。先在产品层统一解释现有对象。

### Source

原始材料和证据来源。

包括：

- PDF
- 网页
- RSS 文章
- GitHub repository
- arXiv paper
- 上传文档
- 导入内容

### Note

用户确认过、整理过、愿意长期保留的个人表达。

包括：

- 手写笔记
- 保存后的摘要
- Digest keep 后的内容
- Agent 输出后保存的内容
- 阶段性想法

### Memory

系统长期记住的主题、概念、偏好、项目上下文和可复用事实。

Memory 不应该被用户理解成又一种笔记，而应被理解为：

```text
系统用来理解我的长期上下文。
```

### Wiki

稳定、结构化、可回看、最好有来源支撑的长期知识页。

Wiki 更适合承载：

- 主题综述
- 项目知识页
- 概念说明
- 长期维护的知识结论

### Review

系统认为需要用户确认、整理、接受或忽略的内容。

包括：

- Digest review
- Wiki suggestions
- Memory review
- Profile update suggestions
- Imported source review
- Conversation memory review
- 其他待确认的生成内容

### Discover

系统发现的外部候选材料池。

Discover 中的内容默认还不是长期知识，只有经过 import / save / keep 后才进入 Source、Note、Memory 或 Wiki。

### Agent

执行知识工作流的助手。

用户不需要理解工具名，只需要理解它能帮忙完成这些任务：

- 总结
- 整理
- 研究
- 回忆
- 计划
- 写作
- 复盘

## 推荐导航结构

目标不是删功能，而是减少一级入口和重复入口。

```text
Home
Knowledge
Review
Discover
Agent
Settings
```

### Home

回答：

```text
今天我该处理什么？
```

聚合现有数据，不新增复杂推荐系统。

### Knowledge

回答：

```text
我已经沉淀了什么？
```

包含：

- Sources
- Notes
- Memory
- Wiki
- Search

### Review

回答：

```text
系统建议我确认什么？
```

包含所有待判断、待接受、待忽略、待整理的内容。

### Discover

回答：

```text
系统发现了哪些候选材料？
```

包含：

- RSS
- Web
- GitHub
- arXiv
- Trends

### Agent

回答：

```text
我想让系统帮我完成什么知识任务？
```

从纯聊天入口收敛为工作流入口。

### Settings

回答：

```text
系统如何配置、运行和排错？
```

包含：

- Models
- Agent Profiles
- Skills
- Connectors
- Jobs
- Workspace Profile
- Advanced

## 关键对象转化路径

接下来最重要的不是新增功能，而是把现有对象之间的路径接顺。

### Discovery → Source

Discover item 的核心动作应该是：

```text
Import as Source
```

目标：区分外部候选材料和已保存材料。

验收标准：

- 用户能清楚知道 Discover 只是候选池。
- 每个候选项都有 import / ignore / ask agent 等明确动作。
- Imported 后能在 Source 中继续处理。

### Source → Note

Source detail 应提供明确动作：

```text
Create Note from Source
Summarize with Agent
Extract Key Ideas
```

目标：原始材料能变成用户确认过的个人表达。

验收标准：

- Source 不只是被存储，还能被整理。
- 生成内容可以保存为 Note。
- Note 能反向看到来源 Source。

### Source → Memory

Source detail 或 summary 中应展示：

```text
Related Memory Nodes
Suggested Memory Links
Add to Memory
```

目标：材料能进入长期上下文层。

验收标准：

- 用户能看到 Source 和 Memory 的关系。
- 系统能推荐可能相关的 Memory。
- 被确认的链接能进入 Memory graph。

### Note → Wiki

Note detail 应提供：

```text
Add to Wiki
Update Wiki from Note
Find Related Wiki Pages
```

目标：零散笔记能进入稳定知识页。

验收标准：

- 用户可以从 Note 推动 Wiki 更新。
- Wiki 能保留 Note / Source 证据链。
- Wiki suggestion 不再悬空。

### Review → Knowledge

Review suggestion 应有明确落点：

```text
Accept as Note
Accept as Memory
Accept into Wiki
Dismiss
Snooze
```

目标：系统生成的建议不会堆积成无人处理的中间产物。

验收标准：

- Review 的每一项都有明确下一步。
- 被接受的内容能进入对应对象。
- 被忽略或稍后的内容不会继续干扰主路径。

### Agent Output → Durable Artifact

Agent 输出不应该只留在聊天记录中。

至少提供：

```text
Save as Note
Save to Memory
Create Wiki Draft
Create Review Item
Attach to Source
```

目标：对话产物能沉淀为长期知识。

验收标准：

- 重要 Agent 输出可以保存。
- 保存时能选择目标对象。
- 保存后的对象能保留原始会话来源。

## 阶段路线图

## Phase 1：导航降噪与入口重组

目的：先让系统看起来收敛，不改底层模型。

### 工作内容

- 盘点所有现有页面和入口。
- 标记每个入口的归属：一级入口、Knowledge、Discover、Settings、Advanced、隐藏入口。
- 减少重复入口，避免同一个能力在多个地方以不同名称出现。
- 将低频、技术性、调试型入口移动到 Settings / Advanced。
- 统一页面命名和空状态文案。
- 确认 Home、Knowledge、Review、Discover、Agent、Settings 的边界。

### 不做

- 不新增大模型。
- 不新增新的 Inbox / KnowledgeItem 数据表。
- 不重写导航系统以外的核心业务逻辑。

### 验收标准

- 用户能在 5 秒内理解每个一级页面的用途。
- 同一个功能不再从多个主路径重复出现。
- 技术性功能不再压在主导航上。
- 现有深层功能仍可通过 Settings / Advanced 找到。

## Phase 2：补齐对象之间的动作

详细执行计划：`docs/plans/current-function-convergence/phase-2-plan.md`

目的：让 Source、Note、Memory、Wiki、Review、Discover、Agent 之间能自然流动。

### 工作内容

- Source detail 增加生成 Note、关联 Memory、Ask Agent 等动作。
- Note detail 增加关联 Source、关联 Memory、更新 Wiki 等动作。
- Memory detail 增加相关 Sources、Notes、Wiki 的入口。
- Wiki detail 增加从 Source / Note / Memory 更新的入口。
- Discover item 增加 import、ignore、summarize、ask agent 等动作。
- Review item 增加 accept、dismiss、snooze、link 等统一动作。
- Agent 输出增加保存到 Note / Memory / Wiki / Review / Source 的动作。

### 不做

- 不做复杂图谱可视化重构。
- 不做全自动入库策略。
- 不把所有中间产物都自动变成长期知识。

### 验收标准

- Discovery 可以明确转为 Source。
- Source 可以明确转为 Note 或 Memory。
- Note 可以推动 Wiki 更新。
- Review 接受后能落到现有知识对象。
- Agent 输出不再只停留在 Chat Session 中。

## Phase 3：Home / Today 聚合页强化

详细执行计划：`docs/plans/current-function-convergence/phase-3-plan.md`

目的：给用户一个日常入口，让系统从被动知识库变成日常管家。

### 工作内容

Home 先聚合现有数据：

- 最近新增 Sources。
- 待处理 Review items。
- 最近 Discover items。
- 最近 Notes。
- 最近 Memory updates。
- 最近 Agent sessions。
- 处理失败的 Sources / Jobs。
- 可能值得继续整理的 Wiki / Memory。

第一版只使用简单规则：

```text
最近 24 小时新增
最近 7 天未处理
处理失败
最近生成但未确认
最近被 Agent 使用
重要但未整理
```

### 不做

- 不做复杂个性化推荐算法。
- 不新增新的每日任务系统。
- 不让 Home 变成大而全仪表盘。

### 验收标准

- 用户打开 Home 就知道下一步做什么。
- Home 上的每个卡片都能跳转到已有页面继续处理。
- Home 至少覆盖新增、待处理、失败、最近生成四类真实数据。
- Home 不展示无法行动的纯统计噪音。

## Phase 4：Agent 工作流模板化

详细执行计划：`docs/plans/current-function-convergence/phase-4-plan.md`

目的：让 Agent 从“能做很多事”变成“常用事做得稳定”。

### 工作内容

在 Agent 页面增加固定工作流入口：

- 总结当前 Source。
- 整理最近导入。
- 基于主题做研究。
- 从 Notes 生成或更新 Wiki。
- 回顾最近知识。
- 查找相关 Memory。
- 制定阅读 / 整理 / 写作计划。

每个工作流应具备：

- 固定 prompt 模板。
- 固定输出结构。
- 明确使用哪些现有工具。
- 明确结果是否可保存。
- 执行写入动作前需要用户确认。

### 推荐输出结构

阅读类：

```text
Summary
Key Ideas
Related Knowledge
Questions
Recommended Actions
Save Recommendation
```

研究类：

```text
Question
Existing Knowledge
New Findings
Evidence
Open Questions
Suggested Next Steps
```

整理类：

```text
Clustered Topics
Duplicates
Suggested Links
Suggested Updates
Changes To Apply
```

计划类：

```text
Goal
Context
Today
This Week
Risks
Follow-ups
```

### 不做

- 不优先新增 Agent tools。
- 不把工具名暴露给普通用户。
- 不让 Agent 自动大规模写入长期知识。

### 验收标准

- 用户无需写复杂 prompt 也能完成常见知识任务。
- 同一个工作流多次运行结果结构稳定。
- Agent 结果能保存回现有对象。
- Agent 能说明它参考了哪些 Source、Note、Memory 或 Wiki。

## Phase 5：可靠性、质量与维护

目的：让系统更稳，而不是更大。

### 工作内容

- 统一处理失败状态和错误展示。
- 强化 System Jobs 可观测性。
- 为 Source processing、RSS、Discovery、Wiki recompile、Agent runs 增加更清晰的状态入口。
- 改善搜索结果展示，解释为什么命中。
- 增加重复内容提示和可能合并提示。
- 优化空状态文案，让用户知道下一步。
- 为关键对象转化路径补测试。
- 定期清理或归档过期中间产物。

### 不做

- 不修复与当前收敛目标无关的历史问题。
- 不为了展示图谱而做大规模图谱 UI 重构。
- 不新增低频 connector。

### 验收标准

- 用户知道后台任务是否成功。
- 失败时能看到原因和下一步。
- 搜索结果更可解释。
- Review / Discover / Agent 生成内容不会无限堆积。
- 关键路径有测试覆盖。

## 功能去留标准

每个现有功能都用以下问题判断位置和优先级：

| 问题 | 如果答案是否 |
| --- | --- |
| 它是否属于 Home / Knowledge / Review / Discover / Agent / Settings 中的一个明确位置？ | 重新归类或隐藏 |
| 它是否让知识未来更容易被使用？ | 降级 |
| 它是否减少用户整理成本？ | 降级 |
| 它是否有明确下一步动作？ | 重设计 |
| 它是否只是展示内部状态？ | 移到 Settings / Advanced |
| 它是否需要用户理解内部技术概念？ | 包装文案或隐藏 |
| 它是否每天或每周可能被使用？ | 不放一级入口 |

## 当前优先级排序

建议按以下顺序推进：

```text
1. 导航重组
2. Source / Note / Memory / Wiki 互联
3. Review 统一处理入口
4. Discover 降级为候选池
5. Home 聚合页强化
6. Agent 工作流模板
7. 后台任务与失败状态优化
8. 搜索结果体验优化
9. Wiki / Memory 长期维护
```

最关键的判断：

```text
先让现有对象流动起来，再考虑新增能力。
```

## 不建议现在做的事

- 不大改数据库模型，除非现有模型已经严重阻塞对象流转。
- 不新增一套完整 Inbox 模型，先用现有 Sources、Review、Discover、Jobs、Agent sessions 聚合出待处理视图。
- 不继续加 connector，当前 RSS、Web、GitHub、arXiv、PDF 已经足够。
- 不把所有自动生成内容直接写入长期知识。
- 不过早投入复杂图谱可视化，优先做相关内容、建议链接和对象转化。
- 不把 Agent 做成工具展示台，优先做稳定工作流。

## 最终期望体验

用户打开 Home：

```text
今天新增了哪些内容？
哪些内容需要确认？
哪些导入或后台任务失败？
哪些知识值得继续整理？
Agent 最近产生了什么可以沉淀的结果？
```

用户进入 Knowledge：

```text
我能统一搜索和浏览 Sources、Notes、Memory、Wiki。
我能从任何一个对象跳到相关对象。
```

用户进入 Review：

```text
我只需要做 Keep、Improve、Link、Snooze、Dismiss 这类判断。
```

用户进入 Discover：

```text
我看到的是候选材料，不是已经污染知识库的内容。
```

用户使用 Agent：

```text
我选择一个任务入口，Agent 调用现有知识和工具，最后把结果保存回系统。
```

一句话总结：

```text
不是新做一个 MVP，而是把已有功能重新排兵布阵：主路径减少、对象连接增强、自动化退到后台、Agent 变成稳定工作流、Home 负责告诉用户下一步。
```
