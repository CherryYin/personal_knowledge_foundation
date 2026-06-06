# System Concepts

Last updated: 2026-05-23

This document defines the core concepts and long-term product architecture for the personal knowledge graph project. Its goal is to keep the system coherent as it grows from a knowledge base into a personal knowledge steward.

## Long-Term Goal

The long-term goal is to build a **personal knowledge steward**.

The steward should:

- Record daily life, notes, sources, tasks, generated documents, and conversations.
- Compile raw information into long-term memory.
- Learn the user's characteristics, preferences, interests, goals, and working style.
- Proactively discover useful new knowledge, papers, repositories, feeds, and tools.
- Answer questions at any time using personal memory, stable knowledge, raw evidence, and real-time information when needed.

Short version:

```text
A personal knowledge steward that remembers, learns, discovers, and answers.
```

Chinese version:

```text
一个会记忆、会学习、会发现、会解答的个人知识管家。
```

## Product North Star

The project is not just a RAG knowledge base and not just an agent chat UI.

It should become:

```text
Personal Knowledge Steward
= daily record + knowledge management + long-term memory + user profile + proactive discovery + instant QA
```

The central promise is:

```text
The system continuously understands the user's knowledge world and personal context,
then helps the user collect, organize, discover, reflect, and answer better.
```

## Core Workflow

The core lifecycle is:

```text
Collect -> Review -> Compile -> Stabilize -> Use
```

Meaning:

```text
Raw information comes in.
The user reviews what is worth keeping.
The system compiles useful material into memory.
Stable knowledge becomes wiki.
The agent/search/profile/discovery use the resulting knowledge.
```

## Long-Term Architecture

The system should be planned as six conceptual layers:

```text
L0 Input Layer
L1 Evidence Layer
L2 Review Layer
L3 Memory Layer
L4 Intelligence Layer
L5 Interaction Layer
```

Expanded:

```text
Chat / Notes / Calendar / Sources / Connectors / Web
          ↓
Sources / Notes / Events / Todos / Documents
          ↓
Review Queues
          ↓
Memory Tree + User Profile
          ↓
Wiki + Discovery + Recommendation + QA
          ↓
Chat / Home / Dashboard / Notifications
```

## Layer Responsibilities

## L0 Input Layer

The Input Layer is where information enters the system.

Examples:

- User notes.
- Uploaded sources.
- Chat conversations.
- Calendar todos and daily logs.
- RSS, arXiv, GitHub, and web connectors.
- Agent-generated documents.
- Future inputs such as browser bookmarks, emails, messaging apps, starred repositories, reading history, and local code projects.

Responsibility:

```text
Make it easy to collect information with low friction.
```

Boundary:

```text
Input is not knowledge yet. It still needs evidence storage, review, memory compilation, or stabilization.
```

## L1 Evidence Layer

The Evidence Layer stores raw or near-raw material.

Current examples:

- `sources`
- `notes`
- `calendar_reminders`
- `chat_sessions`
- writing documents
- connector cached results

Responsibility:

```text
Preserve facts, content, provenance, metadata, and user-created records.
```

Boundary:

```text
Evidence should be traceable, deletable, and recompilable. It should not pretend to be final understanding.
```

## L2 Review Layer

The Review Layer prevents automation from polluting long-term knowledge.

Reviewable items include:

- Unsaved arXiv/GitHub connector results.
- RSS digest pending review.
- Pending conversation memories.
- Wiki recompile suggestions.
- Imported sources with review metadata.
- Future profile update suggestions.
- Future discovery recommendations.

Common actions:

- Keep
- Save
- Dismiss
- Merge
- Promote to Memory
- Promote to Wiki
- Update Profile

Responsibility:

```text
Let automation suggest, but let the user decide what becomes durable knowledge.
```

Boundary:

```text
Review queues should be temporary or explicitly user-approved.
```

## L3 Memory Layer

The Memory Layer is the intelligence substrate of the system.

Memory is not raw data. It is system-compiled reusable understanding.

Main memory families:

### Knowledge Memory

Knowledge Memory represents what the system has understood from sources and notes.

Examples:

