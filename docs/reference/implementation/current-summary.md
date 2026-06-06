# Current Implementation Summary

Last updated: 2026-05-22

This document summarizes the major features currently implemented in the personal knowledge graph project.

## Architecture Overview

The project is a FastAPI + PostgreSQL/pgvector + React application for personal knowledge management and agent memory.

Core layers:

```text
Raw inputs
  sources, files, RSS articles, arXiv papers, GitHub repositories, notes, chat runs

Compiled memory
  source memory, batch source memory, daily/global memory, topic memory, conversation memory

Stable knowledge
  wiki pages, wiki-source links, wiki-memory links, recompile suggestions

User workflow
  review queues, digest keep/merge/delete, connector Save, calendar todos, graph visualization
```

## Backend Modules

### Sources

Purpose: store raw or imported evidence items.

Implemented capabilities:

- Source CRUD/list/detail/delete.
- File upload and text extraction.
- Source embeddings and source chunks.
- RSS feed parent/article/snapshot source organization.
- `github` source type for GitHub repositories.
- `article` source type for arXiv papers.
- GitHub embedding strategy uses repo-level metadata summary rather than full README content.

Key files:

- `src/pkg/models/source.py`
- `src/pkg/api/sources.py`
- `src/pkg/schemas/source.py`
- `web/src/pages/SourcesPage.tsx`
- `web/src/pages/SourceDetailPage.tsx`

### Notes

Purpose: store human-written or generated notes.

Implemented capabilities:

- Note CRUD/list/detail/delete.
- Note upload.
- Markdown storage in object storage.
- Note embeddings.
- Digest notes as reviewable generated summaries.
- Digest merge, keep, and delete.
- Pending digest expiry after 7 days unless kept.

Key files:

- `src/pkg/models/note.py`
- `src/pkg/api/notes.py`
- `src/pkg/schemas/note.py`
- `web/src/pages/NotesPage.tsx`
- `web/src/pages/NoteDetailPage.tsx`
- `web/src/pages/DigestPage.tsx`

### Memory Tree

Purpose: maintain durable reusable context between raw evidence and stable wiki pages.

Implemented capabilities:

- `memory_nodes` for source/topic/global/conversation memory.
- `memory_embeddings` for semantic memory retrieval.
- Source-level memory generated from sources.
- Batch memory for short sources.
- Daily/global memory from temporary notes.
- Manual topic memory compilation from selected seed nodes.
- Memory metadata for status, stale flags, compile history, and input strategy.
- Memory graph edges to sources, notes, wiki pages, and other memory nodes.
- Memory graph visualization in the frontend.

Key files:

- `src/pkg/models/memory.py`
- `src/pkg/models/memory_edge.py`
- `src/pkg/api/memory.py`
- `src/pkg/services/memory_tree.py`
- `src/pkg/services/source_memory.py`
- `src/pkg/services/memory_edges.py`
- `scripts/backfill_source_memory.py`
- `scripts/repair_memory_embeddings.py`
- `web/src/pages/MemoryTreePage.tsx`

### Wiki

Purpose: keep stable, human-reviewable long-term knowledge pages.

Implemented capabilities:

- Wiki page CRUD/list/detail.
- Wiki page embeddings.
- Wiki-source evidence links.
- Wiki-memory links.
- Draft creation from memory.
- Recompile suggestions when related memory/source changes.
- Review/stale metadata for wiki pages.
- Wiki rules page for lightweight workflow conventions.

Key files:

- `src/pkg/models/wiki.py`
- `src/pkg/api/wiki.py`
- `src/pkg/services/wiki_recompile.py`
- `web/src/pages/WikiPage.tsx`
- `web/src/pages/WikiDetailPage.tsx`
- `web/src/pages/WikiSuggestionsPage.tsx`
- `web/src/pages/WikiRulesPage.tsx`

### Retrieval And Search

Purpose: retrieve relevant knowledge across raw and compiled layers.

Implemented capabilities:

- SQL and vector search modes.
- Hybrid retrieval over sources, notes, wiki pages, source chunks, and memory nodes.
- Search result routing in the frontend.
- Agent tools can search/read memory and knowledge.

Key files:

- `src/pkg/services/retriever.py`
- `src/pkg/services/tools.py`
- `src/pkg/api/knowledge.py`
- `web/src/pages/SearchPage.tsx`
- `web/src/components/SearchResultCard.tsx`

### External Connectors

Purpose: bring in high-value external knowledge sources.

Implemented connectors:

- RSS discovery and feed fetching.
- arXiv search and save.
- GitHub repository search and save.
- Daily arXiv/GitHub trend collection.

Lifecycle behavior:

- Connector search results are cached as temporary items.
- Unsaved connector results expire after 7 days.
- Clicking Save creates or updates a Source and marks the cache item as saved.
- arXiv is saved as `source_type="article"`.
- GitHub is saved as `source_type="github"`.
- GitHub source memory/embedding uses repo summary metadata; README remains available for human review.

Key files:

- `src/pkg/api/connectors.py`
- `src/pkg/services/connectors.py`
- `src/pkg/models/connector_cache.py`
- `src/pkg/services/connector_cache.py`
- `src/pkg/models/connector_trend.py`
- `src/pkg/services/connector_trends.py`
- `scripts/collect_connector_trends.py`
- `web/src/lib/api/connectors.ts`
- `web/src/pages/SourcesPage.tsx`

