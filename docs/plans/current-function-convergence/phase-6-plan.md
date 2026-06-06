# Phase 6 计划：质量评估与长期知识维护

Last updated: 2026-06-03

关联路线图：`docs/plans/current-function-convergence/roadmap.md`

Phase 6 不是继续新增功能，而是在 Phase 1-5 已经完成入口收敛、对象流动、Home 聚合、Agent workflow 和可靠性反馈之后，建立一套轻量、可持续的质量评估与长期维护机制。

一句话目标：

```text
系统不仅能沉淀知识，还能定期判断哪些知识可靠、过期、重复、缺证据，哪些搜索和 Agent workflow 需要改进。
```

## 设计原则

Phase 6 必须服从总路线图的核心判断：**先让现有对象流动起来，再考虑新增能力**。此阶段默认现有对象已经能流动，重点转向质量闭环。

本阶段遵循七条原则：

- **评估先于优化**：先记录和抽样评估搜索、Agent workflow、Wiki/Memory 维护质量，再决定是否改算法或 prompt。
- **轻量指标优先**：优先用可解释、可手动复核的质量信号，不引入复杂评测平台。
- **长期知识要有证据**：Wiki / Memory / Notes 的稳定结论应尽量能追溯到 Source、Note、Memory 或 Agent session。
- **过期不是错误**：stale / missing evidence / duplicate 是维护状态，不等于失败。
- **用户确认仍是边界**：质量建议只进入 Review / Wiki Refresh / Memory review，不自动重写长期知识。
- **维护节奏可持续**：把质量检查做成每周或每月可处理的少量事项，而不是无限待办。
- **不做大平台**：Phase 6 不建设完整 evaluation SaaS、DAG workflow engine 或复杂图谱 UI。

## 目标范围

### Phase 6 MVP 必做

建立四类轻量质量闭环：

```text
Search quality samples
Agent workflow quality samples
Wiki / Memory maintenance signals
Duplicate / missing evidence suggestions
```

具体包括：

- 为搜索结果增加可选反馈：helpful / not helpful / missing expected result。
- 为 Agent workflow 输出增加可选反馈：useful / incomplete / missing references / wrong structure。
- 为 Wiki / Memory 显示维护信号：last refreshed、evidence count、pending refresh、missing evidence。
- 为 Source / Note / Discover 提示可能重复项，但不自动合并。
- 将质量建议汇入现有 Review / Wiki Refresh / Settings，而不新增一级入口。
- 提供一个轻量质量快照，展示 search feedback、workflow feedback、stale wiki、memory needs review、duplicate candidates 的数量。

### Phase 6 Complete 补齐

MVP 稳定后再补：

- 搜索质量抽样面板：按 query、mode、result type、feedback 查看样本。
- Agent workflow 质量抽样：按 workflow type、model/provider、输出结构、引用完整度统计。
- Wiki / Memory 周期性维护任务：每周生成少量 stale / missing evidence / duplicate suggestions。
- 搜索回归样例集：保存代表性 query 和期望对象，用于手动或自动检查。
- Workflow prompt 回归样例集：保存典型输入和期望 sections / citation behavior。
- 基于反馈的 prompt/catalog 微调建议。
- 长期知识健康报告：哪些主题证据充足、哪些主题缺来源、哪些主题长期未刷新。

### 不做什么

- 不新增复杂评测平台或独立 evaluator 服务。
- 不用 LLM 自动给所有知识打分并自动修改。
- 不自动合并重复 Source / Note / Memory / Wiki。
- 不新增大型 graph visualization。
- 不把反馈做成社交化评分系统。
- 不把所有 Agent run 永久保存为高成本评测样本。
- 不把质量指标变成用户每天必须处理的新负担。

## 现状判断

### 已有可复用能力

- Phase 1 已完成导航和入口收敛，质量入口可以放在 Review / Settings / object detail。
- Phase 2 已补 Source / Note / Wiki / Discover / Agent 输出之间的转化动作。
- Phase 3 已让 Home 能展示需要处理的下一步。
- Phase 4 已建立 Agent workflow templates，输出结构更稳定。
- Phase 5 已开始统一状态、错误、System Jobs 和搜索解释。
- Wiki 已有 refresh suggestion / recompile 相关能力。
- Memory 已有 review / edge / retrieval 相关能力。
- Review suggestions 已有 pending / accepted / dismissed 等状态流。
- SearchResultCard 已具备结果类型和命中原因展示的基础。

