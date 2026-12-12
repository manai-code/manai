import { NextResponse } from "next/server";
import { prisma } from "@manai/db";
import { opportunityPatchSchema } from "@manai/validation";
import { requireCreator } from "@/lib/auth";
import { jsonError } from "@/lib/http";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const creator = await requireCreator();
    const { id } = await params;
    const opportunity = await prisma.opportunity.findFirst({
      where: { id, creatorId: creator.id },
      include: {
        brand: true,
        contact: true,
        drafts: { orderBy: { createdAt: "desc" } },
        approvals: { orderBy: { createdAt: "desc" } },
        aiRuns: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    });
    if (!opportunity) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(opportunity);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const creator = await requireCreator();
    const { id } = await params;
    const body = opportunityPatchSchema.parse(await request.json());
    const existing = await prisma.opportunity.findFirst({
      where: { id, creatorId: creator.id },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const opportunity = await prisma.opportunity.update({
      where: { id },
      data: {
        title: body.title,
        status: body.status,
        sourceText: body.sourceText,
        budgetAmount: body.budgetAmount,
        currency: body.currency,
        deliverables: body.deliverables,
        deadline: body.deadline ? new Date(body.deadline) : undefined,
        usageRights: body.usageRights,
        exclusivity: body.exclusivity,
        requirements: body.requirements,
      },
    });
    return NextResponse.json(opportunity);
  } catch (error) {
    return jsonError(error);
  }
}