- Source memory.
- Batch source memory.
- Topic memory.
- Project memory.
- Domain memory.
- Daily or weekly memory.

### Personal Memory

Personal Memory represents the user's long-term characteristics.

Examples:

- Long-term interests.
- Technical stack.
- Current goals.
- Learning preferences.
- Response style preferences.
- Repeated concerns or questions.

### Behavioral Memory

Behavioral Memory represents how the user uses the system.

Examples:

- Common question types.
- Active hours.
- Frequently saved topics.
- Frequently dismissed topics.
- Preferred repo/paper types.

### Preference Memory

Preference Memory represents how the system should adapt.

Examples:

- Concise vs detailed answers.
- Chinese vs English preference.
- Need for examples, checklists, plans, or code.
- Preferred answer structure.

Responsibility:

```text
Provide reusable context for chat, profile, wiki, discovery, reflection, and recommendations.
```

Boundary:

```text
Memory is system interpretation. Stable public-facing knowledge still belongs in Wiki.
```

## L4 Intelligence Layer

The Intelligence Layer turns stored knowledge into proactive assistance.

It should include several agents/services.

### User Profiler

The User Profiler summarizes the user's interests, preferences, behavior, and knowledge level.

Current limitation:

- The current profiler uses activity logs, notes, sources, and chat titles.
- It does not yet deeply summarize the full Memory Tree.

Target design:

```text
User Profile = activity signals + notes/sources stats + memory tree summary + keep/dismiss behavior + calendar/todo patterns
```

### Discovery Agent

The Discovery Agent proactively finds useful new knowledge.

Inputs:

- User Profile.
- Memory Tree.
- Saved/dismissed connector history.
- arXiv, GitHub, RSS, and web signals.

Ranking should combine:

- Global popularity.
- Recency.
- Topic match with the user's profile.
- Novelty compared to existing memory.
- Source credibility.
- User keep/dismiss feedback.

Goal:

```text
Not the global top 5, but the top 5 most useful items for this user.
```

### Answer Agent

The Answer Agent answers user questions using personal and external context.

Ideal flow:

```text
Understand question
-> decide whether real-time information is needed
-> retrieve relevant memory/wiki/source
-> optionally search web
-> answer in user's preferred style
-> optionally create note/memory/todo/wiki suggestion
```

### Reflection Agent

The Reflection Agent summarizes the user's daily, weekly, and monthly activity.

Inputs:

- Completed todos.
- Notes.
- Saved sources.
- Chats.
- Kept digests.
- New memories.

Outputs:

- Daily reflection.
- Weekly review.
- Goal progress.
- Emerging interests.
- Profile update suggestions.

### Curator Agent

The Curator Agent maintains knowledge hygiene.

Tasks:

- Detect duplicate sources.
- Find missing source memories.
- Find stale memory.
- Find orphan wiki pages.
- Recommend merge/archive/delete.
- Suggest topic recompilation.

## L5 Interaction Layer

The Interaction Layer is how the user experiences the steward.

Long-term product areas:

```text
Home
Chat
Knowledge
Memory
Discover
Review
Settings
```

Responsibility:

```text
Make the system feel like a coherent knowledge steward rather than a collection of unrelated tools.
```

## Core Concepts

## Source

A **Source** is raw evidence or imported external material.

Examples:

- Uploaded PDF or document.
- Web page.
- RSS article.
- arXiv paper.
- GitHub repository.
- Imported article or external reference.

What Source is for:

- Preserve original or near-original content.
- Store metadata and provenance.
- Support retrieval and citation.
- Feed source memory generation.

What Source is not for:

- It is not the final interpretation.
- It is not a polished knowledge page.
- It should not become a dumping ground for generated summaries.

Rule of thumb:

```text
If it came from outside the user/system as evidence, it should be a Source.
```

Current implementation:

- Model: `src/pkg/models/source.py`
- API: `src/pkg/api/sources.py`
- UI: `web/src/pages/SourcesPage.tsx`

## Note

A **Note** is a human-authored or lightweight system-authored record.

Examples:

- Inbox note.
- Concept note.
- Architecture note.
- How-to note.
- Case-study note.
- Remember note from chat.

