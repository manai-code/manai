export const opportunityStatuses = [
  "NEW",
  "ANALYZING",
  "ANALYZED",
  "AWAITING_APPROVAL",
  "NEGOTIATING",
  "ACCEPTED",
  "DECLINED",
  "CLOSED",
] as const;

export type OpportunityStatus = (typeof opportunityStatuses)[number];

export const riskLevels = ["LOW", "MEDIUM", "HIGH"] as const;
export type RiskLevel = (typeof riskLevels)[number];

export const approvalStatuses = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "EXPIRED",
  "EXECUTED",
  "FAILED",
] as const;
export type ApprovalStatus = (typeof approvalStatuses)[number];

export const recommendedActions = [
  "accept",
  "negotiate",
  "decline",
  "request_more_info",
] as const;
export type RecommendedAction = (typeof recommendedActions)[number];

export const agents = [
  "orchestrator",
  "opportunity_scout",
  "opportunity_analyst",
] as const;
export type AgentId = (typeof agents)[number];
