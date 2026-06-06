# Memory Tree Roadmap

Last updated: 2026-05-21

This document captures the current Memory Tree state and the remaining plan so the roadmap is not lost between sessions.

## Current Snapshot

### Code Already In Place

- **Schema**: `memory_nodes` and `memory_embeddings` exist via Alembic migrations.
  - Model: `src/pkg/models/memory.py`
  - Migrations: `alembic/versions/c1d2e3f4a5b6_add_memory_nodes.py`, `alembic/versions/e2f3a4b5c6d7_add_memory_embeddings.py`
- **Source memory**: one `MemoryNode(node_type="source", level="source")` can be created or updated per `Source`.
  - Service: `src/pkg/services/source_memory.py`
  - Backfill script: `scripts/backfill_source_memory.py`
  - RSS fetch hook: `src/pkg/services/rss_fetcher.py`
- **Daily/global memory**: daily temporary-note summarization writes `MemoryNode(node_type="global", level="day")`.
  - Service: `src/pkg/services/daily_summarizer.py`
- **Topic memory**: manual topic compilation can aggregate source/global/topic memory nodes into `MemoryNode(node_type="topic")`.
  - Service: `src/pkg/services/memory_tree.py`
  - Endpoint: `POST /memory/topics/compile`
- **Embeddings**: memory nodes get title/summary/content embeddings through `upsert_memory_embedding`.
  - Service: `src/pkg/services/memory_tree.py`
- **Retrieval**: memory nodes are included in SQL and vector retrieval.
  - Service: `src/pkg/services/retriever.py`
- **Wiki bridge**: memory changes can create wiki recompile suggestions.
  - Service: `src/pkg/services/wiki_recompile.py`
- **API/UI**: memory nodes can be listed, opened, filtered, and manually compiled from the web UI.
  - API: `src/pkg/api/memory.py`
  - Frontend API: `web/src/lib/api/memory.ts`
  - Page: `web/src/pages/MemoryTreePage.tsx`

### Database State On 2026-05-21

Connection checked: `postgresql+asyncpg://kg_user:kg_password@localhost:5433/knowledge_graph`.

- Alembic version: `f3a4b5c6d7e8`
- `memory_nodes`: 6 total
- `memory_nodes` by type/level: 6 `source/source`
- `memory_embeddings`: 5 total
- `sources`: 577 total
- Sources with source memory: 6
- Sources still missing source memory: 570
- `wiki_pages`: 1 total
- `wiki_recompile_suggestions`: none currently

Interpretation: the Memory Tree infrastructure exists, but the data layer is almost empty. The first practical task is to backfill source memory and regenerate missing embeddings.

### Verified Operations

- Backfill dry-run has been tested successfully.
  - Command: `.venv/bin/python scripts/backfill_source_memory.py --dry-run`
- Actual source memory backfill has been tested successfully.
  - Command pattern: `.venv/bin/python scripts/backfill_source_memory.py --limit <N>`
- Short-source batch memory mode has been added for low-content sources.
  - Command pattern: `.venv/bin/python scripts/backfill_source_memory.py --batch-short-sources --short-threshold 1000 --batch-size 20`
- RSS/web low-value filtering has been added before Source creation.
  - Filters obvious community-maintenance and non-technical daily topics.
  - Controlled by `RSS_FILTER_LOW_VALUE`.
  - Filtered count is recorded in feed source metadata as `last_filtered_count`.
- Memory embedding repair script has been added.
  - Dry-run: `.venv/bin/python scripts/repair_memory_embeddings.py --dry-run`
  - Repair: `.venv/bin/python scripts/repair_memory_embeddings.py --limit 20`
- Backfill FK/rollback failure was fixed after testing.
  - Root cause 1: `memory_embeddings` could be inserted before the new `memory_nodes` row was flushed.
  - Root cause 2: after `session.rollback()`, ORM `Source` objects became expired and later attribute access caused `MissingGreenlet`.
  - Fix: `upsert_memory_embedding` flushes the memory node first; backfill loops keep source snapshots and reload sources per write.
  - Known residue on 2026-05-21: 1 memory node is missing embedding and should be repaired later.

