# Security

MANAI will store sensitive creator business data.

## Requirements in MVP

- Authentication via Supabase (or explicit `DEV_AUTH` local bypass)
- Authorization by `creatorId` on every query
- Input validation with Zod
- AI output validation before writes
- Approval enforcement for send/accept-class actions
- Secrets only on the server (`AI_API_KEY`, `DATABASE_URL`, service role)

## Explicitly out of frontend

API keys, OAuth secrets, database credentials, and service role keys.

## Later

PostgreSQL RLS, rate limiting, audit export, and cross-tenant security tests.
