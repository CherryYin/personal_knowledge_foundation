# Knowledge Layering Architecture

Last updated: 2026-06-06

本文档定义当前仓库后续演进时应遵循的代码分层方向，用来回答一个关键问题：

```text
信息收集、知识沉淀、知识生成这些偏底层能力，
是否应该和 Asset 这类知识消费 / 应用 / 交付能力分开？
```

答案是：

```text
应该分开。
```

但当前阶段推荐采用的是：

```text
先做逻辑分层与代码归位，
暂不做大规模物理迁移或多服务拆分。
```

---

## 1. 分层结论

后续代码应逐步收敛为两层：

### 1.1 Foundation Layer

Foundation layer 是知识供给层，负责：

- 信息收集与导入
- 原始资料提取与加工
- 检索、召回、provenance
- Note / Memory / Wiki 等 durable knowledge 组织
- confidence / review / lifecycle 等治理能力

它回答的问题是：

```text
系统如何把外部材料沉淀成可检索、可治理、可复用的知识基座？
```

### 1.2 Application Layer

Application layer 是知识消费与交付层，负责：

- Asset
- Blog / Brief / Report 等产品化对象
- readiness / export / delivery
- 面向消费场景的生成工作流
- 交付前检查与状态管理

它回答的问题是：

```text
系统如何把知识基座组织成可消费、可导出、可交付的产品对象？
```

---

## 2. 依赖方向

依赖方向必须保持单向：

```text
Foundation -> 不依赖 Application
Application -> 可以依赖 Foundation
```

也就是说：

- `Source / Note / Memory / Wiki / Review / Retrieval` 不应反向依赖 `Asset`
- `Asset / Export / Productized Generation` 可以消费 foundation 能力

这是后续架构稳定的关键约束。

---

## 3. 当前代码映射

结合当前代码，已有内容大致可以这样理解：

### 3.1 当前属于 Foundation 的部分

模型：

- `src/pkg/models/source.py`
- `src/pkg/models/note.py`
- `src/pkg/models/memory.py`
- `src/pkg/models/wiki.py`
- `src/pkg/models/review.py`

服务：

- `src/pkg/services/retriever.py`
- `src/pkg/services/memory_retriever.py`
- `src/pkg/services/source_memory.py`
- `src/pkg/services/wiki_recompile.py`
- `src/pkg/services/wiki_lifecycle.py`
- `src/pkg/services/review_suggestions.py`
- `src/pkg/services/sync_pipeline.py`
- `src/pkg/services/document_extractor.py`
- `src/pkg/services/web_extractor.py`
- `src/pkg/services/web_directory.py`
- `src/pkg/services/connectors.py`
- `src/pkg/services/rss_fetcher.py`
- `src/pkg/services/rss_discovery.py`
- `src/pkg/services/rss_summarizer.py`

### 3.2 当前更偏 Application / Workflow 的部分

- `src/pkg/services/action_agent.py`
- `src/pkg/services/tools.py`
- `src/pkg/services/tools_document.py`
- `src/pkg/services/tools_web.py`
- 前端 workflow prompt 相关逻辑

这些模块不完全等于未来的 Application layer，但已经更接近“消费知识基座完成任务”的角色。

---

## 4. 当前阶段的代码组织策略

当前阶段不建议先做大规模移动文件，因为那会带来：

- 大量 import 修改
- 测试与运行路径扰动
- 在真正新功能落地前先引入大范围重构成本

因此推荐策略是：

### 4.1 先建立分层命名空间

已新增：

- `src/pkg/models/foundation/`
- `src/pkg/models/application/`
- `src/pkg/schemas/foundation/`
- `src/pkg/schemas/application/`
- `src/pkg/services/foundation/`
- `src/pkg/services/application/`

这些目录当前主要承担：

- 分层意图表达
- 新代码归位入口
- 未来渐进迁移目标

### 4.2 旧代码先不强迁

现有 `pkg.models` / `pkg.services` / `pkg.schemas` 下的大部分模块先保留原位。

后续原则：

- 新 foundation 能力优先落在 `foundation/`
- 新 application 能力优先落在 `application/`
- 旧模块只在真正需要重构时再迁移

### 4.3 Stage 1 的 Asset 暂时不急着重上

在分层未明确前，`Asset` 容易再次被误放到“底层知识对象”的语义里。

因此当前顺序应改为：

1. 先定义分层
2. 先固定依赖方向
3. 再把 `Asset` 作为 Application-layer 对象引入

---

## 5. 后续归位原则

### 5.1 判断一个能力属于哪层

判断标准：

- 如果它提升的是知识本身的质量、可检索性、可追溯性、可治理性，它属于 Foundation
- 如果它提升的是知识的消费、交付、包装、导出、发布准备，它属于 Application

示例：

Foundation：

- chunk extraction
- retrieval quality
- provenance refinement
- wiki recompile
- memory lifecycle
- review suggestion

Application：

- asset model
- blog draft generation
- brief orchestration
- readiness check
- markdown export
- publishability state

### 5.2 Agent 相关能力如何看

Agent 本身不完全等于某一层，而更像跨层的任务入口。

但其核心规则仍应遵循：

- 读取 / 检索 / 治理优先依赖 Foundation
- 产品化对象与交付动作优先依赖 Application
- Agent 不应替代系统分层本身

---

## 6. 当前阶段的具体落地建议

### 6.1 新增代码优先放置位置

后续如果继续做 Stage 1，推荐：

- `Asset` model -> `src/pkg/models/application/`
- `Asset` schema -> `src/pkg/schemas/application/`
- `assets` service -> `src/pkg/services/application/`
- `blog_generation` / `asset_export` / `asset_readiness` -> `src/pkg/services/application/`

而 retrieval、references 组装、source provenance 等底层支持能力，应继续落在 foundation 方向。

### 6.2 暂不做的事情

- 不拆 repo
- 不拆数据库
- 不拆成多个后端服务
- 不一次性迁移所有旧模块

---

## 7. 一句话总结

```text
Foundation layer 负责把材料沉淀成可检索、可治理、可复用的知识基座；
Application layer 负责把这些知识组织成可消费、可导出、可交付的产品对象；
当前仓库先通过分层命名空间和依赖约束完成组织，再逐步把新代码归位。
```
