import { prisma } from "@manai/db";
import { getSessionCreator } from "@/lib/auth";
import { Card, Badge } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import Link from "next/link";

export default async function DashboardPage() {
  const creator = await getSessionCreator();
  if (!creator) return null;

  const [opportunityCount, pendingApprovals, recent] = await Promise.all([
    prisma.opportunity.count({ where: { creatorId: creator.id } }),
    prisma.approvalRequest.count({
      where: { creatorId: creator.id, status: "PENDING" },
    }),
    prisma.opportunity.findMany({
      where: { creatorId: creator.id },
      include: { brand: true },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Business desk</h1>
        <p className="mt-1 text-sm text-white/50">
          Structured records first. MANAI recommends. You approve.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs uppercase tracking-wide text-white/40">Opportunities</p>
          <p className="mt-2 text-3xl">{opportunityCount}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-white/40">Pending approvals</p>
          <p className="mt-2 text-3xl">{pendingApprovals}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-white/40">Next step</p>
          <p className="mt-2 text-sm text-white/70">
            {pendingApprovals > 0
              ? "Review drafts waiting on you."
              : "Add a brand, then log an inbound opportunity."}
          </p>
        </Card>
      </div>
      <div>
        <h2 className="mb-3 text-sm uppercase tracking-wide text-white/40">Recent opportunities</h2>
        <div className="space-y-3">
          {recent.length === 0 ? (
            <Card className="text-sm text-white/50">No opportunities yet.</Card>
          ) : (
            recent.map((item) => (
              <Link key={item.id} href={`/opportunities/${item.id}`}>
                <Card className="flex items-center justify-between hover:border-gold-500/40">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-white/50">{item.brand.name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-white/70">
                      {formatMoney(item.budgetAmount?.toString(), item.currency)}
                    </span>
                    <Badge tone={item.status === "AWAITING_APPROVAL" ? "gold" : "neutral"}>
                      {item.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
