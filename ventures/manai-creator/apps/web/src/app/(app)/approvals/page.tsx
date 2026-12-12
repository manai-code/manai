"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Approval = {
  id: string;
  status: string;
  actionType: string;
  riskLevel: string;
  createdAt: string;
  opportunity: { id: string; title: string; brand: { name: string } } | null;
};

export default function ApprovalsPage() {
  const queryClient = useQueryClient();
  const approvals = useQuery({
    queryKey: ["approvals"],
    queryFn: async () => {
      const res = await fetch("/api/approvals");
      if (!res.ok) throw new Error("Failed to load approvals");
      return (await res.json()) as Approval[];
    },
  });

  const decide = useMutation({
    mutationFn: async ({ id, decision }: { id: string; decision: "approve" | "reject" }) => {
      const res = await fetch(`/api/approvals/${id}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error ?? "Decision failed");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["approvals"] }),
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Approvals</h1>
      <p className="mt-1 text-sm text-white/50">
        Medium and high-risk actions wait here. Approval is recorded before any state change.
      </p>
      <div className="mt-6 space-y-3">
        {approvals.data?.map((item) => (
          <Card key={item.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  {item.opportunity?.brand.name ?? "Unknown brand"} · {item.opportunity?.title}
                </p>
                <p className="text-sm text-white/50">
                  {item.actionType.replaceAll("_", " ")} · {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={item.riskLevel === "HIGH" ? "bad" : item.riskLevel === "MEDIUM" ? "warn" : "neutral"}>
                  {item.riskLevel}
                </Badge>
                <Badge>{item.status}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              {item.opportunity ? (
                <Link href={`/opportunities/${item.opportunity.id}`} className="text-sm text-gold-400">
                  Open opportunity
                </Link>
              ) : null}
              {item.status === "PENDING" ? (
                <>
                  <Button onClick={() => decide.mutate({ id: item.id, decision: "approve" })}>
                    Approve
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => decide.mutate({ id: item.id, decision: "reject" })}
                  >
                    Reject
                  </Button>
                </>
              ) : null}
            </div>
          </Card>
        ))}
        {approvals.data?.length === 0 ? (
          <Card className="text-sm text-white/50">Nothing waiting for review.</Card>
        ) : null}
      </div>
    </div>
  );
}
