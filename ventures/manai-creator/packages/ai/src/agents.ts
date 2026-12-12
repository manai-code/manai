import { loadEnv } from "@manai/config";
import { prisma, type Prisma } from "@manai/db";
import {
  opportunityAnalysisSchema,
  scoutExtractionSchema,
  type OpportunityAnalysis,
} from "@manai/validation";
import { createAiProvider, type AiProvider, type ChatMessage } from "./provider";
import {
  opportunityAnalystSystemPrompt,
  opportunityScoutSystemPrompt,
  repairSystemPrompt,
} from "./prompts";
import { createApprovalRequest, createDraft, getOpportunity, listBrandHistory } from "./tools";

function parseJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  return JSON.parse(fenced?.[1] ?? trimmed);
}

async function completeJson<T>(
  provider: AiProvider,
  schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false; error: { message: string } } },
  messages: ChatMessage[],
): Promise<{ data: T; raw: string; model: string; usage: CompletionUsage | undefined; repaired: boolean }> {
  const first = await provider.complete(messages, { json: true });
  const firstParsed = tryParse(schema, first.text);
  if (firstParsed) {
    return { data: firstParsed, raw: first.text, model: first.model, usage: first.usage, repaired: false };
  }

  const repair = await provider.complete(
    [
      { role: "system", content: repairSystemPrompt },
      {
        role: "user",
        content: `Schema error: ${describeParseError(schema, first.text)}\n\nJSON to repair:\n${first.text}`,
      },
    ],
    { json: true },
  );

  const repaired = tryParse(schema, repair.text);
  if (!repaired) {
    throw new Error("AI output failed schema validation after repair");
  }

  return { data: repaired, raw: repair.text, model: repair.model, usage: repair.usage, repaired: true };
}

type CompletionUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
};

