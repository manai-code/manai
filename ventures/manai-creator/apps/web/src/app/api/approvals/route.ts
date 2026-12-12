import { NextResponse } from "next/server";
import { prisma } from "@manai/db";
import { requireCreator } from "@/lib/auth";
import { jsonError } from "@/lib/http";

export async function GET() {
  try {
    const creator = await requireCreator();
    const approvals = await prisma.approvalRequest.findMany({
      where: { creatorId: creator.id },
      include: { opportunity: { include: { brand: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(approvals);
  } catch (error) {
    return jsonError(error);
  }
}
