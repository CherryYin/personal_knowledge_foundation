# OpenHuman-Inspired Design Summary

Last updated: 2026-05-22

This document summarizes the parts of the project that were inspired by OpenHuman-style personal AI workflows. It is not a claim of code reuse or one-to-one feature parity. The project borrows product and architecture ideas, then implements them with its own FastAPI/PostgreSQL/React stack.

## Reference Ideas

OpenHuman is positioned as a personal AI assistant/harness with persistent long-term memory, a local-first/privacy-oriented workflow, integrations, and a living knowledge graph or memory tree around the user's digital life.

Useful reference themes:

- Persistent personal memory across sessions.
- Human-inspectable memory rather than opaque chat history.
- A memory tree / knowledge graph that connects sources, notes, summaries, and agent context.
- External connectors for personal or work data.
- Background processing that turns raw activity into durable memory.
- A workspace UI where the user can review, keep, delete, or refine AI-generated knowledge.

Reference pages checked while writing this summary:

- `https://tinyhumans.ai/openhuman`
- `https://moge.ai/product/openhuman-by-tinyhumans`
- `https://launly.com/products/openhuman`

## Concepts Borrowed

### 1. Persistent Memory As A First-Class Layer

OpenHuman's main product idea is not just chat, but an assistant that remembers. This project borrows that idea by making memory its own durable database layer instead of treating memory as transient chat context.

Implemented mapping:

- `memory_nodes` stores durable compiled memories.
- `memory_embeddings` supports semantic retrieval over memory.
- `memory_edges` stores graph relationships among memory, sources, notes, wiki pages, and usage events.
- Memory is visible in the UI at `/memory`, not hidden inside the agent runtime.

Key files:

- `src/pkg/models/memory.py`
- `src/pkg/models/memory_edge.py`
- `src/pkg/api/memory.py`
- `src/pkg/services/memory_tree.py`
- `src/pkg/services/source_memory.py`
- `web/src/pages/MemoryTreePage.tsx`

### 2. Memory Tree / Knowledge Graph Instead Of Flat RAG

The project borrows the memory-tree direction: raw data should be progressively compiled into higher-level knowledge rather than only chunked and embedded.

Implemented mapping:

- Raw `sources` and `notes` remain evidence.
- Source-level memory summarizes one source into reusable context.
- Batch source memory groups short/low-content sources.
- Daily/global memory compiles temporary notes into day-level memory.
- Topic memory compiles selected memory nodes into higher-level topic memory.
- Memory graph visualization shows a node's neighboring memory and evidence edges.

Design difference from OpenHuman:

- This project keeps the layers explicit and database-backed: `sources` / `notes` -> `memory_nodes` -> `wiki_pages`.
- It emphasizes reviewable knowledge artifacts rather than fully autonomous memory mutation.

### 3. Human Review Before Long-Term Commitment

A strong OpenHuman-style pattern is that the system can ingest and summarize a lot, but the human should still be able to inspect and decide what becomes durable knowledge.

Implemented mapping:

- RSS digests are created as `note_type="digest"` with `status="pending_review"`.
- Digest items can be kept, merged, or dismissed.
- Pending digest items expire after 7 days unless kept.
- arXiv/GitHub search results are temporary connector cache items until the user clicks Save.
- Unsaved connector search results expire after 7 days.

Key files:

- `web/src/pages/DigestPage.tsx`
- `src/pkg/api/notes.py`
- `src/pkg/models/connector_cache.py`
- `src/pkg/services/connector_cache.py`
- `src/pkg/api/connectors.py`

### 4. External Connectors As Memory Inputs

OpenHuman emphasizes connecting external tools and data sources. This project implements a narrower but concrete version focused on knowledge work.

Implemented connectors:

- RSS discovery/fetching for web feeds.
- arXiv paper search and save into `article` sources.
- GitHub repository search and save into `github` sources.
- Daily trend collection for arXiv and GitHub, disabled by default.

Design difference from OpenHuman:

- The current connector set is intentionally small and research/developer-focused.
- Connectors produce reviewable sources first; they do not automatically become trusted long-term knowledge without later memory/wiki compilation.

### 5. Agent Toolbelt With Memory-Aware Actions

OpenHuman's framing includes a full agent toolbelt. This project borrows that direction by giving the assistant access to structured knowledge operations.

Implemented mapping:

- Tools can search/read knowledge and memory.
- Agent runs/events are recorded.
- Pending conversation memory can be extracted and marked for review.
- User profiles/preferences are stored separately from raw chat.

Key files:

- `src/pkg/services/tools.py`
- `src/pkg/services/agent_runs.py`
- `src/pkg/services/agent_memory.py`
- `src/pkg/models/agent_run.py`
- `web/src/pages/AgentWorkspacePage.tsx`
- `web/src/pages/UserProfilePage.tsx`

### 6. Inspectable Workspace UI

OpenHuman-style systems need a UI where memory is not a black box. This project implements a web workspace for inspecting and managing knowledge.

Implemented mapping:

- `/sources`: source ingestion, connector search/save, RSS views.
- `/notes`: note library and note details.
- `/memory`: memory list, topic compile, details, edges, graph visualization.
- `/wiki`: stable knowledge pages and wiki suggestions.
- `/wiki/digest`: review/keep/merge digest summaries.
- `/calendar`: daily knowledge calendar and todos.
- `/completed-todos`: completed todo history.

## What Was Not Borrowed Directly

The project does not currently attempt to reproduce all OpenHuman claims or UX details.

Not implemented or intentionally different:

- No 1-billion-token proprietary memory layer.
- No broad 100+ third-party integration marketplace.
- No desktop-native app shell.
- No meeting bot or voice/visual companion interface.
- No fully autonomous always-on personal agent by default.
- No implicit memory writes without project-specific review paths.

## Current Project Interpretation

The project's interpretation of the OpenHuman idea is:

```text
Personal AI memory should be durable, inspectable, source-backed, and user-governed.
```

This leads to the current architecture:

```text
Connectors / uploads / notes / chat
  -> temporary review queues and raw evidence
  -> source memory / daily memory / topic memory
  -> graph edges and retrieval
  -> stable wiki pages and agent context
```

## Product Boundary

OpenHuman is a broad personal AI assistant. This project is currently closer to a personal knowledge graph and research/developer memory workspace.

The strongest overlap is the memory architecture and reviewable workspace pattern. The strongest difference is scope: this project prioritizes explicit knowledge management, source traceability, and controlled persistence over broad automation.
