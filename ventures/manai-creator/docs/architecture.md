# Architecture

Modular monolith. Clear module boundaries. No microservices in MVP.

```text
                    MANAI WEB APP
                         │
                         ▼
                  API / APPLICATION
                         │
          ┌──────────────┼──────────────┐
          │              │              │
          ▼              ▼              ▼
       Database        AI Layer       Job Queue
          │              │              │
          │              ▼              ▼
          │          Agent Runtime    Workers
          │              │
          │              ▼
          │          AI Tools
          │
          ▼
     Business Data
```

## Modules

| Package | Responsibility |
| --- | --- |
| `@manai/web` | UI, auth cookies, server actions / API routes |
| `@manai/worker` | BullMQ processors for AI jobs |
| `@manai/db` | Prisma client, ownership-scoped queries |
| `@manai/ai` | Provider, prompts, agents, tools |
| `@manai/validation` | Zod schemas including AI outputs |
| `@manai/config` | Environment variables |
| `@manai/types` | Shared enums and DTOs |

## Deterministic code vs AI

Code owns authentication, authorization, writes, validation, calculations, permissions, state transitions, and approval enforcement.

AI owns classification, summarization, recommendations, draft generation, and natural-language assistance.

## Job processing

`analyze-opportunity` jobs go through Redis + BullMQ when `REDIS_URL` is reachable. If Redis is unavailable, the API runs the same processor in-process so local development still works.

## Auth

Supabase Auth is the production path. `DEV_AUTH=true` provisions a single local creator for development without Supabase.