### 主要缺口

- 用户无法反馈搜索结果是否有用，系统也无法积累搜索质量样本。
- Agent workflow 输出是否结构完整、引用可靠、可保存，目前缺少质量记录。
- Wiki / Memory 的长期维护状态不够系统化：哪些过期、哪些缺 evidence、哪些需要复核不够明显。
- Duplicate 只在局部对象动作中被用户人工发现，缺少候选提示。
- Review 队列更关注生成建议，尚未明确承载“质量维护建议”。
- Settings/System Jobs 有运行状态，但缺少长期质量快照。

## 质量信息架构

Phase 6 不新增主导航。质量信息放在：

```text
Search
- 每个结果可反馈 helpful / not helpful
- 空结果可反馈 missing expected result

Agent
- 每个 workflow 输出可反馈 useful / incomplete / missing references / wrong structure

Knowledge object detail
- Wiki / Memory / Note / Source 展示 evidence、stale、duplicate hints

Review
- 处理质量维护建议：missing evidence、stale wiki、duplicate candidate、memory needs review

Settings / Quality
- 查看质量快照和抽样，不进入日常主路径

Home
- 只展示少量高优先维护事项，不展示完整质量报表
```

## 质量信号模型

Phase 6 可以先不新增复杂模型，但建议把质量信号统一成以下语义：

| 信号 | 适用对象 | 含义 | 默认落点 |
| --- | --- | --- | --- |
| Helpful | Search result / Agent output | 用户认为结果有用 | 质量样本 |
| Not helpful | Search result / Agent output | 用户认为结果不相关或不可用 | 质量样本 |
| Missing expected | Search query | 搜索没有找到用户预期对象 | 搜索质量样本 |
| Missing references | Agent output / Wiki / Memory | 结论缺少可追踪证据 | Review suggestion |
| Wrong structure | Agent workflow output | 输出不符合模板 sections | Agent quality sample |
| Stale | Wiki / Memory / Discover | 可能过期，需要刷新或归档 | Review / Wiki Refresh |
| Duplicate candidate | Source / Note / Discover | 可能已有相似对象 | Review suggestion |
| Needs evidence | Wiki / Memory / Note | 长期知识缺来源支撑 | Review suggestion |

### MVP 数据落点建议

优先复用现有能力：

- Search / Agent 反馈：如果没有现成表，先存在轻量 API 和 `SystemJob` / `ReviewSuggestion` metadata 不够理想；MVP 可先新增专用轻量表。
- Quality suggestions：优先复用 `review_suggestions`，新增 suggestion type。
- Wiki stale：复用 wiki refresh suggestions。
- Memory needs review：复用 memory review 状态。

建议最小新增表：

```text
quality_feedback
- id
- target_type: search_result | search_query | agent_message | workflow_run
- target_id / session_id / message_id
- feedback_type: helpful | not_helpful | missing_expected | incomplete | missing_references | wrong_structure
- context: json
- note: optional text
- created_at
```

不建议 MVP 新增完整 quality run / eval case / benchmark tables。

## MVP 工作包

### 1. Search feedback

目标：积累搜索质量样本，而不是立即重写检索算法。

涉及文件：

- `src/pkg/api/search.py` 或相关 search route。
- `src/pkg/schemas/search.py` 或新增质量 schema。
- `src/pkg/models/quality.py`。
- `src/pkg/services/quality_feedback.py`。
- `web/src/components/SearchResultCard.tsx`。
- `web/src/pages/SearchPage.tsx`。
- `web/src/lib/api/search.ts` 或 `quality.ts`。

实施要求：

- Search result card 提供 Helpful / Not helpful。
- Search empty state 提供 Missing expected result。
- feedback 不改变当前排序，只记录样本。
- feedback 后给出轻提示，不打断搜索。
- context 中记录 query、mode、result type、result id、score、match reason。

### 2. Agent workflow feedback

目标：判断 workflow 是否结构稳定、引用可靠、可保存。

涉及文件：

- `web/src/lib/agent-workflows.ts`。
- `web/src/pages/ChatPage.tsx`。
- `web/src/components/ChatMessage.tsx`。
- `src/pkg/api/action.py` 或新增 quality feedback API。
- `src/pkg/services/agent_runs.py`。

实施要求：

- Assistant message actions 增加 Useful / Incomplete / Missing references。
- 如果 message 来自 workflow prompt，反馈 context 记录 workflow id/title。
- 对缺少 required sections 的输出可提示 Wrong structure。
- feedback 只记录，不自动重跑。
- 后续可用于调整 workflow prompt。

