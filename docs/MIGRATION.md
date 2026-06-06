# Docs Migration Note

Last updated: 2026-06-06

已将原先分散在 `architectures/` 与 `docs/` 根目录下的文档，统一迁移到 `docs/` 目录内，并按主题归类。

## 已迁移的原路径

- `architectures/current-architecture-modification-plan.md`
  -> `docs/architecture/current-state/plan.md`
- `architectures/current-architecture-modification-progress.md`
  -> `docs/architecture/current-state/progress.md`
- `architectures/information-summary-memory-wiki-agent-architecture.md`
  -> `docs/architecture/knowledge-pipeline/architecture.md`
- `architectures/agent-tool-skill-architecture.md`
  -> `docs/architecture/agent-system/architecture.md`

其余平铺文档也已迁移到 `docs/plans/`、`docs/roadmaps/`、`docs/reference/`、`docs/essays/` 下的对应目录。

## 后续约束

- 不再新增 `architectures/` 平铺文档。
- 新文档统一放入 `docs/` 中的对应主题目录。
- 如某主题开始同时拥有 `architecture`、`plan`、`roadmap`、`progress`，应为其建立单独文件夹。

