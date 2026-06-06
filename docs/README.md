# Docs Index

Last updated: 2026-06-06

本文档说明当前 `docs/` 目录的组织方式。

目标是把原先平铺在 `architectures/` 与 `docs/` 根目录下的文档，整理为：

```text
docs/
  architecture/
  plans/
  roadmaps/
  reference/
  essays/
```

并在每个大类下，按“一个主题 / 一个能力域 / 一个项目线”划分文件夹，再放置对应的：

- `architecture.md`
- `plan.md`
- `progress.md`
- `roadmap.md`
- 其他 reference 文档

---

## 1. 目录结构

### `docs/architecture/`

用于存放正式架构定义。

- `docs/architecture/current-state/`
  - `plan.md`
  - `progress.md`
- `docs/architecture/knowledge-pipeline/`
  - `architecture.md`
- `docs/architecture/agent-system/`
  - `architecture.md`

### `docs/plans/`

用于存放实施计划和阶段计划。

- `docs/plans/current-function-convergence/`
  - `roadmap.md`
  - `phase-1-plan.md`
  - `phase-2-plan.md`
  - `phase-3-plan.md`
  - `phase-4-plan.md`
  - `phase-5-plan.md`
  - `phase-6-plan.md`
- `docs/plans/knowledge-asset-commercialization/`
  - `implementation-plan.md`
- `docs/plans/paper-discovery/`
  - `plan.md`

### `docs/roadmaps/`

用于存放中长期路线图、阶段设计与问题收敛文档。

- `docs/roadmaps/memory/`
  - `tree-roadmap.md`
  - `phase-b-design.md`
- `docs/roadmaps/product/`
  - `personal-knowledge-steward.md`
  - `openhuman-inspired-summary.md`
- `docs/roadmaps/risk/`
  - `priority-matrix.md`
  - `remediation-issues.md`

### `docs/reference/`

用于存放系统概念、实现摘要、迁移说明等参考资料。

- `docs/reference/system/`
  - `concepts.md`
- `docs/reference/implementation/`
  - `current-summary.md`
- `docs/reference/migration/`
  - `server-data-migration.md`

### `docs/essays/`

用于存放偏说明性、表达性、非正式的长文。

- `docs/essays/我为自己做了一个AI私人知识和日常管家.md`

---

## 2. 命名约定

后续新增文档时，建议遵循：

- 一个主题一个目录；
- 目录内文件名尽量使用固定语义：
  - `architecture.md`
  - `plan.md`
  - `implementation-plan.md`
  - `progress.md`
  - `roadmap.md`
- 避免继续在 `docs/` 根目录平铺大量文档。

---

## 3. 当前建议

后续如果继续推进“知识资产商业化”，建议优先新增到：

- `docs/plans/knowledge-asset-commercialization/`
- `docs/architecture/agent-system/`
- 未来如需正式的资产架构，可新增：
  - `docs/architecture/asset-system/`

