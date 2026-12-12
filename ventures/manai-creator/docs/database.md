# Database

PostgreSQL is the source of structured truth. pgvector is reserved for later semantic memory and is not required for MVP.

## MVP models

- `Creator` — tenant. All business rows carry `creatorId`.
- `Brand` — unique per creator by name.
- `Contact` — person at a brand.
- `Opportunity` — structured deal record.
- `Draft` — generated response text.
- `ApprovalRequest` — first-class human-in-the-loop record.
- `AiRun` — audit log of agent executions.

Campaigns, contracts, payments, conversations, and vector memory are deferred.

## Ownership

Every query in `@manai/db` filters by `creatorId`. API routes resolve the creator from the session before touching data. Do not rely on frontend filtering.

Row Level Security can be added in Supabase after the application-layer filters are proven.

## Indexes

`creatorId` is indexed on every tenant table. Opportunity status is indexed for dashboard queues.
