# API

MVP routes live in the Next.js app (`apps/web/src/app/api`).

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/brands` | List brands for the session creator |
| POST | `/api/brands` | Create brand |
| PATCH | `/api/brands/:id` | Update brand |
| DELETE | `/api/brands/:id` | Delete brand |
| GET | `/api/opportunities` | List opportunities |
| POST | `/api/opportunities` | Create opportunity (optional raw source text) |
| GET | `/api/opportunities/:id` | Opportunity detail |
| PATCH | `/api/opportunities/:id` | Update opportunity |
| POST | `/api/opportunities/:id/analyze` | Enqueue/run analysis |
| POST | `/api/opportunities/:id/draft` | Generate a response draft |
| GET | `/api/approvals` | List approval requests |
| POST | `/api/approvals/:id/decide` | Approve or reject |

All routes require an authenticated creator. Writes never accept `creatorId` from the client.

Worker jobs:

- `analyze-opportunity`
- `generate-draft`