function tryParse<T>(
  schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false; error: { message: string } } },
  text: string,
): T | null {
  try {
    const parsed = parseJson(text);
    const result = schema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

function describeParseError(
  schema: { safeParse: (v: unknown) => { success: true; data: unknown } | { success: false; error: { message: string } } },
  text: string,
): string {
  try {
    const parsed = parseJson(text);
    const result = schema.safeParse(parsed);
    return result.success ? "unknown" : result.error.message;
  } catch (error) {
    return error instanceof Error ? error.message : "invalid JSON";
  }
}

async function logRun(input: {
  creatorId: string;
  opportunityId?: string;
  agent: string;
  model: string;
  payload: Prisma.InputJsonValue;
  output?: Prisma.InputJsonValue;
  toolsUsed: string[];
  status: string;
  latencyMs: number;
  tokenUsage?: Prisma.InputJsonValue;
  error?: string;
}) {
  return prisma.aiRun.create({
    data: {
      creatorId: input.creatorId,
      opportunityId: input.opportunityId,
      agent: input.agent,
      model: input.model,
      input: input.payload,
      output: input.output,
      toolsUsed: input.toolsUsed,
      status: input.status,
      latencyMs: input.latencyMs,
      tokenUsage: input.tokenUsage,
      error: input.error,
    },
  });
}

export async function scoutOpportunityText(creatorId: string, sourceText: string) {
  const env = loadEnv();
  const provider = createAiProvider();
  const started = Date.now();

  try {
    const result = await completeJson(provider, scoutExtractionSchema, [
      { role: "system", content: opportunityScoutSystemPrompt },
      { role: "user", content: sourceText },
    ]);

    await logRun({
      creatorId,
      agent: "opportunity_scout",
      model: result.model || env.AI_MODEL,
      payload: { sourceText },
      output: result.data as Prisma.InputJsonValue,
      toolsUsed: [],
      status: result.repaired ? "repaired" : "succeeded",
      latencyMs: Date.now() - started,
      tokenUsage: result.usage as Prisma.InputJsonValue | undefined,
    });

    return result.data;
  } catch (error) {
    await logRun({
      creatorId,
      agent: "opportunity_scout",
      model: env.AI_MODEL,
      payload: { sourceText },
      toolsUsed: [],
      status: "failed",
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Unknown scout error",
    });
    throw error;
  }
}

export async function analyzeOpportunity(creatorId: string, opportunityId: string) {
  const env = loadEnv();
  const provider = createAiProvider();
  const started = Date.now();
  const toolsUsed = ["getOpportunity", "listBrandHistory"];

  const opportunity = await getOpportunity({ creatorId }, opportunityId);
  if (!opportunity) {
    throw new Error("Opportunity not found");
  }

  await prisma.opportunity.update({
    where: { id: opportunityId },
    data: { status: "ANALYZING" },
  });

  try {
    const history = await listBrandHistory({ creatorId }, opportunity.brandId);
    const userPayload = {
      opportunity: {
        title: opportunity.title,
        brand: opportunity.brand.name,
        status: opportunity.status,
        sourceText: opportunity.sourceText,
        budgetAmount: opportunity.budgetAmount,
        currency: opportunity.currency,
        deliverables: opportunity.deliverables,
        deadline: opportunity.deadline,
        usageRights: opportunity.usageRights,
        exclusivity: opportunity.exclusivity,
        requirements: opportunity.requirements,
      },
      brandHistory: history,
    };

    const result = await completeJson<OpportunityAnalysis>(provider, opportunityAnalysisSchema, [
      { role: "system", content: opportunityAnalystSystemPrompt },
      { role: "user", content: JSON.stringify(userPayload) },
    ]);

    const analysis = result.data;
    toolsUsed.push("createDraft", "createApprovalRequest");

    const draft = await createDraft({ creatorId }, opportunityId, analysis.draft_response);
    const approval = await createApprovalRequest(
      { creatorId },
      {
        opportunityId,
        agentId: "opportunity_analyst",
        actionType: "send_response_draft",
        riskLevel: analysis.risk_level,
        payload: {
          recommended_action: analysis.recommended_action,
          draftId: draft.id,
          draft_response: analysis.draft_response,
          summary: analysis.summary,
        },
      },
    );

    const updated = await prisma.opportunity.update({
      where: { id: opportunityId },
      data: {
        status: "AWAITING_APPROVAL",
        analysisSummary: analysis.summary,
        recommendedAction: analysis.recommended_action,
        estimatedValue:
          analysis.estimated_value === null ? undefined : analysis.estimated_value,
        riskLevel: analysis.risk_level,
        confidence: analysis.extracted?.confidence ?? undefined,
        deliverables: analysis.extracted?.deliverables ?? opportunity.deliverables,
        usageRights: analysis.extracted?.usage_rights ?? opportunity.usageRights,
        exclusivity: analysis.extracted?.exclusivity ?? opportunity.exclusivity,
        requirements: analysis.extracted?.requirements ?? opportunity.requirements,
        budgetAmount:
          analysis.extracted?.budget == null ? opportunity.budgetAmount : analysis.extracted.budget,
      },
    });

    await logRun({
      creatorId,
      opportunityId,
      agent: "orchestrator",
      model: result.model || env.AI_MODEL,
      payload: userPayload as Prisma.InputJsonValue,
      output: {
        analysis,
        draftId: draft.id,
        approvalId: approval.id,
      } as Prisma.InputJsonValue,
      toolsUsed,
      status: result.repaired ? "repaired" : "succeeded",
      latencyMs: Date.now() - started,
      tokenUsage: result.usage as Prisma.InputJsonValue | undefined,
    });

    return { analysis, draft, approval, opportunity: updated };
  } catch (error) {
    await prisma.opportunity.update({
      where: { id: opportunityId },
      data: { status: "NEW" },
    });

    await logRun({
      creatorId,
      opportunityId,
      agent: "opportunity_analyst",
      model: env.AI_MODEL,
      payload: { opportunityId },
      toolsUsed,
      status: "failed",
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Unknown analysis error",
    });
    throw error;
  }
}

export async function generateDraft(creatorId: string, opportunityId: string) {
  const result = await analyzeOpportunity(creatorId, opportunityId);
  return result.draft;
}