### 3. Wiki / Memory maintenance signals

目标：长期知识能暴露维护状态。

涉及文件：

- `src/pkg/models/wiki.py`、`src/pkg/services/wiki_recompile.py`。
- `src/pkg/models/memory.py`、`src/pkg/services/memory_tree.py`、`memory_retriever.py`。
- `web/src/pages/WikiPage.tsx`、`WikiDetailPage.tsx`。
- `web/src/pages/MemoryTreePage.tsx`。
- `web/src/pages/ReviewPage.tsx`。

实施要求：

- Wiki detail 展示 last refreshed、pending refresh count、evidence count。
- Memory node 展示 last touched、source evidence count、review status。
- 缺 evidence 的 Wiki / Memory 不自动降级，只提示 Needs evidence。
- stale / needs evidence 可进入 Review suggestion。
- Home 只展示少量高优先 maintenance cards。

### 4. Duplicate candidate suggestions

目标：减少重复导入和重复整理。

涉及文件：

- `src/pkg/services/connectors.py`。
- `src/pkg/services/discovery.py`。
- `src/pkg/services/sync_pipeline.py`。
- `src/pkg/services/review_suggestions.py`。
- `web/src/pages/DiscoverPage.tsx`。
- `web/src/pages/SourceDetailPage.tsx`。
- `web/src/pages/NotesPage.tsx` / `NoteDetailPage.tsx`。

实施要求：

- 新导入 Source 时检查 URL / normalized title / canonical url。
- Discovery import 前提示可能已有 Source。
- Note 创建或 Source → Note 时提示同 source 已有 Note。
- Duplicate candidate 进入 Review，用户可 Dismiss / Link / Open both。
- MVP 不做自动 merge。

### 5. Quality snapshot in Settings

目标：给维护者一个轻量质量概览。

涉及文件：

- `src/pkg/api/system_jobs.py` 或新增 `src/pkg/api/quality.py`。
- `src/pkg/services/quality_feedback.py`。
- `web/src/pages/SettingsPage.tsx`。
- 新增 `web/src/pages/QualityPage.tsx` 或放入 System Jobs / Advanced。
- `web/src/components/SectionNav.tsx`。

实施要求：

- 展示 recent feedback counts。
- 展示 not helpful search samples 数量。
- 展示 missing references workflow outputs 数量。
- 展示 stale wiki / memory needs review / duplicate candidates 数量。
- 只作为维护入口，不进入 Home 主路径。

### 6. Review quality suggestions

目标：让质量问题进入已有 Review 判断流。

涉及文件：

- `src/pkg/services/review_suggestions.py`。
- `src/pkg/schemas/review.py`。
- `web/src/pages/ReviewPage.tsx`。
- `web/src/pages/ReviewSuggestionsPage.tsx`。

实施要求：

- 支持 suggestion types：`duplicate_candidate`、`missing_evidence`、`stale_knowledge`、`quality_feedback`。
- 每个 suggestion 说明 why shown / evidence / next action。
- 用户动作保持简单：Open / Link / Dismiss / Queue refresh。
- 不把质量建议和失败 job 混在一起；失败仍走 System Jobs。

## Complete 工作包

### Search regression samples

- 用户可把一次 query 保存为 regression sample。
- 记录 expected result ids。
- 提供手动 run all，输出 missing / changed / improved。
- 不阻塞普通搜索。

### Workflow regression samples

- 保存典型 workflow input。
- 检查 required sections 是否齐全。
- 检查是否包含 references。
- 记录 model/provider/profile。
- 用于 prompt catalog 调整。

### Knowledge health report

报告主题：

```text
Stable wiki pages without recent evidence
Memory nodes without source support
Frequently duplicated import topics
Search queries with repeated not-helpful feedback
Agent workflows with missing references
Review suggestions older than threshold
```

入口放 `Settings > Quality`。

### Periodic maintenance cadence

- 每周生成少量维护建议。
- 每月生成 quality snapshot。
- 高风险质量问题进 Home；普通问题只留 Settings / Review。
- 清理 stale intermediate artifacts，保留 durable knowledge。

## 前端实现方案

### MVP：反馈按钮 + 质量快照

建议新增：

```text
web/src/lib/api/quality.ts
web/src/pages/QualityPage.tsx
web/src/components/FeedbackButtons.tsx
web/src/components/EvidenceSummary.tsx
```

