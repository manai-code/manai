import { recommendedActions, riskLevels } from "@manai/types";
import { z } from "zod";

export const brandInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  website: z.string().trim().url().optional().or(z.literal("")),
  notes: z.string().max(4000).optional(),
});

export const contactInputSchema = z.object({
  brandId: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().optional().or(z.literal("")),
  role: z.string().max(120).optional(),
});

export const opportunityInputSchema = z.object({
  brandId: z.string().min(1),
  contactId: z.string().optional(),
  title: z.string().trim().min(1).max(200),
  sourceText: z.string().max(20000).optional(),
  budgetAmount: z.number().nonnegative().optional(),
  currency: z.string().length(3).optional(),
  deliverables: z.string().max(4000).optional(),
  deadline: z.string().datetime().optional(),
  usageRights: z.string().max(2000).optional(),
  exclusivity: z.string().max(2000).optional(),
  requirements: z.string().max(4000).optional(),
});

export const opportunityPatchSchema = opportunityInputSchema.partial().extend({
  status: z
    .enum([
      "NEW",
      "ANALYZING",
      "ANALYZED",
      "AWAITING_APPROVAL",
      "NEGOTIATING",
      "ACCEPTED",
      "DECLINED",
      "CLOSED",
    ])
    .optional(),
});

const riskLevelSchema = z
  .string()
  .transform((value) => value.toUpperCase())
  .pipe(z.enum(riskLevels));

export const recommendedActionSchema = z
  .string()
  .transform((value) => value.toLowerCase().replace(/\s+/g, "_"))
  .pipe(z.enum(recommendedActions));

export const opportunityAnalysisSchema = z.object({
  summary: z.string().min(1),
  estimated_value: z.number().nonnegative().nullable(),
  risk_level: riskLevelSchema,
  recommended_action: recommendedActionSchema,
  reasoning: z.array(z.string()).min(1),
  draft_response: z.string().min(1),
  requires_approval: z.boolean(),
  extracted: z
    .object({
      brand: z.string().nullable().optional(),
      budget: z.number().nullable().optional(),
      currency: z.string().nullable().optional(),
      deliverables: z.string().nullable().optional(),
      deadline: z.string().nullable().optional(),
      usage_rights: z.string().nullable().optional(),
      exclusivity: z.string().nullable().optional(),
      requirements: z.string().nullable().optional(),
      confidence: z.number().min(0).max(1).nullable().optional(),
    })
    .optional(),
});

export type OpportunityAnalysis = z.infer<typeof opportunityAnalysisSchema>;

export const scoutExtractionSchema = z.object({
  brand: z.string().nullable(),
  title: z.string(),
  contact_name: z.string().nullable(),
  contact_email: z.string().nullable(),
  budget: z.number().nullable(),
  currency: z.string().nullable(),
  deliverables: z.string().nullable(),
  deadline: z.string().nullable(),
  usage_rights: z.string().nullable(),
  exclusivity: z.string().nullable(),
  requirements: z.string().nullable(),
  confidence: z.number().min(0).max(1),
});

export type ScoutExtraction = z.infer<typeof scoutExtractionSchema>;

export const approvalDecisionSchema = z.object({
  decision: z.enum(["approve", "reject"]),
});
