# Relay — Multi-Tenant Support Dispatcher

A B2B SaaS ticketing platform with an AI-powered Smart Dispatcher. When a support ticket arrives, an AI agent automatically looks up the customer, searches the knowledge base, and either resolves the ticket or sets its priority — all while maintaining strict **tenant isolation**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL 16 (Docker) via Prisma ORM |
| Queue | BullMQ + Redis 7 (Docker) |
| Logging | Pino + pino-http |
| Queue UI | Bull Board |
| Shared types | `@workspace/types` (Zod schemas) |
| Auth | JWT + bcryptjs |
| AI Agent | OpenAI function calling (Ollama fallback) |
| Frontend | Next.js 16 (App Router) + Tailwind CSS |
| Monorepo | pnpm + Turborepo |

---

## Prerequisites

- [Node.js](https://nodejs.org/) >= 20
- [pnpm](https://pnpm.io/) >= 9
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (running)

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd relay
pnpm install
```

### 2. Configure environment

```bash
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env` and fill in:
- `JWT_SECRET` — any long random string (min 16 chars)
- `OPENAI_API_KEY` — your OpenAI key (or set `LLM_PROVIDER=ollama` for local)

### 3. Start infrastructure (Postgres + Redis)

```bash
docker compose up -d
```

This starts:
- **PostgreSQL** on `localhost:5432`
- **Redis** on `localhost:6379`
- **pgAdmin** on `http://localhost:5050` (admin@relay.dev / admin)

Wait for the health checks to pass (~10 seconds):
```bash
docker compose ps   # all services should show "healthy"
```

### 4. Run database migrations

```bash
pnpm --filter api db:migrate
```

### 5. Seed demo data

```bash
pnpm --filter api db:seed
```

### 6. Start the development servers

```bash
pnpm dev
```

- **API**: http://localhost:3001
- **Frontend**: http://localhost:3000
- **Queue Dashboard**: http://localhost:3001/admin/queues *(superadmin only)*
- **pgAdmin**: http://localhost:5050

---

## Demo Credentials

| Role | Email | Password | Tenant |
|---|---|---|---|
| Superadmin | admin@relay.dev | superadmin123 | — |
| Tenant Admin | admin@acme.com | acme123 | Acme Corp |
| Tenant Admin | admin@globex.com | globex123 | Globex Inc |

---

## Useful Commands

```bash
# Database
pnpm --filter api db:migrate       # run pending migrations
pnpm --filter api db:seed          # seed demo data
pnpm --filter api db:reset         # reset DB + re-run migrations
pnpm --filter api db:studio        # open Prisma Studio (visual DB browser)

# Development
pnpm dev                           # run all apps (api + web)
pnpm --filter api dev              # run backend only
pnpm --filter web dev              # run frontend only

# Code quality
pnpm typecheck                     # typecheck all packages
pnpm lint                          # lint all packages

# Docker
docker compose up -d               # start all services
docker compose down                # stop all services
docker compose down -v             # stop + remove volumes (wipe data)
docker compose logs -f postgres    # follow postgres logs
```

---

## Project Structure

```
relay/
├── docker-compose.yml              ← Postgres + Redis + pgAdmin
├── apps/
│   ├── api/                        ← Express backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma       ← database schema
│   │   │   └── seed.ts             ← demo data
│   │   └── src/
│   │       ├── config/env.ts       ← Zod-validated env vars
│   │       ├── lib/                ← db, redis, llm singletons
│   │       ├── middleware/         ← auth, error, logging, validation
│   │       ├── errors/             ← AppError + named error factories
│   │       └── modules/            ← feature modules (auth, tickets, etc.)
│   └── web/                        ← Next.js frontend
└── packages/
    ├── types/                      ← shared Zod schemas (frontend + backend)
    ├── ui/                         ← shared UI component library
    └── typescript-config/          ← shared TS config
```

---

## Architecture Notes

### Multi-Tenant Isolation (3 Layers)

1. **Route layer** — `tenantId` is resolved from JWT or public slug, never from request body
2. **Tool executor layer** — AI agent tools receive `tenantId` from server context; it is structurally absent from the LLM's tool call schema
3. **Database layer** — Every Prisma query includes `where: { tenantId }` alongside the primary key

### AI Agent Flow

```
Ticket submitted (public intake)
  → Ticket saved (agentStatus: PENDING)
  → Job enqueued to BullMQ "agent-dispatch" queue
  → HTTP 201 returned instantly (no LLM wait)

BullMQ Worker (background)
  → agentStatus → PROCESSING
  → System prompt built (server-controlled, tenant-locked)
  → LLM loop: tool calls → executed with hardcoded tenantId → results fed back
  → Final response: { priority, suggestedResolution, reasoning }
  → Ticket updated, AgentTrace saved
  → agentStatus → DONE
```

### Prompt Injection Defence

User-provided ticket content is passed as the `user` message. The `system` message (tenant context + rules + tool descriptions) is set server-side and is structurally separate — manipulating the ticket content cannot alter the system prompt or tool scoping.

---

## Assumptions

- LLM provider requires function calling support (GPT-4o-mini or later; Ollama with a compatible model)
- Single-region deployment assumed (no distributed Redis/Postgres setup)
- Email delivery not implemented (OTP, notifications are out of scope)

---

## Dev Log — AI Correction

During development of the agent service, the AI assistant (Cursor/Copilot) generated a `search_kb` tool that included `tenant_id` as a parameter in its JSON schema — meaning the LLM could theoretically be prompted to pass a different tenant's ID, enabling cross-tenant data access.

**The fix**: Removed `tenant_id` from all tool parameter schemas entirely. The worker function receives `tenantId` from the verified BullMQ job payload (populated at ticket creation from the slug-to-tenant lookup) and injects it directly into the Prisma query. The LLM can only provide `customer_email` or a `query` string. It is architecturally impossible for the model to influence which tenant's data is queried.

---

## Trade-offs & What I'd Improve

| Trade-off | Current | With More Time |
|---|---|---|
| Real-time updates | Polling agentStatus | WebSockets / SSE for live agent trace streaming |
| KB search | Keyword/tag matching | Vector embeddings + semantic search (pgvector) |
| Multi-region | Single Docker Compose | Kubernetes + managed Postgres/Redis |
| Observability | Pino logs + Bull Board | OpenTelemetry traces + Grafana dashboard |
| Testing | Manual | Jest unit tests for agent service + tool isolation |
