import { NextResponse } from "next/server";
import { prisma } from "@manai/db";
import { opportunityInputSchema } from "@manai/validation";
import { scoutOpportunityText } from "@manai/ai";
import { requireCreator } from "@/lib/auth";
import { jsonError } from "@/lib/http";

export async function GET() {
  try {
    const creator = await requireCreator();
    const opportunities = await prisma.opportunity.findMany({
      where: { creatorId: creator.id },
      include: { brand: true },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(opportunities);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const creator = await requireCreator();
    const body = opportunityInputSchema.parse(await request.json());

    const brand = await prisma.brand.findFirst({
      where: { id: body.brandId, creatorId: creator.id },
    });
    if (!brand) return NextResponse.json({ error: "Brand not found" }, { status: 404 });

    let scout = null;
    if (body.sourceText && process.env.AI_API_KEY) {
      try {
        scout = await scoutOpportunityText(creator.id, body.sourceText);
      } catch {
        scout = null;
      }
    }

    const opportunity = await prisma.opportunity.create({
      data: {
        creatorId: creator.id,
        brandId: body.brandId,
        contactId: body.contactId,
        title: body.title || scout?.title || `${brand.name} opportunity`,
        sourceText: body.sourceText,
        budgetAmount: body.budgetAmount ?? scout?.budget ?? undefined,
        currency: body.currency ?? scout?.currency ?? "INR",
        deliverables: body.deliverables ?? scout?.deliverables ?? undefined,
        deadline: body.deadline ? new Date(body.deadline) : undefined,
        usageRights: body.usageRights ?? scout?.usage_rights ?? undefined,
        exclusivity: body.exclusivity ?? scout?.exclusivity ?? undefined,
        requirements: body.requirements ?? scout?.requirements ?? undefined,
        confidence: scout?.confidence,
      },
    });

    return NextResponse.json(opportunity, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
