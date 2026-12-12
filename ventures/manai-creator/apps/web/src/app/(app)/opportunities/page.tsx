"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { formatMoney } from "@/lib/utils";

type Brand = { id: string; name: string };
type Opportunity = {
  id: string;
  title: string;
  status: string;
  currency: string;
  budgetAmount: string | null;
  brand: Brand;
};

export default function OpportunitiesPage() {
  const router = useRouter();
  const [brandId, setBrandId] = useState("");
  const [title, setTitle] = useState("");
  const [sourceText, setSourceText] = useState("");

  const brands = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await fetch("/api/brands");
      if (!res.ok) throw new Error("Failed to load brands");
      return (await res.json()) as Brand[];
    },
  });

  const opportunities = useQuery({
    queryKey: ["opportunities"],
    queryFn: async () => {
      const res = await fetch("/api/opportunities");
      if (!res.ok) throw new Error("Failed to load opportunities");
      return (await res.json()) as Opportunity[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brandId, title, sourceText }),
      });
      if (!res.ok) {
        const payload = await res.json();
        throw new Error(payload.error ?? "Could not create opportunity");
      }
      return (await res.json()) as Opportunity;
    },
    onSuccess: (opportunity) => {
      router.push(`/opportunities/${opportunity.id}`);
    },
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-2xl font-semibold">Opportunities</h1>
        <p className="mt-1 text-sm text-white/50">The structured deal record is the source of truth.</p>
        <div className="mt-6 space-y-3">
          {opportunities.data?.map((item) => (
            <Link key={item.id} href={`/opportunities/${item.id}`}>
              <Card className="flex items-center justify-between hover:border-gold-500/40">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-white/50">{item.brand.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm">
                    {formatMoney(item.budgetAmount, item.currency)}
                  </span>
                  <Badge>{item.status.replaceAll("_", " ")}</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
      <Card>
        <h2 className="mb-4 text-sm uppercase tracking-wide text-white/40">New opportunity</h2>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate();
          }}
        >
          <div>
            <Label>Brand</Label>
            <select
              className="w-full rounded-md border border-white/10 bg-ink-900 px-3 py-2 text-sm"
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              required
            >
              <option value="">Select brand</option>
              {brands.data?.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <Label>Raw inbound text</Label>
            <Textarea
              rows={8}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste the brand email or brief. Opportunity Scout will extract fields when AI is configured."
            />
          </div>
          {create.error ? (
            <p className="text-sm text-red-300">{(create.error as Error).message}</p>
          ) : null}
          <Button type="submit" disabled={create.isPending || !brandId}>
            Create opportunity
          </Button>
        </form>
      </Card>
    </div>
  );
}