反馈按钮规则：

- 默认低干扰，小号 ghost buttons。
- 点击后即时显示 `Thanks, recorded.`。
- 支持可选 note，但 MVP 可不做弹窗。
- feedback 不影响当前页面排序和状态。

### Complete：抽样与回归

如果质量反馈积累足够，再做：

```text
Quality samples table
Saved search regression queries
Workflow regression cases
Knowledge health report
```

## 后端实现方案

### MVP：quality feedback service

建议新增：

```text
src/pkg/models/quality.py
src/pkg/schemas/quality.py
src/pkg/services/quality_feedback.py
src/pkg/api/quality.py
```

API：

```text
POST /quality/feedback
GET /quality/summary
GET /quality/feedback
```

MVP 字段：

```text
target_type
target_id
feedback_type
context
note
created_at
```

约束：

- feedback 写入失败不应影响主操作。
- context 限制大小，避免存整篇 Agent 输出。
- 用户只能查看自己的 feedback，除非 admin。
- summary 返回聚合数量，不返回大量 raw data。

### Complete：maintenance suggestion generator

后续可新增服务：

```text
src/pkg/services/quality_maintenance.py
```

职责：

- 扫描 stale wiki。
- 扫描 memory missing evidence。
- 扫描 duplicate candidates。
- 生成 review suggestions。
- 记录 system job。

## 数据与隐私边界

- 不把完整 PDF、网页正文或长 Agent 输出复制到 feedback context。
- context 只记录 id、title、query、mode、score、workflow id、section status 等小字段。
- 质量样本默认归属当前用户。
- 如果未来做全局评估，需要明确 admin 权限和脱敏策略。

## 与 Phase 1-5 的衔接

### 来自 Phase 1

- 导航已收敛，质量入口不新增主导航，进入 Settings / Review。

### 来自 Phase 2

- 对象已能互相转化，Phase 6 评估这些转化是否产生重复、缺证据或 stale knowledge。

### 来自 Phase 3

- Home 只展示高优先维护事项，不展示完整质量报表。

### 来自 Phase 4

- Agent workflow 已模板化，Phase 6 评估每个 workflow 的结构、引用、实用性。

### 来自 Phase 5

- 可靠性状态和 System Jobs 已可见，Phase 6 不再关注“是否失败”，而关注“质量是否足够好”。

## 验收清单

### MVP 验收

- Search result 可以记录 helpful / not helpful feedback。
- Search empty state 可以记录 missing expected result。
- Agent assistant output 可以记录 useful / incomplete / missing references feedback。
- Quality summary 能展示 recent feedback counts。
- Wiki / Memory detail 能展示至少一种维护信号。
- Duplicate candidate 不自动合并，只提示和进入 Review。
- Review 能承载 quality maintenance suggestion。
- 前端构建通过，后端相关测试通过或有明确验证说明。

### Complete 验收

- 支持保存 search regression samples。
- 支持 workflow regression samples。
- Settings 中有 Quality page / health report。
- 周期性 maintenance job 能生成少量 review suggestions。
- 质量反馈可用于调整 search / workflow prompt，但不会自动修改长期知识。
- 用户可以清理或 dismiss 质量建议，队列不会无限增长。

## 风险与处理

- **质量系统膨胀成评测平台**：MVP 只记录反馈和 summary，不做复杂 benchmark。
- **反馈按钮打扰用户**：按钮小而低调，默认不弹窗。
- **质量建议变成新待办负担**：Home 只展示高优先项，普通质量事项放 Settings / Review。
- **误判 duplicate 导致误合并**：只提示候选，不自动 merge。
- **隐私和存储膨胀**：feedback context 限制字段和长度，不复制长文本。
- **LLM 评估过度自信**：Phase 6 优先用户反馈和可解释 signals，LLM 只作为后续辅助。

## Phase 6 结束后的衔接

Phase 6 完成后，系统进入稳定运营与质量迭代节奏。

后续不应默认进入 Phase 7 扩功能，而应优先建立周期性维护：

- 每周处理少量 quality review suggestions。
- 每月查看 Quality summary。
- 每月抽样 search feedback 和 workflow feedback。
- 每季度调整 workflow prompts 和 search ranking。
- 每季度清理 stale discovery / connector cache / obsolete review suggestions。

如果未来确实需要 Phase 7，建议主题是：

```text
基于真实质量反馈的检索与 Agent workflow 优化，而不是新增对象类型或 connector。
```
