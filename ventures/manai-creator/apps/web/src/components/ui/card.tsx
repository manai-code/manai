import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-xl border border-white/10 bg-ink-900/70 p-5", className)}
      {...props}
    />
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "gold" | "warn" | "good" | "bad" }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide",
        tone === "neutral" && "bg-white/10 text-white/80",
        tone === "gold" && "bg-gold-500/20 text-gold-400",
        tone === "warn" && "bg-amber-500/15 text-amber-300",
        tone === "good" && "bg-emerald-500/15 text-emerald-300",
        tone === "bad" && "bg-red-500/15 text-red-300",
      )}
    >
      {children}
    </span>
  );
}
