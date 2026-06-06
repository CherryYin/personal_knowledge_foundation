# Phase B Memory Design

Last updated: 2026-05-25

## Purpose

Phase B makes **Memory** the shared intelligence substrate for the personal knowledge steward.

The goal is not to add another storage layer. The goal is to make the system consistently use long-term memory when it profiles the user, answers questions, drafts wiki pages, reviews generated knowledge, and explains recommendations.

```text
Sources / Notes / Chat / Todos / Documents
  -> reviewed or inferred memories
  -> memory retrieval
  -> profile, chat, wiki, review, discovery
```

## Core Principle

Memory should represent what the system believes it has learned about the user and their knowledge world.

It is different from:

- **Source**: raw evidence or imported material.
- **Note**: user-facing captured thought or generated summary.
- **Wiki**: stable, curated knowledge page.
- **Profile**: compact summary of the user.
- **Digest/Review**: temporary pending items.

Memory sits between raw records and intelligent behavior.

## Scope

Phase B includes:

1. General memory retrieval service.
2. User Profile generation based on Memory Tree.
3. Chat context injection from relevant memory.
4. Wiki draft/recompile using topic memory.
5. Optional memory creation from kept digest and generated documents.
6. Review path for pending conversation memories.

Phase B does not include:

- Full personalized discovery ranking. That is Phase C.
- Proactive reflection/notification workflows. That is Phase D.
- Major navigation restructuring. That is Phase A.

## Target Architecture

```text
Memory Store
  - memory_nodes
  - memory_edges
  - embeddings
  - source/wiki/note references

Memory Retrieval Service
  - semantic search
  - topic lookup
  - recent memory
  - high-confidence memory
  - source/wiki related memory

Consumers
  - Chat Agent
  - User Profile Builder
  - Wiki Compiler
  - Review Center
  - Discovery Scorer later in Phase C
```

## Memory Retrieval Service

Create a single service, conceptually:

```text
src/pkg/services/memory_retriever.py
```

Recommended public methods:

- `retrieve_for_query(user_id, query, limit)`
- `retrieve_for_profile(user_id, limit)`
- `retrieve_for_wiki(user_id, topic, source_ids, limit)`
- `retrieve_recent(user_id, days, limit)`
- `retrieve_by_relation(user_id, source_id/wiki_id/note_id, limit)`

Each result should include:

- memory node id
- title
- content/summary
- node type and level
- confidence
- freshness/stale state
- matched reason
- evidence references

## Retrieval Ranking

Initial ranking can be simple:

```text
score = semantic_similarity
      + topic_match_bonus
      + confidence_bonus
      + recency_bonus
      + relation_bonus
      - stale_penalty
```

Do not over-optimize ranking in Phase B. The priority is that all consumers use one consistent retrieval path.

## User Profile Integration

Current profile summaries should be upgraded from shallow stats to memory-informed summaries.

Profile generation should consider:

- stable topic memories
- recurring interests
- user preferences and working style
- completed todos and repeated projects
- high-confidence behavioral memories
- recently changed memories

Output should distinguish:

- long-term traits
- current interests
- knowledge domains
- preferred formats/tools
- uncertain assumptions

Profile updates should be reviewable if confidence is low.

## Chat Integration

Chat should retrieve memory before answering user questions.

Minimal behavior:

1. Classify whether the user question benefits from personal context.
2. Retrieve relevant memories.
3. Inject a compact memory context into the agent prompt.
4. Let the answer cite or mention memory usage when useful.

Avoid injecting the entire memory tree. Use small, ranked snippets.

## Wiki Integration

Wiki creation and recompilation should prefer memory when available.

Expected behavior:

- Topic memory can seed a new wiki page.
- Wiki suggestions should explain which memory triggered the update.
- Recompile should use memory + source evidence, not memory alone.
- Stale memory should not silently overwrite stable wiki content.

Wiki remains the curated durable layer; memory is the intelligence substrate.

## Digest And Documents Integration

Kept digest items and generated documents may create or update memory.

Rules:

- Pending digest does not become memory automatically.
- Only kept/saved digest can create memory.
- Generated documents can create memory only when explicitly saved or marked useful.
- Large documents should create topic/document summary memory, not embed the whole output as one memory.

## Conversation Memory Review

Conversation-derived memory should be reviewable before it becomes durable if it contains user traits, preferences, goals, or sensitive assumptions.

Review states:

- `pending_review`
- `accepted`
- `rejected`
- `merged`

Review UI can start small inside Review Center.

## Minimal Data Needs

Use existing memory tables where possible. Add fields only if needed.

Useful fields:

- `status`: active / archived / pending_review
- `confidence_score`
- `stale` / `stale_reason`
- `source_node_ids` or evidence references
- `last_used_at`
- `usage_count`

If `last_used_at` and `usage_count` do not exist, they can be deferred until retrieval quality needs feedback.

## Implementation Order

1. Build `memory_retriever.py` with typed retrieval result objects.
2. Add focused tests for retrieval filters and ranking behavior.
3. Wire User Profile generation to use retrieved memory context.
4. Wire Chat Agent to retrieve memory for personal-context questions.
5. Wire Wiki draft/recompile paths to use topic memory.
6. Add memory creation from kept Digest/Documents.
7. Add pending conversation memory review queue.
8. Update docs and UI copy after behavior stabilizes.

## Implementation Status

Status on 2026-05-25: Phase B minimal loop and first hardening pass implemented.

Completed:

- Added unified retrieval service in `src/pkg/services/memory_retriever.py`.
- Routed agent memory search through the unified retriever.
- Injected Memory Tree context into Action Agent system prompts.
- Grounded User Profile generation with Memory Tree context.
- Added Memory Tree context to Wiki compile flows and wiki recompile suggestion metadata.
- Created active memory from kept digest notes and saved generated documents.
- Added pending conversation memory queue to Review Center.
- Restored a simplified Memory Workbench with active / pending_review / archived filtering.
- Ensured default memory retrieval excludes pending-review memories until accepted.
- Added accept/reject/archive controls for pending conversation memories.
- Added merge-into-existing-memory action for pending memories.
- Added lightweight usage feedback in memory metadata: `last_used_at`, `usage_count`, `last_used_action`, and `last_used_query`.

Remaining hardening:

- Add broader integration tests with real Postgres/pgvector fixtures.
- Add dedicated low-confidence fact/profile suggestion queues in Phase D.

## Success Criteria

Phase B is complete when:

- Chat answers can use relevant long-term memory without manually selecting nodes.
- User Profile reflects Memory Tree content, not only raw note/source counts.
- Wiki suggestions explain memory triggers.
- Kept digest and saved documents can contribute to memory.
- Conversation-derived personal assumptions can be reviewed before becoming durable.
- There is one reusable memory retrieval service instead of scattered ad hoc queries.

## Risks

- **Over-injection**: too much memory can make chat noisy.
- **False profile assumptions**: inferred user traits need review when uncertain.
- **Memory duplication**: digest/document/chat paths may create repeated memories.
- **Stale memory**: old beliefs should not silently dominate answers.
- **Privacy sensitivity**: personal preferences and traits should remain inspectable and removable.

## Non-Goals

- Perfect ranking.
- Fully autonomous memory rewriting.
- Complete graph visualization redesign.
- Personalized external discovery scoring.
- Proactive notifications.
