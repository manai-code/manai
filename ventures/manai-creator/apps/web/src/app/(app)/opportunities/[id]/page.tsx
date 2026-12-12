"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";

type OpportunityDetail = {
  id: string;
  title: string;
  status: string;
  sourceText: string | null;
  budgetAmount: string | null;
  estimatedValue: string | null;
  currency: string;
  deliverables: string | null;
  deadline: string | null;
  usageRights: string | null;
  exclusivity: string | null;
  requirements: string | null;
  analysisSummary: string | null;
  recommendedAction: string | null;
  riskLevel: string | null;
  brand: { name: string };
  drafts: Array<{ id: string; body: string; createdAt: string }>;
  approvals: Array<{ id: string; status: string; actionType: string; riskLevel: string }>;
  aiRuns: Array<{ id: string; agent: string; status: string; createdAt: string; error: string | null }>;
};

export default function OpportunityDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["opportunity", params.id],
    queryFn: async () => {
      const res = await fetch(`/api/opportunities/${params.id}`);
      if (!res.ok) throw new Error("Failed to load opportunity");
      return (await res.json()) as OpportunityDetail;
    },
  });

  const analyze = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/opportunities/${params.id}/analyze`, { method: "POST" });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error ?? "Analysis failed");
      return payload;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunity", params.id] });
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunity", params.id] });
    },
  });

  const item = query.data;
  const pending = item?.approvals.find((approval) => approval.status === "PENDING");
  const draft = item?.drafts[0];

  return (
    <div className="space-y-6">
      {item ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-white/50">{item.brand.name}</p>
              <h1 className="text-2xl font-semibold">{item.title}</h1>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={item.status === "AWAITING_APPROVAL" ? "gold" : "neutral"}>
                {item.status.replaceAll("_", " ")}
              </Badge>
              <Button onClick={() => analyze.mutate()} disabled={analyze.isPending}>
                {analyze.isPending ? "Analyzing…" : "Analyze with MANAI"}
              </Button>
            </div>
          </div>
          {analyze.error ? (
            <p className="text-sm text-red-300">{(analyze.error as Error).message}</p>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h2 className="mb-3 text-sm uppercase tracking-wide text-white/40">Structured record</h2>
              <dl className="space-y-2 text-sm">
                <Row label="Budget" value={formatMoney(item.budgetAmount, item.currency)} />
                <Row label="Estimated value" value={formatMoney(item.estimatedValue, item.currency)} />
                <Row label="Deliverables" value={item.deliverables} />
                <Row label="Deadline" value={item.deadline?.slice(0, 10)} />
                <Row label="Usage rights" value={item.usageRights} />
                <Row label="Exclusivity" value={item.exclusivity} />
                <Row label="Requirements" value={item.requirements} />
              </dl>
            </Card>
            <Card>
              <h2 className="mb-3 text-sm uppercase tracking-wide text-white/40">AI recommendation</h2>
              {item.analysisSummary ? (
                <div className="space-y-2 text-sm">
                  <p>{item.analysisSummary}</p>
                  <p>
                    Action: <strong>{item.recommendedAction}</strong> · Risk: {item.riskLevel}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-white/50">
                  No analysis yet. MANAI will write structured output and a draft, then wait for approval.
                </p>
              )}
            </Card>
          </div>
          {item.sourceText ? (
            <Card>
              <h2 className="mb-3 text-sm uppercase tracking-wide text-white/40">Source text</h2>
              <pre className="whitespace-pre-wrap text-sm text-white/70">{item.sourceText}</pre>
            </Card>
          ) : null}
          <Card>
            <h2 className="mb-3 text-sm uppercase tracking-wide text-white/40">Draft response</h2>
            {draft ? (
              <pre className="whitespace-pre-wrap text-sm text-white/80">{draft.body}</pre>
            ) : (
              <p className="text-sm text-white/50">No draft stored yet.</p>
            )}
            {pending ? (
              <div className="mt-4 flex gap-2">
                <Button onClick={() => decide.mutate({ id: pending.id, decision: "approve" })}>
                  Approve action
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => decide.mutate({ id: pending.id, decision: "reject" })}
                >
                  Reject
                </Button>
              </div>
            ) : null}
          </Card>
          <Card>
            <h2 className="mb-3 text-sm uppercase tracking-wide text-white/40">AI run history</h2>
            <div className="space-y-2 text-sm">
              {item.aiRuns.map((run) => (
                <div key={run.id} className="flex justify-between text-white/70">
                  <span>
                    {run.agent} · {run.status}
                    {run.error ? ` · ${run.error}` : ""}
                  </span>
                  <span>{new Date(run.createdAt).toLocaleString()}</span>
                </div>
              ))}
              {item.aiRuns.length === 0 ? <p className="text-white/50">No runs yet.</p> : null}
            </div>
          </Card>
        </>
      ) : (
        <p className="text-white/50">{query.isLoading ? "Loading…" : "Opportunity not found."}</p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-white/40">{label}</dt>
      <dd className="text-right">{value || "—"}</dd>
    </div>
  );
}