### RSS And Digest

Purpose: convert feed articles into reviewable summaries.

Implemented capabilities:

- RSS discovery from web/article source URLs.
- RSS source fetching.
- Low-value RSS filtering.
- RSS summary generation into digest notes.
- Digest review queue with Keep, Delete, and Merge.
- Pending digest retention window of 7 days.

Defaults:

- Startup auto-fetch is disabled by default.
- Auto-summary is disabled by default.

Key files:

- `src/pkg/services/rss_discovery.py`
- `src/pkg/services/rss_fetcher.py`
- `src/pkg/services/rss_summarizer.py`
- `src/pkg/config.py`
- `web/src/pages/DigestPage.tsx`

### Calendar And Todos

Purpose: expose knowledge/time activity and daily task tracking.

Implemented capabilities:

- Calendar view combining notes and sources by date.
- Daily todo/reminder creation.
- Todo completion and deletion.
- Reminder display for recent incomplete todos.
- Completed todo history page.
- Week/month/year completed-todo views.

Key files:

- `src/pkg/models/calendar_reminder.py`
- `src/pkg/api/calendar_reminders.py`
- `web/src/pages/CalendarPage.tsx`
- `web/src/pages/CompletedTodosPage.tsx`
- `web/src/lib/api/calendar-reminders.ts`

### Agent Workspace And Profiles

Purpose: support agent runs, tools, and user-specific behavior.

Implemented capabilities:

- Chat/action agent endpoints.
- Agent run/event persistence.
- Tool calls for knowledge and memory operations.
- User profile/preferences page.
- Pending conversation memory creation.

Key files:

- `src/pkg/api/action.py`
- `src/pkg/services/action_agent.py`
- `src/pkg/services/agent_runs.py`
- `src/pkg/services/agent_memory.py`
- `src/pkg/services/tools.py`
- `web/src/pages/ChatPage.tsx`
- `web/src/pages/AgentWorkspacePage.tsx`
- `web/src/pages/UserProfilePage.tsx`

## Frontend Routes

Main routes currently available:

- `/` — chat
- `/search` — global search
- `/notes` — notes list
- `/notes/:id` — note detail
- `/sources` — sources and connector search/save
- `/sources/:id` — source detail
- `/memory` — memory tree and graph visualization
- `/wiki` — wiki index
- `/wiki/:id` — wiki detail
- `/wiki/digest` — digest review queue
- `/wiki/writing` — writing view
- `/wiki/suggestions` — wiki recompile suggestions
- `/wiki/rules` — wiki workflow rules
- `/calendar` — calendar and todos
- `/completed-todos` — completed todo history
- `/skills` — skills
- `/profiles` — agent profiles
- `/workspace` — agent workspace
- `/profile` — user profile
- `/stats` — dashboard stats
- `/admin/users` — admin user management

Key files:

- `web/src/App.tsx`
- `web/src/components/Layout.tsx`

## Data Lifecycle Summary

### Temporary Data

Temporary by default:

- Unsaved arXiv/GitHub connector search results.
- Pending digest notes.
- Calendar incomplete todos remain actionable until completed or deleted.

Retention rules:

- Connector search results expire after 7 days unless saved.
- Digest notes expire after 7 days unless kept.
- Completed todos are preserved and visible in `/completed-todos`.

### Durable Data

Durable by default:

- Saved sources.
- Human-created notes.
- Kept or merged digests.
- Memory nodes.
- Wiki pages.
- Completed todos.

### Reviewable Data

Review queues:

- Digest pending review.
- Imported sources with `review_status` metadata.
- Wiki recompile suggestions.
- Pending conversation memory.

## Important Operational Commands

Database migrations:

```bash
poetry run alembic upgrade head
```

Backfill source memory:

```bash
.venv/bin/python scripts/backfill_source_memory.py --limit 20
```

Batch short-source memory:

```bash
.venv/bin/python scripts/backfill_source_memory.py --batch-short-sources --short-threshold 1000 --batch-size 20
```

Repair memory embeddings:

```bash
.venv/bin/python scripts/repair_memory_embeddings.py --dry-run
.venv/bin/python scripts/repair_memory_embeddings.py --limit 20
```

Collect connector trends manually:

```bash
python scripts/collect_connector_trends.py --user-id <USER_ID>
```

Frontend build:

```bash
npm --prefix web run build
```

Backend focused tests used recently:

```bash
poetry run pytest tests/test_connectors.py tests/test_source_memory.py -q
```

## Current Defaults And Safety Choices

- RSS startup auto-fetch is disabled by default.
- RSS auto-summary is disabled by default.
- Connector daily trends auto-collection is disabled by default.
- arXiv 429 responses are retried and then skipped rather than crashing the whole trend run.
- GitHub source embeddings use repo summary metadata instead of embedding full README by default.
- Digest and connector search results require explicit user action before becoming durable knowledge.

## Known Notes

- Frontend builds succeed but still show Vite large chunk warnings. This is a build-size warning, not a runtime failure.
- Some API tests using `TestClient` have shown environment-specific hangs in the current sandbox, while focused service tests and frontend builds pass.
- After adding new migrations, run `poetry run alembic upgrade head` before using the new retention/cache tables and fields.
