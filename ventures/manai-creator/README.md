# MANAI

MANAI is an AI-powered digital manager for creators. It is a **business operating system** with an AI agent layer on top of structured business data.

The database is the source of truth. AI is the intelligence layer, not the source of truth.

## Current MVP

The first vertical slice:

```text
Creator → Brand → Opportunity → AI analysis → Recommendation → Draft → Human approval → History
```

The product works without AI. Analysis and drafts are additive.

## Stack

- Next.js + TypeScript + Tailwind + shadcn/ui
- PostgreSQL + Prisma
- Supabase Auth (optional `DEV_AUTH` for local)
- OpenAI-compatible AI provider
- Redis + BullMQ worker (HTTP fallback when Redis is down)

## Setup

```bash
npx pnpm@9.15.0 install
cp .env.example .env
# set DATABASE_URL, and either Supabase keys or DEV_AUTH=true
npx pnpm@9.15.0 db:generate
npx pnpm@9.15.0 db:push
npx pnpm@9.15.0 dev
```

Open [http://localhost:3000](http://localhost:3000).

Worker (optional):

```bash
npx pnpm@9.15.0 dev:worker
```

## Monorepo

```text
apps/web          Next.js application
apps/worker       BullMQ workers
packages/db       Prisma schema and client
packages/ai       Agents, tools, structured output
packages/types    Shared TypeScript types
packages/config   Environment loading
packages/validation  Zod schemas
docs/             Architecture and product docs
```

## Documentation

See `docs/` for PRD, architecture, database, AI agents, API, security, and roadmap.
