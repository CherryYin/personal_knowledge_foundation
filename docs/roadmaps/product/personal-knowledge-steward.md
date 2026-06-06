# Personal Knowledge Steward Roadmap

Last updated: 2026-05-25

This roadmap translates the long-term product goal into staged implementation work.

## Vision

Build a personal knowledge steward that can:

- Record daily life and knowledge.
- Understand the user's preferences, goals, and working style.
- Compile sources, notes, conversations, todos, and documents into long-term memory.
- Proactively discover useful papers, repositories, feeds, and web knowledge.
- Answer questions using personal memory, stable wiki knowledge, raw evidence, and real-time information.

## Current Product Shape

Top-level areas:

- **Home**: daily steward desk and quick entry points.
- **Chat**: question answering, writing, and agent workflows.
- **Knowledge**: Sources, Notes, Documents, Wiki.
- **Intelligence**: Memory, Discover, Review, Profile.
- **Life**: Calendar, completed todos, dashboard.
- **System**: settings, skills, agents, workspace, advanced tools.

Conceptual flow:

```text
Sources / Notes / Documents / Chat / Todos
  -> Review when needed
  -> Memory Tree
  -> Profile / Chat / Wiki / Discover
```

## Phase A: Information Architecture Cleanup

Purpose:

```text
Make the current system feel coherent before adding more intelligence.
```

Status on 2026-05-25: **mostly implemented; final polish remains**.

Completed:

- Added Home dashboard at `/` with review, memory, search, wiki, documents, and recent todo entry points.
- Moved Chat to `/chat`.
- Added Discover shell at `/discover`.
- Added Review Center at `/review` with live queue counts/previews for Digest Review, Wiki Suggestions, imported connector Sources, and conversation memories.
- Added Settings & Advanced shell at `/settings`.
- Reorganized sidebar into Steward, Knowledge, Intelligence, Life, and System groups.
- Renamed visible navigation concepts: Writing -> Documents, Done -> Completed, Stats -> Dashboard.
- Added redirects for old routes.
- Added grouped subnavigation for Knowledge pages: Sources, Notes, Documents, and Wiki.
- Added grouped subnavigation for Intelligence pages: Memory, Discover, Review, and Profile.
- Removed duplicated Review/Documents workspace cards from Wiki so Wiki only manages stable knowledge pages and wiki rules.
- Renamed the Wiki landing header from workspace language to Stable Knowledge.
- Added `/sources?review=imported` filtered view for imported-source review.

Still pending:

- Add richer Home widgets after Memory retrieval stabilizes.
- Add a real Discover item model/page in Phase C.
- Decide whether Wiki should stay top-level or move fully under Knowledge in a later navigation pass.

## Phase B: Memory As The System Center

Design doc: `docs/roadmaps/memory/phase-b-design.md`

Purpose:

```text
Make Memory the shared context layer for agent, profile, wiki, discovery, and reflection.
```

Status on 2026-05-25: **minimal loop plus first hardening pass implemented**.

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
- Added accept/reject/archive and merge actions for pending conversation memories.
- Added lightweight usage feedback metadata (`last_used_at`, `usage_count`, `last_used_action`, `last_used_query`).
- Added Phase B review queues for low-confidence memory facts and profile update suggestions.

Remaining hardening:

- Add broader integration tests with real Postgres/pgvector fixtures.

Success criteria:

- Chat answers can use relevant long-term memory without manually selecting nodes.
- User Profile reflects Memory Tree content, not only raw note/source counts.
- Wiki suggestions explain memory triggers.
- Kept digest and saved documents can contribute to memory.
- Conversation-derived personal assumptions can be reviewed before becoming durable.
- There is one reusable memory retrieval service instead of scattered ad hoc queries.

## Phase C: Personalized Discovery

Purpose:

```text
Discover not what is globally popular, but what is useful for this user.
```

Status on 2026-05-26: **implemented, including first future-enhancement pass**.

Completed:

- Added unified discovery item model and lifecycle (`recommended`, `kept`, `saved`, `dismissed`).
- Built real Discover page backed by `/discovery` APIs.
- Generates recommendations from connector search cache, connector trend signals, RSS articles, and saved web/article sources.
- Adds personalized ranking signals from profile interests, memory similarity, credibility, popularity/trend score, novelty, and keep/dismiss history.
- Added "why recommended" explanations.
- Added keep/save/dismiss feedback loop.
- Feeds discovery feedback counts back into User Profile metadata.
- Added provider-specific domain/source quality scoring for Web/RSS recommendations.
- Added fine-grained discovery preference learning for domains, topics, languages, and source types.
- Added manual external Web search result ingestion into the Discovery queue.
- Added live Tavily Web Search ingestion from Discover so Web recommendations can be fetched and imported automatically when `TAVILY_API_KEY` is configured.

Remaining hardening:

- Continue tuning quality-domain lists and preference weights with real usage data.
- Add additional external search providers beyond Tavily if needed.

Primary deliverables:

- Real Discover page and unified discovery item model.
- Personalized arXiv/GitHub/RSS/Web recommendations.
- Keep/save/dismiss feedback loop.
- Ranking by recency, popularity, profile match, memory similarity, novelty, credibility, and user feedback.
- "Why recommended" explanations.
- Feedback from accepted/dismissed items into Profile and discovery preferences.

Suggested order:

1. Define discovery item lifecycle.
2. Build Discover page using existing connector trends.
3. Add personalized scoring layer.
4. Add keep/dismiss feedback storage.
5. Explain recommendations using matched profile/memory signals.
6. Feed accepted/dismissed items back into profile and discovery preferences.

## Phase D: Reflection And Proactive Stewardship

Purpose:

```text
Make the system proactively summarize, maintain, and guide the user's knowledge life.
```

Primary deliverables:

- Daily/weekly/monthly reflection.
- Completed todos -> weekly review.
- Profile update suggestions.
- Low-confidence fact review.
- Memory hygiene agent.
- Wiki maintenance suggestions.
- Goal tracking.
- Proactive notifications.

## Phase E: Product Hardening

Purpose:

```text
Make the steward reliable enough for long-term daily use.
```

Status on 2026-05-26: **core hardening implemented; ongoing reliability polish remains**.

Completed:

- Added `system_jobs` observability model for background jobs and system events.
- Added `/system/jobs` API and Agent Workspace visibility for recent background jobs.
- Instrumented daily summarizer, user profiler, RSS fetch/summary, connector trends, and discovery generation loops.
- Added LLM model discovery success/failure events with duration and provider metadata.
- Added route-level frontend lazy loading to reduce the initial JS bundle.
- Kept existing repair/import/export scripts documented and available for operational use.

Remaining hardening:

- Add manual admin-triggered repair/export actions from the UI.
- Add deeper per-call token/cost tracking for all LLM completion calls, not just model discovery failures.
- Add retention/cleanup policy for old `system_jobs` rows.

Primary deliverables:

- Strong migration discipline.
- Better background job visibility.
- Data repair tools.
- Import/export reliability.
- Faster frontend bundles and route-level code splitting.
- Better observability for LLM/tool failures.

## Naming Guidelines

Use these names consistently:

- **Source**: raw evidence or imported material.
- **Note**: captured thought, summary, digest, or intermediate knowledge.
- **Document**: generated long-form deliverable saved from Chat/Agent.
- **Wiki**: stable, curated, source-backed knowledge page.
- **Memory**: system-learned long-term context.
- **Review**: temporary queue before something becomes durable.
- **Discover**: personalized external knowledge discovery.
