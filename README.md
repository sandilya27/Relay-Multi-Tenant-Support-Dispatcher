# Relay — Multi-Tenant Support Dispatcher

A B2B SaaS ticketing platform with an AI-powered Smart Dispatcher. When a support ticket arrives, an AI agent automatically looks up the customer, searches the knowledge base, and either resolves the ticket or sets its priority — all while maintaining strict **tenant isolation**.

---

### 🚀 [Reviewer's Walkthrough Guide](./WALKTHROUGH.md)
*Follow this guide for a step-by-step demo of the AI dispatcher and tenant isolation.*

---

## Tech Stack

| Layer | Technology |
|---|---|
| AI Agent | OpenAI (GPT-4o-mini) / Groq (Llama 3) |
| Embeddings | OpenAI text-embedding-3-small + pgvector |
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
- `GROQ_API_KEY` — (Default) your Groq API key (from console.groq.com)
- `OPENAI_EMBEDDING_API_KEY` — required for vector search (same as OpenAI API key)
- *Optional:* `OPENAI_API_KEY` — only if you change `LLM_PROVIDER=openai`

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
- **Queue Dashboard**: http://localhost:3001/admin/queues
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
├── apps/
│   ├── api/                        ← Express backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma       ← DB schema (pgvector)
│   │   │   └── seed.ts             ← Demo data (Embeddings)
│   │   └── src/
│   │       ├── modules/
│   │       │   ├── agent/          ← AI Agent Service (BullMQ)
│   │       │   └── tickets/        ← Ticket Intake & Mgmt
│   │       └── lib/                ← LLM & Vector utilities
│   └── web/                        ← Next.js frontend
│       └── app/
│           ├── t/                  ← Public Intake Routes
│           └── (dashboard)/        ← Admin Dashboard Routes
├── packages/                       ← Monorepo Shared Packages
├── DESIGN.md                       ← Technical Design Doc
└── WALKTHROUGH.md                  ← Step-by-step Reviewer Guide
```

---

## Architecture Notes

### Multi-Tenant Isolation (3 Layers)

1. **Route layer** — `tenantId` is resolved from JWT or public slug, never from request body
2. **Tool executor layer** — AI agent tools receive `tenantId` from server context; it is structurally absent from the LLM's tool call schema
3. **Database layer** — Every Prisma query includes `where: { tenantId }` alongside the primary key

### AI Agent Flow (The "Vertical Slice")

1. **Ticket Intake:** Ticket is submitted via the public API (`/api/tickets/intake/:slug`).
2. **Queuing:** The ticket is saved to PostgreSQL and a job is enqueued to **BullMQ** (Redis).
3. **Agent Activation:** A background worker picks up the job and initializes the `AgentService`.
4. **Context Loading:** The agent retrieves the ticket content and builds a **Tenant-Locked** system prompt.
5. **Multi-Step Reasoning:**
   - **Identity:** Calls `get_customer_info` to find the customer's "Tier."
   - **Knowledge:** Calls `search_kb` which performs a **pgvector semantic search** (Cosine Similarity).
   - **Triage:** Calls `set_priority` based on the customer tier.
6. **Deterministic Decision:** After the LLM loop, the system evaluates the `kbSimilarityScore`.
7. **Resolution:** If the score >= 50%, it updates the ticket to `RESOLVED` and stores the `publicResponse`. Otherwise, it routes to `HUMAN_QUEUE`.
8. **Auditing:** Every thought and tool call is saved to the `agent_traces` table for human review.

### Prompt Injection Defence

User-provided ticket content is passed as the `user` message. The `system` message (tenant context + rules + tool descriptions) is set server-side and is structurally separate — manipulating the ticket content cannot alter the system prompt or tool scoping.

---

## Project Assumptions

- **Just-in-Time Onboarding:** To ensure a frictionless user experience, the system automatically provisions `BRONZE` tier customer profiles for new email addresses on their first ticket.
- **Hybrid AI Strategy:** The architecture utilizes a dual-model approach, leveraging **Groq** for high-speed reasoning (Llama 3) and **OpenAI** for high-dimensional semantic embeddings.
- **Deterministic Guardrails:** While the AI is autonomous, its final actions are gated by a deterministic confidence engine to ensure high-quality, hallucination-free resolutions.

---
## Dev logs

#### Entry 1: Tool Scoping & Tenant Isolation
**The Issue**: During early development, the AI assistant (Cursor/Copilot) generated a `search_kb` tool that included `tenant_id` as an input parameter in the JSON schema. This would have allowed the LLM to theoretically "request" data from other companies if prompted maliciously.

**The Fix**: I removed `tenant_id` from all tool parameter schemas. The `AgentService` now injects the `tenantId` (derived from the server-side context) directly into the database queries. The AI model is physically unaware of the tenant ID and cannot manipulate it.

#### Entry 2: Confidence Threshold Calibration
While testing the prototype with OpenAI's `text-embedding-3-small` model, the AI correctly identified the right KB articles but failed to "Auto-Resolve" them, routing them to humans instead.

**The Issue**: The system was using a legacy threshold of **85%** confidence. However, the newer OpenAI `v3` embeddings use a different mathematical distribution where a near-perfect semantic match often scores between **0.50 and 0.60**.

**The fix**: Adjusted the deterministic decision engine's threshold to **50%** and updated the `AgentService` to include descriptive logging in the `agent_traces`. This allows the system to be "active" as required by the case study while still maintaining a safe guardrail against low-scoring hallucinations.

#### Entry 3: Multi-Tenant Customer Uniqueness
**The Issue**: A standard `@@unique([email])` constraint would prevent the same customer from existing across two different service providers (Tenants) in our SaaS platform.

**The Fix**: I implemented a composite unique constraint `@@unique([tenantId, email])`. This ensures that a user can be a "Gold" customer at Acme Corp and a "Bronze" customer at Globex Inc simultaneously without data collision, maintaining strict logical isolation.

#### Entry 4: Integrating pgvector with Prisma ORM
**The Issue**: Prisma does not natively support the `vector` type provided by the `pgvector` extension, which is required for our semantic search feature.

**The Fix**: I utilized Prisma's `Unsupported("vector(1536)")` type for the `embedding` column. This allowed us to keep the schema in sync while using `$executeRaw` for the specialized vector operations (like Cosine Similarity search), successfully bridging the gap between a high-level ORM and specialized AI database extensions.

---

## Trade-offs & What I'd Improve

| Trade-off | Current | With More Time |
|---|---|---|
| Real-time updates | Polling agentStatus | WebSockets / SSE for live agent trace streaming |
| Vector Engine | pgvector (1536 dims) | Multi-model embedding reranking  |
| Widget Support | Standalone intake page | Embeddable JS widget for 3rd party site integration |
| Observability | Pino logs + Bull Board | OpenTelemetry traces + Grafana dashboard |
| Testing | Manual | Vitest unit tests for agent service + tool isolation |
