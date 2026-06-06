<p align="center">
  <img src="assets/seagull.png" alt="Seagull Logo" width="180" />
</p>

<h1 align="center">Seagull — Your Knowledge Workspace</h1>

<p align="center">
  A personal research and knowledge organization system that turns Markdown, PDFs, web pages, RSS feeds, GitHub repositories, and arXiv papers into a searchable, structured, conversational knowledge graph.
</p>

<p align="center">
  <a href="README.md">中文</a> | <a href="README.en.md">English</a>
</p>

## Project Scope

Seagull is a **FastAPI + React** based personal knowledge management and research assistant system. It is not just a note-taking app: it connects external materials, personal notes, memory nodes, wiki pages, and agent workflows into a long-lived personal knowledge graph.

The current codebase already focuses on:

- multi-source ingestion and storage
- core workflows for notes, sources, memory, wiki, and review
- SQL / vector / hybrid retrieval
- a tool-using Action Agent
- users, sessions, agent profiles, and skills

## Implemented Features

### Content and knowledge management

- **Sources**: create, edit, delete, and upload source materials
- **Notes**: create, edit, upload, export, and delete personal notes
- **Memory Tree**: maintain memory nodes and contextual relationships
- **Wiki**: inspect wiki pages, refresh suggestions, and wiki rules
- **Review**: handle digest review and review suggestions
- **Calendar Reminders API**: reminder CRUD is implemented on the backend and already consumed on the home page

### External ingestion and connectors

- direct web URL import with readable text extraction
- web directory article discovery and child article ingestion
- RSS discovery, fetching, and summarization
- GitHub repository search and import
- arXiv paper search and import

### Retrieval and agent features

- SQL filtering
- vector semantic retrieval
- hybrid retrieval
- streaming Action Agent chat
- Agent Profiles
- Skills management
- agent run status and event logging

### User and system features

- user registration, login, and admin approval
- user memory and user settings
- background loops for RSS fetching, RSS summaries, user profiling, scheduled summarization, and connector trend collection
- MinIO / S3-compatible object storage

## Current Frontend Pages

The current frontend already exposes these main pages:

- `Home`
- `Handbook`
- `Search`
- `Sources`
- `Notes`
- `Memory`
- `Wiki`
- `Review`
- `Agent Chat`
- `Settings`
- `Admin Users`
- `User Profile`
- `Agent Profiles`

Notes:

- some backend capabilities exist before full frontend coverage is added
- for example, `calendar reminders` is already used by the home page, but there is no full standalone Calendar page yet
- this README describes features that are implemented and close to actual use, not speculative roadmap items

## System Structure

```text
Raw Sources
  ├─ Markdown / PDF / Web / RSS / GitHub / arXiv
  ↓
Ingestion & Extraction
  ├─ text extraction
  ├─ chunking and embeddings
  └─ metadata normalization
  ↓
Knowledge Objects
  ├─ Sources
  ├─ Notes
  ├─ Memory Nodes / Edges
  ├─ Wiki Pages
  ├─ Review Suggestions
  └─ Chat Sessions / Agent Runs
  ↓
Retrieval & Agent
  ├─ SQL retrieval
  ├─ Vector retrieval
  ├─ Hybrid retrieval
  └─ Action Agent + Skills + Profiles
```

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, SQLAlchemy Async, Alembic |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Database | PostgreSQL 16, pgvector |
| Object Storage | MinIO / S3-compatible |
| Agent | Strands Agents |
| Document Extraction | Docling, OCR |
| Retrieval | SQL + vector + hybrid |
| Async jobs | background loops + system jobs |

## Main Directories

```text
src/pkg/
├── api/                    # FastAPI routes
├── services/               # retrieval, ingestion, tools, background jobs, connectors
├── models/                 # SQLAlchemy models
├── schemas/                # Pydantic schemas
web/
├── src/pages/              # frontend pages
├── src/components/         # reusable components
└── src/lib/                # API clients and utilities
alembic/versions/           # database migrations
skills/                     # reusable skills
tests/                      # tests
```

## Quick Start

### 1. Start infrastructure

```bash
docker compose up -d
```

Default services:

- PostgreSQL: `localhost:5433`
- MinIO API: `http://127.0.0.1:9000`
- MinIO Console: `http://127.0.0.1:9001`

### 2. Install backend dependencies

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

### 3. Configure environment

```bash
cp .env.example .env
```

Important variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET_KEY` | JWT secret, at least 32 chars |
| `ADMIN_INIT_PASSWORD` | admin bootstrap password |
| `LLM_PROVIDER` | LLM provider |
| `QWEN_API_KEY` / `AZURE_OPENAI_API_KEY` | LLM credentials |
| `EMBEDDING_API_KEY` | embedding credentials |
| `MINIO_ENDPOINT` | object storage endpoint |
| `TAVILY_API_KEY` | web search credentials |

### 4. Initialize the database

```bash
alembic upgrade head
```

### 5. Start backend

```bash
pkg serve
```

Default endpoints:

- API: `http://localhost:8000`
- Swagger: `http://localhost:8000/docs`

### 6. Start frontend

```bash
cd web
npm install
npm run dev
```

Default endpoint:

- Frontend: `http://localhost:5173`

## Common Dev Commands

### Backend

```bash
.venv/bin/python -m pytest
.venv/bin/python -m pytest tests/test_connectors.py
python -m py_compile src/pkg/api/app.py
pkg serve
```

### Frontend

```bash
cd web
npm run dev
npm run build
```

## Typical Workflow

### 1. Ingest materials

- upload files or provide URLs in `Sources`
- let the system extract text, metadata, chunks, and embeddings
- supplement the graph with GitHub, arXiv, and RSS ingestion

### 2. Build knowledge

- turn sources into personal notes
- move recurring topics into Memory
- compile more stable topics into Wiki pages

### 3. Retrieve and ask

- use Search to find sources, notes, and topics
- use Agent Chat for summarization, comparison, drafting, and research assistance
- review important outputs before storing them back into the knowledge base

### 4. Maintain the system

- review pending items regularly
- inspect wiki refresh suggestions
- manage users and admin settings when needed

## API Overview

Main backend route groups currently include:

- `/auth`
- `/sources`
- `/notes`
- `/search`
- `/action`
- `/chat-sessions`
- `/agent-profiles`
- `/agent-runs`
- `/skills`
- `/knowledge`
- `/categories`
- `/memory`
- `/wiki`
- `/review`
- `/connectors`
- `/calendar/reminders`

## Language Switching

README uses a two-file switch:

- Chinese: `README.md`
- English: `README.en.md`

Both files link to each other from the top.

## Current Status

This repository is an **actively evolving product codebase**. Many capabilities are already implemented, but there are still areas where:

- frontend coverage lags behind backend capability
- some UX flows are still being filled in
- a few pages still have in-progress TypeScript issues

For that reason, this README is intentionally aligned to currently implemented, near-usable functionality rather than roadmap-style promises.

## License

Private project.