## Original Architecture Plan Context

The older architecture docs described a staged evolution:

1. **Stage 0**: Markdown/wiki accumulation, minimal infrastructure.
2. **Stage 1**: PostgreSQL + pgvector, `sources`/`notes`, SQL/vector Retriever.
3. **Stage 2**: L3 `wiki_pages`, manual Compiler Agent for high-value topics.
4. **Stage 3**: incremental compiler, cross-layer graph, Linter Agent.
5. **Stage 4**: web visualization, Analyst Agent, multi-agent orchestration.

Memory Tree is a newer combined layer that partially pulls forward Stage 3/4 ideas: source memory, global memory, topic memory, retrieval integration, and a basic UI are already present, but automation and lifecycle management are still missing.

## North Star

Memory Tree should become the durable middle layer between raw materials (`sources`/`notes`) and stable knowledge pages (`wiki_pages`):

```text
L1 raw inputs: sources, notes, RSS articles, conversations
  + external connectors: arXiv papers, GitHub repositories
  -> Source / Daily / Conversation Memory nodes
  -> Topic / Project / Domain Memory nodes
  -> Wiki pages and agent answers
```

The key principle is: **raw inputs are evidence, memory nodes are reusable compiled context, wiki pages are stable human-reviewed knowledge**.

## Remaining Work Plan

### Phase 1 — Make The Existing MVP Operational

Goal: turn the current code into a usable memory index over existing data.

- [x] Run a dry-run source memory backfill and inspect candidate count.
  - Command: `.venv/bin/python scripts/backfill_source_memory.py --dry-run`
- [x] Confirm historical source memory backfill can run successfully in batches.
  - Suggested command: `.venv/bin/python scripts/backfill_source_memory.py --limit 20`
- [ ] Continue historical source memory backfill until coverage is acceptable.
  - For mixed content, prefer `.venv/bin/python scripts/backfill_source_memory.py --batch-short-sources --short-threshold 1000 --batch-size 20 --limit 100`.
  - Use single-source backfill for longer, denser sources.
- [ ] Add operational stats to the script output.
  - Count sources with/without memory.
  - Count memory nodes missing embeddings.
  - Count failed LLM summaries separately from fallback summaries.
- [x] Add a repair script or mode for missing memory embeddings.
  - Current DB has at least 1 memory node missing embedding after earlier failed backfill attempts.
  - Script: `scripts/repair_memory_embeddings.py`
- [x] Add guards to avoid wasting LLM calls on empty `raw_content`.
- [x] Add batch summarization mode for short sources.
  - Batch nodes use `node_type="source"` and `level="batch"`.
  - Source evidence remains traceable through `derived_from_sources`.
- [x] Add RSS/web low-value filtering before new source creation.
  - Removes obvious community maintenance and non-technical daily topics from future ingestion.
- [ ] Verify tests for the MVP path.
  - `tests/test_source_memory.py`
  - `tests/test_memory_tree.py`
  - `tests/test_daily_summarizer_memory.py`

### Phase 2 — Improve Manual Topic Compilation

Goal: make topic memory compilation controllable and inspectable.

- [x] Let the UI select seed nodes explicitly before compiling a topic.
  - Current UI only accepts a topic string and `limit=30`.
- [x] Add API support for previewing candidate seed nodes.
  - Example: `GET /memory/topics/candidates?topic=...`
  - Return matched memory nodes with simple relevance reasons.
- [x] Improve seed selection from keyword `ILIKE` to semantic retrieval with keyword fallback.
  - Use memory embeddings for semantic search.
  - Combine semantic score, recency, node type, and explicit selection.
- [ ] Store topic compile provenance in `metadata`.
  - Prompt version.
  - Seed strategy.
  - Seed node IDs.
  - LLM model.
- [ ] Add manual recompile for an existing topic node.
- [ ] Add markdown rendering for memory content in the UI instead of raw `<pre>`.
- [ ] Add links from memory detail to derived sources/notes/wiki suggestions.

### Phase 3 — Add Automatic Memory Growth

Goal: new inputs should gradually grow and refresh the tree without manual babysitting.