What Note is for:

- Capture thoughts, observations, and short-form knowledge.
- Store temporary or human-facing records.
- Provide material for daily memory and topic memory.

What Note is not for:

- It is not raw external evidence when a source is more appropriate.
- It is not necessarily stable knowledge.
- It should not hide generated review queues without clear UI labels.

Rule of thumb:

```text
If it is a written record or thought, it can be a Note.
```

Current implementation:

- Model: `src/pkg/models/note.py`
- API: `src/pkg/api/notes.py`
- UI: `web/src/pages/NotesPage.tsx`, `web/src/pages/NoteDetailPage.tsx`

## Digest

A **Digest** is a generated summary waiting for review.

Currently, digest items are implemented as `Note(note_type="digest")`, but conceptually they are a **Review Queue**, not ordinary notes.

Examples:

- RSS topic summary.
- Daily generated summary requiring human review.

Lifecycle:

```text
Generated digest
  -> pending_review
  -> keep / merge / delete
```

Retention rule:

```text
Pending digest expires after 7 days unless kept.
```

What Digest is for:

- Let the system summarize incoming material.
- Let the user decide whether the summary is worth keeping.
- Support keep, merge, or delete workflows.

What Digest is not for:

- It is not stable knowledge by default.
- It is not automatically trusted memory.
- It should not be mixed visually with normal notes without explanation.

Current implementation:

- Storage: `notes.note_type = "digest"`
- API: `src/pkg/api/notes.py`
- UI: `web/src/pages/DigestPage.tsx`

## Writing / Documents

**Writing** or **Documents** are agent-generated deliverables.

Examples:

- Research report.
- Strategy document.
- Markdown report generated in chat.
- Exported DOCX/PPTX/XLSX/MD document.

What Writing is for:

- Store finished or semi-finished outputs generated by the agent.
- Let the user reopen, export, or reuse generated documents.
- Separate deliverables from ordinary notes and stable wiki pages.

Current implementation detail:

- Writing documents are stored as Notes with `tags` including `from-document`.
- `process_document` saves exported files under object storage `exports/` and creates a Writing note.

What Writing is not for:

- It is not necessarily stable knowledge.
- It is not raw external evidence.
- It should not replace Wiki.

Rule of thumb:

```text
If the agent produced it as a deliverable for the user, it belongs in Writing/Documents.
```

Current implementation:

- Tool: `src/pkg/services/tools_document.py`
- Save API: `src/pkg/api/knowledge.py`
- UI: `web/src/pages/WritingPage.tsx`

## Memory

**Memory** is system-compiled reusable understanding.

This is the key middle layer between raw material and stable wiki knowledge.

Examples:

- Source memory for one paper, source, or GitHub repo.
- Batch memory for many short sources.
- Daily/global memory from temporary notes.
- Topic memory compiled from selected memory nodes.
- Pending conversation memory extracted from chat.

What Memory is for:

- Make raw sources and notes reusable without rereading everything.
- Provide long-term context for agent answers.
- Support semantic retrieval.
- Connect knowledge through graph edges.
- Trigger wiki recompile suggestions.
- Power User Profile, Discovery, Reflection, and Curator agents.

What Memory is not for:

- It is not raw evidence.
- It is not always human-approved stable knowledge.
- It should not replace Wiki pages.

Rule of thumb:

```text
If the system has interpreted or compressed knowledge for future reuse, it should be Memory.
```

Current memory types:

- `source/source`: one memory per source.
- `source/batch`: one memory for a batch of short sources.
- `global/day`: daily memory from temporary notes.
- `topic/topic`: topic-level compiled memory.
- `conversation`: pending memory from chat.

Current implementation:

- Models: `src/pkg/models/memory.py`, `src/pkg/models/memory_edge.py`
- API: `src/pkg/api/memory.py`
- Services: `src/pkg/services/source_memory.py`, `src/pkg/services/memory_tree.py`, `src/pkg/services/memory_edges.py`
- UI: `web/src/pages/MemoryTreePage.tsx`

## Wiki

A **Wiki page** is stable human-reviewed knowledge.

