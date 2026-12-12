export const QUEUE_NAME = "manai-jobs";

export type ManaiJob =
  | { name: "analyze-opportunity"; data: { creatorId: string; opportunityId: string } }
  | { name: "generate-draft"; data: { creatorId: string; opportunityId: string } };