- [ ] Create source memory automatically for all new URL/PDF/article sources after ingestion.
  - RSS path already has a hook; verify normal source upload/create paths.
- [x] Create conversation memory extraction.
  - Extract `preference`, `decision`, `pattern`, `project_context`, and `open_question` memories from conversations/agent runs.
- [ ] Create project/domain memory levels.
  - Candidate levels: `project`, `domain`, `month`, `quarter`.
  - These should compile from source/global/conversation/topic nodes.
- [ ] Add a scheduled incremental compiler.
  - Detect changed/new child nodes.
  - Mark parent topic/project/domain nodes stale.
  - Recompile stale nodes in small batches.
- [ ] Add automatic topic suggestions.
  - Cluster new source/global memory nodes.
  - Suggest topic names before compiling.
  - Keep human approval for high-level persistent topics.

### Phase 3.5 — Add Research And Code Connectors

Goal: introduce two high-value external data sources that can feed `sources`, source memory, topic memory, and wiki pages.

- [x] Add arXiv article connector.
  - Source type: `article`.
  - External API: arXiv API.
  - Capabilities: search papers by query, author, category, date range, and paper id.
  - Store metadata: arXiv id, title, authors, abstract, categories, published/updated dates, PDF URL, entry URL, DOI if available.
  - Ingestion path: create/update `Source(source_type="article")` with abstract and optionally fetched PDF/text.
  - Summarization path: summarize paper abstract first; optionally fetch full PDF later for deeper source memory.
  - Memory path: create source memory after ingestion, then allow topic compile from paper memories.
  - UI/API idea: `POST /connectors/arxiv/search`, `POST /connectors/arxiv/import`, `POST /sources/{id}/summarize-paper`.
- [x] Add GitHub repository connector.
  - Source type: `github`.
  - External API: GitHub API.
  - Capabilities: search repositories by query/language/topic/stars/date; import selected repo metadata.
  - Store metadata: repo full name, owner, description, topics, language, stars, forks, default branch, pushed_at, clone URL, HTML URL, license.
  - Ingestion path: create/update `Source(source_type="github")` for repo-level records first.
  - Summarization path: summarize README/repo metadata initially; later optionally inspect file tree and selected files.
  - Memory path: create source memory for repo summaries; later compile project/domain memory from GitHub sources.
  - UI/API idea: `POST /connectors/github/search`, `POST /connectors/github/import`, `POST /sources/{id}/summarize-repo`.
- [x] Add connector safety and dedupe rules.
  - Dedupe arXiv by arXiv id / DOI / canonical URL.
  - Dedupe GitHub by `owner/repo` canonical URL.
  - Respect API rate limits and store fetch timestamps in `metadata`.
  - Keep imported records reviewable before expensive full-text/PDF/repo summarization.
- [x] Decide connector execution shape.
  - Start as backend API + scripts before building a large UI.
  - Add frontend search/import panels only after API flow is stable.

### Phase 4 — Memory Lifecycle And Quality Control

Goal: memory should not become a stale pile of summaries.

- [ ] Add lifecycle fields to memory nodes or a side table.
  - `last_used_at`
  - `usage_count`
  - `last_verified_at`
  - `status`: `active`, `stale`, `archived`, `rejected`
- [ ] Implement recall accounting.
  - Update usage counters when a memory node is returned by search or used by an agent.
- [ ] Implement confidence and decay.
  - Use `confidence_score` meaningfully.
  - Lower confidence for old unused memories.
  - Archive low-confidence memories instead of deleting them.
- [ ] Add duplicate detection.
  - Similar source memories.
  - Overlapping topic memories.
  - Duplicate wiki/memory summaries.
- [ ] Add conflict detection.
  - Memories that make incompatible claims.
  - Topic memory contradicting source evidence.
- [ ] Add stale evidence detection.
  - Parent memory compiled from child nodes that changed later.
  - RSS/news/article memories older than a configured threshold.

### Phase 5 — Graph Model And Cross-Layer Evidence

Goal: replace ad-hoc arrays with explicit relationships that can support graph traversal and visualization.