Examples:

- Long-term topic page.
- Project knowledge page.
- Concept page.
- Research synthesis page.

What Wiki is for:

- Store stable knowledge the user wants to maintain.
- Link to supporting sources and memory.
- Serve as high-quality context for future work.
- Provide a human-readable knowledge base.

What Wiki is not for:

- It is not a temporary review queue.
- It is not every generated document.
- It is not raw evidence.

Rule of thumb:

```text
If the user would maintain and revisit it as stable knowledge, it belongs in Wiki.
```

Current implementation:

- Model: `src/pkg/models/wiki.py`
- API: `src/pkg/api/wiki.py`
- Services: `src/pkg/services/wiki_recompile.py`
- UI: `web/src/pages/WikiPage.tsx`, `web/src/pages/WikiDetailPage.tsx`

## Connector Result

A **Connector Result** is an external search result that has not yet been saved.

Examples:

- arXiv search result.
- GitHub repository search result.

Lifecycle:

```text
Search result
  -> temporary connector cache
  -> Save
  -> Source
  -> Source Memory
```

Retention rule:

```text
Unsaved connector results expire after 7 days.
```

What Connector Result is for:

- Let the user preview external search results.
- Avoid polluting Sources before the user chooses to save.
- Temporarily cache useful search results.

Current implementation:

- Model: `src/pkg/models/connector_cache.py`
- Service: `src/pkg/services/connector_cache.py`
- API: `src/pkg/api/connectors.py`
- UI: `web/src/pages/SourcesPage.tsx`

## Calendar Todo

A **Calendar Todo** is a task/reminder attached to a day.

What Calendar Todo is for:

- Manage daily tasks.
- Remind the user about recent incomplete todos.
- Preserve completed todo history.

What Calendar Todo is not for:

- It is not a knowledge source by default.
- It is not memory unless later compiled into reflection or daily memory.

Future link:

```text
Completed todos -> weekly reflection -> personal memory
```

Current implementation:

- Model: `src/pkg/models/calendar_reminder.py`
- API: `src/pkg/api/calendar_reminders.py`
- UI: `web/src/pages/CalendarPage.tsx`, `web/src/pages/CompletedTodosPage.tsx`

## User Profile

A **User Profile** is a summary of the user's interests, behavior, knowledge levels, goals, and preferences.

What User Profile is for:

- Help the agent adapt tone, depth, and assumptions.
- Summarize user behavior and interests.
- Store stable user-level context.
- Guide proactive discovery and recommendations.

Current limitation:

- The current profiler uses activity logs, notes, sources, and chat titles.
- It does not yet summarize the full Memory Tree.

Desired direction:

```text
User Profile = activity signals + notes/sources stats + memory tree summary + keep/dismiss behavior + todo/reflection patterns
```

Current implementation:

- Service: `src/pkg/services/user_profiler.py`
- Storage: `UserMemory(key="user_profile")`
- UI: `web/src/pages/UserProfilePage.tsx`

## Agent Profile

An **Agent Profile** defines how an agent should behave.

What Agent Profile is for:

- Configure agent type and behavior.
- Set default agent preferences.
- Control agent workflow style.

Difference from User Profile:

```text
User Profile = who the user is.
Agent Profile = how this agent should operate.
```

Current implementation:

- Model: `src/pkg/models/agent_profile.py`
- API: `src/pkg/api/agent_profiles.py`
- UI: `web/src/pages/AgentProfilesPage.tsx`

## Review

**Review** is an important product concept even if it is not one database table today.

Reviewable items include:

- Pending digests.
- Unsaved connector results.
- Pending conversation memories.
- Wiki recompile suggestions.
- Imported sources with review metadata.
- Future profile update suggestions.
- Future discovery recommendations.

What Review is for:

- Prevent low-value or hallucinated content from becoming durable knowledge.
- Give the user control over what becomes source, memory, wiki, or profile.
- Keep automation useful but bounded.

Future direction:

```text
Review Center
  - New Discoveries
  - Digest Review
  - Connector Results
  - Conversation Memory Review
  - Wiki Suggestions
  - Profile Updates
```

