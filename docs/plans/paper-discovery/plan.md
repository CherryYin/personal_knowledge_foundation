# Paper Discovery Plan

## Background

This plan defines a first implementation path for paper discovery in the Personal Knowledge Graph project.

The target workflow is not generic recommendation. It is:

- generate search queries from user-defined preferences and goals
- retrieve papers from external academic providers
- optionally detect emerging topics from short-term growth signals
- rank and persist candidate papers into the existing discovery flow

The first version should stay small, fit the current FastAPI + React architecture, and reuse the existing discovery and system job infrastructure where possible.

## Product Goal

Support two paper discovery modes:

- query-driven discovery: generate queries from the user's configuration and search for matching papers
- trend-driven discovery: detect fast-growing topics and use them to find papers

The first version should prioritize:

- controllable user-defined discovery profiles
- Semantic Scholar as the primary provider
- minimal persistence changes
- integration with existing discovery items instead of building a separate end-user surface from scratch

## Scope Boundaries

Included in the first implementation phase:

- user-defined discovery profiles
- Semantic Scholar paper search provider
- query generation service
- discovery orchestration service
- manual API-triggered execution
- persistence of results into existing discovery items

Deferred to later phases:

- heavy online personalization
- OpenAlex integration
- fully automated scheduling loops
- advanced topic modeling
- dedicated long-lived candidate storage tables if current discovery item metadata is sufficient

## Architecture Overview

The design introduces a small paper discovery subsystem with these layers:

- profile layer: stores user discovery settings
- provider layer: queries external paper APIs through a unified abstraction
- query builder layer: turns user intent into provider-ready queries
- trend layer: computes emerging topics from recent paper windows
- orchestration layer: executes discovery runs, merges candidates, ranks results, and writes discovery items
- API and UI layer: manages profiles, previews queries, triggers runs, and shows results

## Data Model Design

### 1. `paper_discovery_profile`

New model file:

- `src/pkg/models/paper_discovery_profile.py`

Purpose:

- store a user's paper discovery configuration

Suggested fields:

- `id`
- `user_id`
- `name`
- `description`
- `goal_prompt`
- `mode` (`query`, `trend`, `hybrid`)
- `provider` (default `semantic_scholar`)
- `is_enabled`
- `max_results`
- `time_window_days`
- `include_terms_json`
- `exclude_terms_json`
- `preferred_authors_json`
- `preferred_venues_json`
- `preferred_fields_json`
- `preferred_arxiv_categories_json`
- `seed_paper_ids_json`
- `last_run_at`
- `created_at`
- `updated_at`

### 2. `paper_discovery_run`

New model file:

- `src/pkg/models/paper_discovery_run.py`

Purpose:

- record each discovery execution for auditability and debugging

Suggested fields:

- `id`
- `profile_id`
- `user_id`
- `mode`
- `status`
- `query_bundle_json`
- `stats_json`
- `started_at`
- `finished_at`
- `error`

### 3. `paper_trend_snapshot`

New model file:

- `src/pkg/models/paper_trend_snapshot.py`

Purpose:

- persist trend analysis results and avoid recomputing every request

Suggested fields:

- `id`
- `user_id`
- `profile_id` (nullable)
- `provider`
- `scope_key`
- `window_start`
- `window_end`
- `topic`
- `term`
- `count`
- `baseline_count`
- `growth_rate`
- `score`
- `metadata_`
- `created_at`

### 4. Candidate Persistence Strategy

For the MVP, avoid introducing a dedicated candidate table unless necessary.

Reuse existing discovery items and extend metadata with:

- `paper_provider`
- `paper_external_ids`
- `paper_query`
- `paper_query_family`
- `paper_trend_term`
- `paper_score`
- `paper_score_breakdown`
- `paper_profile_id`
- `paper_run_id`
- `origin = "paper_discovery"`

### 5. Migration

Add a migration file:

- `alembic/versions/<timestamp>_add_paper_discovery_tables.py`

## Schema Design

### New schema file

- `src/pkg/schemas/paper_discovery.py`

Suggested schema types:

- `PaperDiscoveryProfileCreate`
- `PaperDiscoveryProfileUpdate`
- `PaperDiscoveryProfileResponse`
- `PaperDiscoveryRunResponse`
- `PaperCandidate`
- `PaperTrendItem`
- `PaperDiscoveryPreviewRequest`
- `PaperDiscoveryExecuteRequest`