- [x] Add a `memory_edges` table or equivalent graph representation.
  - `from_node_id`
  - `to_node_id`
  - `edge_type`: `derived_from`, `supports`, `contradicts`, `refines`, `duplicates`, `mentions`
  - `weight`
  - `metadata`
- [x] Migrate or mirror `child_node_ids` into edges.
- [x] Link memory nodes to sources, notes, chunks, and wiki pages as first-class edges.
- [x] Link memory nodes to agent runs as first-class edges.
- [x] Add graph retrieval.
  - Start from memory/vector search results.
  - Expand to supporting sources and parent topic/wiki nodes.
- [ ] Re-evaluate Apache AGE only after the relational edge model is useful.
  - Do not add AGE just for visualization.

### Phase 6 — Wiki Integration

Goal: Memory Tree should feed stable wiki pages while preserving human control.

- [x] Make wiki recompile suggestions visible and actionable from Memory UI.
- [x] Add “compile topic memory into wiki draft”.
- [x] Add “attach memory evidence to wiki page”.
- [x] Add wiki page stale indicators when related memory nodes change.
- [x] Add human review workflow.
  - pending suggestion
  - accepted into draft
  - rejected
  - applied
- [x] Keep wiki pages as higher-confidence, human-reviewed artifacts; do not auto-overwrite them silently.

### Phase 7 — Frontend Memory Workbench

Goal: make Memory Tree understandable and editable.

- [x] Add pagination/server-side search to `MemoryTreePage`.
  - Current UI fetches up to 200 nodes.
- [x] Add selectable seed nodes for compile.
- [x] Add node detail tabs.
  - Content
  - Evidence
  - Children
  - Parents
  - Metadata
  - Compile history
- [x] Add actions.
  - Recompile
  - Archive
  - Restore
  - Edit title/summary
  - Open source/note/wiki
- [x] Add graph visualization once edges exist.
- [x] Add filters for `level`, `status`, `has_embedding`, `stale`, and `source`.

### Phase 8 — Agent Integration

Goal: agents should use memory as durable context, not just search raw notes.

- [x] Add dedicated memory tools.
  - `search_memory`
  - `read_memory_node`
  - `list_related_memory`
  - `create_memory_from_conversation`
- [x] Update action/retriever prompts to prefer high-level memory first, then drill down to evidence.
- [x] Record which memory nodes an agent used in `agent_runs` or stats.
- [x] Extract new memories from completed agent runs.
- [x] Add guardrails so agents cannot silently create high-confidence memories without review.

## Suggested Next 3 Tasks

1. **Continue source memory coverage**
   - Keep running successful backfill batches until useful historical sources are covered.
   - Track skipped/failed/fallback counts so the coverage number is meaningful.
2. **Repair embedding coverage**
   - Run `.venv/bin/python scripts/repair_memory_embeddings.py --dry-run`.
   - Then run `.venv/bin/python scripts/repair_memory_embeddings.py --limit 20`.
3. **Improve topic compile UX**
   - Add candidate preview and seed-node multi-select to `MemoryTreePage`.

## Planned External Data Sources

- **arXiv papers**: query papers through arXiv API, import them as `article` sources, then summarize abstracts/PDFs into source memory.
- **GitHub repositories**: query repositories through GitHub API, import them as `github` sources, then summarize README/repo metadata into source memory.

## Done Criteria For The Next Milestone

The next milestone is complete when:

- At least 80% of useful historical sources have source memory nodes.
- Every memory node has a memory embedding or a recorded embedding failure reason.
- The Memory UI can select seed nodes and compile a topic from those explicit seeds.
- Topic memory detail links back to the evidence sources/notes.
- Retrieval results include memory nodes with useful previews and evidence paths.

## Notes And Cautions

- Do not jump straight to Apache AGE before the basic `memory_edges` relationship model is useful.
- Do not auto-overwrite wiki pages from memory compilation; keep human review.
- Avoid generating source memory for empty or low-value RSS/forum noise unless filtered.
- Keep prompt versions in metadata so old memory nodes can be recompiled intentionally.
- Treat Memory Tree as compiled context, not as the source of truth; sources/notes remain evidence.
