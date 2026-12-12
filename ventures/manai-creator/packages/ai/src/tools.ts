import { prisma, type Prisma } from "@manai/db";

export type ToolContext = {
  creatorId: string;
};

export async function getCreator(ctx: ToolContext) {
  return prisma.creator.findFirst({ where: { id: ctx.creatorId } });
}

export async function getBrand(ctx: ToolContext, brandId: string) {
  return prisma.brand.findFirst({
    where: { id: brandId, creatorId: ctx.creatorId },
  });
}

export async function getOpportunity(ctx: ToolContext, opportunityId: string) {
  return prisma.opportunity.findFirst({
    where: { id: opportunityId, creatorId: ctx.creatorId },
    include: { brand: true, contact: true, drafts: { orderBy: { createdAt: "desc" } } },
  });
}

export async function listBrandHistory(ctx: ToolContext, brandId: string) {
  return prisma.opportunity.findMany({
    where: { creatorId: ctx.creatorId, brandId },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      title: true,
      status: true,
      budgetAmount: true,
      estimatedValue: true,
      recommendedAction: true,
      createdAt: true,
    },
  });
}

export async function createDraft(ctx: ToolContext, opportunityId: string, body: string) {
  const opportunity = await getOpportunity(ctx, opportunityId);
  if (!opportunity) {
    throw new Error("Opportunity not found");
  }

  return prisma.draft.create({
    data: {
      creatorId: ctx.creatorId,
      opportunityId,
      body,
    },
  });
}

export async function createApprovalRequest(
  ctx: ToolContext,
  input: {
    opportunityId: string;
    agentId: string;
    actionType: string;
    riskLevel: "LOW" | "MEDIUM" | "HIGH";
    payload: Prisma.InputJsonValue;
  },
) {
  return prisma.approvalRequest.create({
    data: {
      creatorId: ctx.creatorId,
      opportunityId: input.opportunityId,
      agentId: input.agentId,
      actionType: input.actionType,
      riskLevel: input.riskLevel,
      payload: input.payload,
      status: "PENDING",
    },
  });
}

export const manaiTools = {
  getCreator,
  getBrand,
  getOpportunity,
  listBrandHistory,
  createDraft,
  createApprovalRequest,
};