### Unified external paper schema

Prefer adding or extracting a normalized paper schema in:

- `src/pkg/schemas/connector.py`

Suggested type:

- `ExternalPaper`

Suggested fields:

- `provider`
- `provider_id`
- `title`
- `abstract`
- `authors`
- `published_at`
- `updated_at`
- `url`
- `pdf_url`
- `doi`
- `arxiv_id`
- `fields_of_study`
- `citation_count`
- `reference_count`
- `venue`
- `year`
- `keywords`
- `metadata`

## Provider Layer

### Base abstraction

New file:

- `src/pkg/services/paper_providers/base.py`

Purpose:

- define a shared provider contract

Suggested methods:

- `search(query, filters, limit)`
- `lookup_by_id(provider_id)`
- `lookup_by_arxiv_id(arxiv_id)`
- `recommend(seed_ids, limit)`
- `normalize(raw) -> ExternalPaper`

### Semantic Scholar provider

New file:

- `src/pkg/services/paper_providers/semantic_scholar.py`

Responsibilities:

- query-based paper search
- lookup by `ARXIV:<id>`
- recommendations from seed papers
- provider-specific retry and throttling
- normalization into `ExternalPaper`

### OpenAlex provider

Second phase file:

- `src/pkg/services/paper_providers/openalex.py`

Responsibilities:

- works search
- topic or concept search
- trend-supporting lookups
- normalization into `ExternalPaper`

### Existing connectors compatibility

Adjust but do not immediately replace:

- `src/pkg/services/connectors.py`

Suggested direction:

- keep current arXiv functions working
- add higher-level wrappers such as:
  - `search_external_papers(...)`
  - `lookup_external_paper(...)`

This reduces migration risk while introducing the new provider layer.

## Query Generation Layer

### Query builder service

New file:

- `src/pkg/services/paper_query_builder.py`

Purpose:

- transform a discovery profile into a structured bundle of search queries

Inputs:

- `PaperDiscoveryProfile`
- optional user context from notes, memory, or sources in later phases

Outputs:

- `QueryBundle`

Suggested bundle contents:

- `primary_queries`
- `expanded_queries`
- `negative_terms`
- `author_filters`
- `field_filters`
- `date_filters`
- `provider_payloads`

Suggested functions:

- `parse_goal_prompt(profile)`
- `build_query_family(profile)`
- `expand_terms(include_terms, exclusions)`
- `build_semantic_scholar_queries(...)`
- `build_openalex_queries(...)`

### Optional LLM-assisted query drafting

Possible later file:

- `src/pkg/services/paper_query_llm.py`

Purpose:

- rewrite user goals into stronger query families

The MVP should start with deterministic rule-based expansion instead of requiring LLM calls.

## Trend Layer

### Trend computation service

New file:

- `src/pkg/services/paper_trends.py`

Purpose:

- compute short-term growth signals from recent papers and turn them into discovery signals

Suggested functions:

- `collect_trend_corpus(profile, days)`
- `extract_trend_terms(papers)`
- `score_trend_terms(current_window, baseline_window)`
- `build_trend_queries(trend_terms)`
- `find_papers_from_trends(profile)`

### MVP trend scoring

Use a simple and explainable method first:

- current window: last 7 days
- baseline window: previous 30 days
- score example:
  - `growth_score = (current_count + 1) / (baseline_count + 1)`
- apply a minimum appearance threshold to suppress noise

Avoid advanced topic modeling in the first implementation.

## Discovery Orchestration

### Main orchestrator

New file:

- `src/pkg/services/paper_discovery.py`

Purpose:

- coordinate one full paper discovery run

Responsibilities:

- load a profile
- build queries
- call providers
- optionally call trend discovery
- merge and deduplicate candidates
- score candidates
- persist results into discovery items and run records

Suggested functions:

- `preview_profile_queries(profile_id)`
- `execute_profile_run(profile_id, mode=None)`
- `merge_candidates(candidates)`
- `score_candidates(profile, candidates)`
- `persist_candidates_to_discovery(...)`

Suggested score components:

- `query_match_score`
- `trend_score`
- `recency_score`
- `author_affinity_score`
- `field_affinity_score`
- `final_score`

## Discovery Integration

### Existing discovery service integration

Modify:

- `src/pkg/services/discovery.py`

Purpose:

