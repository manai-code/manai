import { NextResponse } from "next/server";
import { prisma } from "@manai/db";
import { approvalDecisionSchema } from "@manai/validation";
import { requireCreator } from "@/lib/auth";
import { jsonError } from "@/lib/http";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const creator = await requireCreator();
    const { id } = await params;
    const { decision } = approvalDecisionSchema.parse(await request.json());

    const approval = await prisma.approvalRequest.findFirst({
      where: { id, creatorId: creator.id },
    });
    if (!approval) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (approval.status !== "PENDING") {
      return NextResponse.json({ error: "Approval is not pending" }, { status: 409 });
    }

    if (decision === "reject") {
      const updated = await prisma.approvalRequest.update({
        where: { id },
        data: {
          status: "REJECTED",
          rejectedAt: new Date(),
          approvedBy: creator.id,
        },
      });
      if (approval.opportunityId) {
        await prisma.opportunity.update({
          where: { id: approval.opportunityId },
          data: { status: "ANALYZED" },
        });
      }
      return NextResponse.json(updated);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.approvalRequest.update({
        where: { id },
        data: {
          status: "EXECUTED",
          approvedAt: new Date(),
          executedAt: new Date(),
          approvedBy: creator.id,
        },
      });

      if (approval.opportunityId) {
        const payload = approval.payload as { recommended_action?: string };
        const nextStatus =
          payload.recommended_action === "accept"
            ? "ACCEPTED"
            : payload.recommended_action === "decline"
              ? "DECLINED"
              : "NEGOTIATING";
        await tx.opportunity.update({
          where: { id: approval.opportunityId },
          data: { status: nextStatus },
        });
      }

      return next;
    });

    return NextResponse.json(updated);
  } catch (error) {
    return jsonError(error);
  }
}