## Final Product Areas

Long-term, the product should be organized around:

```text
Home
Chat
Knowledge
Memory
Discover
Review
Settings
```

## Home

Home is the steward dashboard.

It should show:

- Today's reminders.
- Recent incomplete todos.
- Today's discoveries.
- Pending review items.
- Recently saved knowledge.
- Profile changes.
- Recently emerging themes.

## Chat

Chat is the main interaction surface.

It should support:

- Answering questions.
- Searching personal knowledge.
- Searching real-time web when needed.
- Generating documents.
- Creating todos.
- Saving memories.
- Suggesting wiki updates.

## Knowledge

Knowledge manages raw and user-facing records.

Suggested subareas:

- Sources
- Notes
- Documents / Writing
- Search

## Memory

Memory manages system understanding.

Suggested subareas:

- Memory Nodes
- Memory Graph
- Topic Compile
- User Profile
- Pending Conversation Memories

## Discover

Discover manages proactive external knowledge discovery.

Suggested subareas:

- arXiv recommendations
- GitHub recommendations
- RSS discoveries
- Web discoveries
- Trend history
- Personalized ranking explanations

## Review

Review manages user decisions.

Suggested subareas:

- Pending Digests
- Unsaved Connector Results
- Suggested Memories
- Wiki Suggestions
- Profile Update Suggestions
- Low-confidence Facts

## Settings

Settings contains advanced or configuration features.

Suggested subareas:

- Skills
- Agent Profiles
- User Profile settings
- Admin
- Data/import/export settings

## Layer Responsibility Table

| Layer | Main responsibility | Durable by default? | Human review needed? |
|---|---|---:|---:|
| Connector Result | External search preview | No | Yes |
| Source | Raw evidence | Yes after Save | Sometimes |
| Note | Human/lightweight record | Yes | No, if user-created |
| Digest | Generated summary queue | No, expires | Yes |
| Writing/Documents | Agent-generated deliverable | Yes after save | Optional |
| Memory | System-compiled understanding | Yes | Sometimes |
| Wiki | Stable knowledge | Yes | Yes |
| Calendar Todo | Personal task | Yes until deleted | No |
| User Profile | User-level adaptation context | Yes | Recommended |
| Agent Profile | Agent behavior config | Yes | User-managed |

## Canonical Lifecycles

## External Research Item

```text
arXiv/GitHub search
  -> temporary connector result
  -> user clicks Save
  -> Source
  -> Source Memory
  -> Topic Memory
  -> Wiki page / Agent context
```

## RSS Item

```text
RSS feed article
  -> Source
  -> Digest pending review
  -> Keep / Merge / Delete
  -> optional Memory
  -> optional Wiki
```

## Generated Report

```text
Chat request
  -> Agent generates markdown
  -> process_document exports file
  -> Writing Note with from-document tag
  -> optional Source / Memory / Wiki later
```

## Human Note

```text
User writes Note
  -> searchable note
  -> optional daily/topic memory
  -> optional wiki page
```

## Conversation Insight

```text
Assistant response
  -> Remember / create conversation memory
  -> pending-review Memory
  -> accepted into Memory Tree
  -> used by future agent answers
```

## Completed Todo

```text
Calendar todo
  -> completed
  -> completed history
  -> weekly reflection
  -> personal memory / profile update suggestion
```

## Discovery Recommendation

```text
External signal
  -> personalized discovery item
  -> user keeps/saves/dismisses
  -> source/memory/profile feedback
```

## Roadmap Phases

## Phase A: Information Architecture Cleanup

Goal:

```text
Turn the current feature set into a coherent steward product.
```

Status on 2026-05-23: mostly implemented; final polish remains.

Completed:

- Added Home, Discover, Review, and Settings pages.
- Reorganized sidebar around Steward, Knowledge, Intelligence, Life, and System groups.
- Renamed visible entries: Writing -> Documents, Done -> Completed, Stats -> Dashboard.
- Added redirects from old routes to new conceptual routes.
- Added live Review Center counts/previews for Digest Review, Wiki Suggestions, and imported connector Sources.
- Added grouped subnavigation for Knowledge and Intelligence areas.
- Removed duplicated Review/Documents entry cards from Wiki to keep durable knowledge separate from review queues and generated documents.
- Renamed Wiki landing language to Stable Knowledge and routed imported-source review links to a dedicated filtered Sources view.

