# AI agents

Do not implement MANAI as one giant prompt.

## MVP agents

- **Manager / Orchestrator** — routes a user request, loads required records, records the run, decides if approval is required.
- **Opportunity Scout** — extracts structured opportunity fields from raw text.
- **Opportunity Analyst** — scores a stored opportunity, recommends an action, and drafts a response.

Later agents (inbox, relationship, negotiation, contract, finance, campaign, growth) are documented only.

## Tooling

Agents call typed tools (`getCreator`, `getBrand`, `getOpportunity`, `createDraft`, `createApprovalRequest`). Tools validate input, run application logic, and write through Prisma. Agents never receive database credentials.

## Structured output

Opportunity analysis must validate against Zod before persistence:

```json
{
  "summary": "...",
  "estimated_value": 65000,
  "risk_level": "medium",
  "recommended_action": "negotiate",
  "reasoning": ["..."],
  "draft_response": "...",
  "requires_approval": true
}
```

Invalid output is logged on `AiRun`, then a single repair pass is attempted. If repair fails, the run is marked failed and no business write occurs.

## Human-in-the-loop

- Low risk: classify, summarize, extract.
- Medium risk: negotiation strategy, draft response — generate, then review.
- High risk: send, accept deal, financial actions — always require `ApprovalRequest`.
