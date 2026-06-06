<p align="center">
  <img src="assets/seagull.png" alt="Seagull Logo" width="180" />
</p>

<h1 align="center">Seagull — Personal Knowledge Graph</h1>

<p align="center">
  A personal research and knowledge-mining system that turns Markdown, PDFs, web pages, RSS feeds, GitHub repositories, and arXiv papers into a searchable, traceable, conversational knowledge graph.
</p>

<p align="center">
  <a href="README.md">中文</a> | <a href="README.en.md">English</a>
</p>

## Overview

Seagull is a **FastAPI + React** based personal knowledge mining system. The goal is not just note management, but a durable **Personal Knowledge Graph** with:

- continuous source ingestion
- traceable knowledge processing
- deterministic-first retrieval
- agent workflows on top of the knowledge base

Typical use cases:

- individual researchers organizing long-term topics
- content creators building sources, references, and viewpoints
- AI builders creating a private retrieval-and-agent foundation
- teams validating internal knowledge assistant prototypes

## Core Capabilities

- **Multi-source ingestion**: Markdown, PDF, Office documents, web pages, RSS, GitHub repositories, arXiv papers
- **Knowledge layering**: Source → Note → Memory / Wiki / Review Suggestion
- **Hybrid retrieval**: SQL filters, text-style search, vector search, hybrid recall
- **Agent workflows**: Strands-based Action Agent using project tools for search, reading, writing, and organization
- **Persistent sessions**: chat history, agent profiles, skills, and run events are stored
- **Knowledge maintenance**: Review Suggestions, Wiki Refresh, Discovery, Memory Graph
- **Object storage support**: local content plus MinIO / S3-compatible storage
- **Extensible skills**: skills and agent profiles for different task modes

## Architecture

```text
Raw Sources
  ├─ Markdown / PDF / Web / RSS / GitHub / arXiv
  ↓
Ingestion & Extraction
  ├─ text extraction
  ├─ chunking / embeddings
  └─ metadata normalization
  ↓
Knowledge Layers
  ├─ Sources
  ├─ Notes
  ├─ Memory Nodes / Edges
  ├─ Wiki Pages
  └─ Reviews / Discovery
  ↓
Retrieval Layer
  ├─ SQL filters
  ├─ Vector search
  ├─ Hybrid retrieval
  ↓
Action Agent
  ├─ Search / Read / Write tools
  ├─ Workflow templates
  └─ User profiles & skills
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
| Jobs | Background jobs + system job observability |

## Main Directories

```text
src/pkg/
├── api/                    # FastAPI routes
├── services/               # business logic, retrieval, ingestion, agent tools, background jobs
├── models/                 # SQLAlchemy models
├── schemas/                # Pydantic schemas
web/
├── src/pages/              # React pages
├── src/components/         # shared components
└── src/lib/                # frontend API and utilities
alembic/versions/           # database migrations
skills/                     # reusable skills
scripts/                    # ops / import helper scripts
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
| `TAVILY_API_KEY` | web search capability |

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

- create a source
- upload a file or provide a URL
- let the system extract text, metadata, chunks, and embeddings

### 2. Retrieve knowledge

- filter by tag, time, source, or category
- use vector search for semantic similarity
- use hybrid retrieval for stronger recall

### 3. Let the agent work

The agent can:

- search the knowledge base
- read sources, notes, and memory
- start workflow prompts
- generate summaries, research drafts, and wiki refresh suggestions
- use web search for external evidence

### 4. Build durable knowledge

- turn sources into notes
- connect notes into the memory graph
- compile mature topics into wiki pages
- confirm changes through review suggestions

## Language Switching

The current README uses a **two-file switch**:

- Chinese: `README.md`
- English: `README.en.md`
- linked from the top of each file

Why this works well:

- stable on GitHub
- no generator or scripts required
- low maintenance cost
- intuitive for repository visitors

If you later want full documentation i18n, a better structure is:

- `docs/zh/*`
- `docs/en/*`
- Docusaurus / VitePress / MkDocs Material

## Development Notes

- add Alembic migrations whenever persisted fields change
- keep `src/pkg/schemas/` and `web/src/lib/api/` aligned with API changes
- update `AGENTS.md` when agent tools, workflows, or profile behavior change
- prefer narrow validation first, then broader checks

## License

Private project.
