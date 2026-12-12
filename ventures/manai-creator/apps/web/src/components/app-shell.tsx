"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/brands", label: "Brands" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/approvals", label: "Approvals" },
];

export function AppShell({
  creatorName,
  children,
}: {
  creatorName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-white/10 bg-ink-900 px-5 py-6 lg:border-b-0 lg:border-r">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-gold-400">MANAI</p>
          <p className="mt-2 text-sm text-white/60">{creatorName}</p>
        </div>
        <nav className="flex gap-2 lg:flex-col">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm",
                pathname === link.href || pathname.startsWith(`${link.href}/`)
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="px-6 py-8">{children}</main>
    </div>
  );
}
