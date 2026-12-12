"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/field";

export function LoginForm({ allowDevAuth }: { allowDevAuth: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function loginDev() {
    setPending(true);
    setError(null);
    const res = await fetch("/api/auth/dev-login", { method: "POST" });
    const payload = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(payload.error ?? "Dev login failed");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  async function loginSupabase(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const payload = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(payload.error ?? "Login failed");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold-400">MANAI</p>
          <h1 className="mt-2 text-2xl font-semibold">Creator business OS</h1>
          <p className="mt-2 text-sm text-white/50">
            Sign in to manage brands, opportunities, and AI recommendations with human approval.
          </p>
        </div>
        {allowDevAuth ? (
          <Button onClick={loginDev} disabled={pending} className="w-full">
            Continue with local demo creator
          </Button>
        ) : (
          <form className="space-y-3" onSubmit={loginSupabase}>
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={pending} className="w-full">
              Sign in
            </Button>
          </form>
        )}
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </Card>
    </div>
  );
}