Remaining:

- Build richer Home widgets after Memory retrieval stabilizes.
- Add profile suggestions, conversation memories, and low-confidence facts to Review Center in Phase B/D.
- Build real personalized Discover model in Phase C.
- Decide whether Wiki should remain top-level or become a Knowledge subarea.

## Phase B: Memory As The System Center

Goal:

```text
Make Memory the shared substrate for profile, agent, wiki, discovery, and reflection.
```

Tasks:

- Build a general `memory_retriever.py` service.
- Connect User Profile generation to Memory Tree content.
- Ensure Chat Agent retrieves relevant memory by default.
- Make Wiki draft/recompile prefer topic memory.
- Let kept Digest optionally generate memory.
- Let Writing/Documents optionally generate document memory.
- Add a review path for pending conversation memories.

## Phase C: Personalized Discovery

Goal:

```text
Discover not what is globally popular, but what is useful for this user.
```

Tasks:

- Build Discover page.
- Unify arXiv, GitHub, RSS, and web discovery.
- Keep discovery results temporary until saved.
- Rank by recency, popularity, topic match, novelty, credibility, and user feedback.
- Explain why each item is recommended.
- Feed keep/dismiss behavior back into User Profile and Discovery preferences.

## Phase D: Reflection And Proactive Stewardship

Goal:

```text
Make the system proactively summarize, maintain, and guide the user's knowledge life.
```

Tasks:

- Daily/weekly/monthly reflection.
- Completed todos -> weekly review.
- Profile update suggestions.
- Memory hygiene agent.
- Wiki maintenance suggestions.
- Goal tracking.
- Proactive notifications.

## Naming Guidelines

Use these names consistently in UI and code comments:

- Use **Source** for evidence.
- Use **Note** for written records.
- Use **Digest** for generated review summaries.
- Use **Writing/Documents** for generated deliverables.
- Use **Memory** for compiled reusable understanding.
- Use **Wiki** for stable knowledge.
- Use **Review** for queues requiring user decision.
- Use **Discover** for proactive external knowledge discovery.
- Use **User Profile** for user adaptation context.
- Use **Agent Profile** for agent behavior configuration.

Avoid these confusions:

- Do not call every summary "memory".
- Do not call every generated document "wiki".
- Do not treat unsaved connector results as sources.
- Do not treat pending digest as stable knowledge.
- Do not mix User Profile and Agent Profile.
- Do not make discovery equal to global trending; it should become personalized.

## Decision Rules

When adding a new feature, answer these questions first:

1. Is this raw evidence? If yes, it is probably Source.
2. Is this a human-written record? If yes, it is probably Note.
3. Is this generated and awaiting approval? If yes, it belongs in Review.
4. Is this system-compiled reusable understanding? If yes, it is Memory.
5. Is this stable human-maintained knowledge? If yes, it is Wiki.
6. Is this an agent-generated deliverable? If yes, it is Writing/Documents.
7. Is this proactive external knowledge discovery? If yes, it belongs in Discover.
8. Is this user behavior/preference context? If yes, it is User Profile.
9. Is this agent behavior configuration? If yes, it is Agent Profile.

If a feature cannot answer these questions clearly, it should not be promoted to a top-level module.

## Strategic Principles

## Everything Has A Lifecycle

Every object should know where it comes from and where it can go.

```text
temporary -> reviewed -> memory -> wiki/use
```

## Review Before Durable Knowledge

Automation can generate and recommend, but long-term knowledge should be reviewable.

## Memory Is The Intelligence Substrate

Memory should power profile, agent answers, discovery, wiki suggestions, and reflection.

## User Profile Is Learned

User Profile should come from behavior, knowledge, choices, and feedback, not only manual configuration.

## Discovery Should Be Personalized

The goal is not to show the hottest repo or paper. The goal is to show what best fits the user's current goals and knowledge structure.
