"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/field";

type Brand = {
  id: string;
  name: string;
  website: string | null;
  notes: string | null;
  _count: { opportunities: number };
};

export default function BrandsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [notes, setNotes] = useState("");

  const brands = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await fetch("/api/brands");
      if (!res.ok) throw new Error("Failed to load brands");
      return (await res.json()) as Brand[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, website, notes }),
      });
      if (!res.ok) {
        const payload = await res.json();
        throw new Error(payload.error ?? "Could not create brand");
      }
    },
    onSuccess: () => {
      setName("");
      setWebsite("");
      setNotes("");
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="text-2xl font-semibold">Brands</h1>
        <p className="mt-1 text-sm text-white/50">Every deal sits on a brand relationship.</p>
        <div className="mt-6 space-y-3">
          {brands.data?.map((brand) => (
            <Card key={brand.id}>
              <p className="font-medium">{brand.name}</p>
              <p className="text-sm text-white/50">
                {brand.website || "No website"} · {brand._count.opportunities} opportunities
              </p>
              {brand.notes ? <p className="mt-2 text-sm text-white/70">{brand.notes}</p> : null}
            </Card>
          ))}
          {brands.data?.length === 0 ? (
            <Card className="text-sm text-white/50">Add your first brand to start tracking deals.</Card>
          ) : null}
        </div>
      </div>
      <Card>
        <h2 className="mb-4 text-sm uppercase tracking-wide text-white/40">New brand</h2>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate();
          }}
        >
          <div>
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label>Website</Label>
            <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} />
          </div>
          {create.error ? (
            <p className="text-sm text-red-300">{(create.error as Error).message}</p>
          ) : null}
          <Button type="submit" disabled={create.isPending}>
            Save brand
          </Button>
        </form>
      </Card>
    </div>
  );
}