- allow paper discovery results to flow into the current discovery item system

Alternative if the file is already too large:

- add `src/pkg/services/discovery_papers.py`

Use metadata fields to preserve source attribution and scoring details.

## API Layer

### New API router

New file:

- `src/pkg/api/paper_discovery.py`

Suggested endpoints:

- `GET /paper-discovery/profiles`
- `POST /paper-discovery/profiles`
- `PATCH /paper-discovery/profiles/{id}`
- `POST /paper-discovery/profiles/{id}/preview`
- `POST /paper-discovery/profiles/{id}/run`
- `GET /paper-discovery/profiles/{id}/runs`
- `GET /paper-discovery/profiles/{id}/candidates`
- `GET /paper-discovery/profiles/{id}/trends`

### App router registration

Modify:

- `src/pkg/api/app.py`

Purpose:

- register the router
- optionally prepare later background loop integration

## Background Jobs

### Job runner

New file:

- `src/pkg/services/paper_discovery_jobs.py`

Purpose:

- run enabled paper discovery profiles on a schedule in later phases

### System job observability

Modify:

- `src/pkg/services/system_jobs.py`

Purpose:

- expose paper discovery execution state and failures through existing job observability patterns

### App background loop integration

Modify later:

- `src/pkg/api/app.py`

Potential future loop:

- `_paper_discovery_loop()`

## Frontend Design

### New page

New file:

- `web/src/pages/PaperDiscoveryPage.tsx`

Purpose:

- provide a minimal interface for managing profiles and reviewing output

### API client

New file:

- `web/src/lib/api/paper-discovery.ts`

### Suggested components

New files:

- `web/src/components/paper-discovery/ProfileEditor.tsx`
- `web/src/components/paper-discovery/ProfileList.tsx`
- `web/src/components/paper-discovery/PaperCandidateList.tsx`
- `web/src/components/paper-discovery/TrendList.tsx`

### MVP UI capabilities

- create and edit a discovery profile
- preview generated queries
- manually run discovery
- inspect recommended papers
- inspect emerging topics

## Configuration

Modify:

- `src/pkg/config.py`

Suggested settings:

- `SEMANTIC_SCHOLAR_API_KEY`
- `SEMANTIC_SCHOLAR_MIN_REQUEST_INTERVAL_SECONDS`
- `SEMANTIC_SCHOLAR_TIMEOUT_SECONDS`
- `OPENALEX_API_KEY` (later phase)
- `OPENALEX_POLITE_EMAIL` (later phase)
- `PAPER_DISCOVERY_ENABLED`
- `PAPER_DISCOVERY_DEFAULT_MAX_RESULTS`
- `PAPER_TRENDS_DEFAULT_WINDOW_DAYS`

## Testing Plan

Add targeted tests:

- `tests/test_paper_query_builder.py`
- `tests/test_paper_providers_semantic_scholar.py`
- `tests/test_paper_trends.py`
- `tests/test_paper_discovery.py`
- `tests/test_api_paper_discovery.py`

Potential integration updates:

- `tests/test_discovery.py`

Test goals:

- verify deterministic query family generation
- verify provider normalization, throttling, and error handling
- verify trend scoring and term selection
- verify orchestration, deduplication, and persistence
- verify API behavior and permission boundaries

## Recommended Implementation Order

### Phase 1

- add models, schemas, and migration
- add Semantic Scholar provider
- add query builder
- add paper discovery orchestrator
- add manual API execution
- persist results into discovery items

### Phase 2

- add trend service
- expose trend endpoints
- add minimal frontend page

### Phase 3

- add scheduled jobs
- improve scoring
- integrate OpenAlex as a secondary provider

## MVP Definition

The MVP should include only:

- `PaperDiscoveryProfile`
- `SemanticScholar` provider
- `paper_query_builder.py`
- `paper_discovery.py`
- manual API-triggered run
- reuse of existing discovery item persistence and display

The MVP should not include:

- advanced online preference learning
- OpenAlex provider integration
- fully automated scheduling
- advanced trend modeling
- a dedicated candidate persistence table unless proven necessary

## Rationale

This approach keeps the first delivery narrow and useful:

- the user can define a paper-searching intent in a controlled way
- the backend can convert that intent into multiple queries
- the system can retrieve and rank papers from a practical provider
- the output appears inside the current discovery workflow instead of splitting product attention across multiple unfinished surfaces

