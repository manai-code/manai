import { NextResponse } from "next/server";
import { prisma } from "@manai/db";
import { requireCreator } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { enqueueAnalyzeOpportunity } from "@/lib/jobs";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  try {
    const creator = await requireCreator();
    const { id } = await params;
    const opportunity = await prisma.opportunity.findFirst({
      where: { id, creatorId: creator.id },
    });
    if (!opportunity) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const result = await enqueueAnalyzeOpportunity(creator.id, id);
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error, 500);
  }
}
