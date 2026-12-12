import { redirect } from "next/navigation";
import { getSessionCreator } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const creator = await getSessionCreator();
  if (!creator) redirect("/");

  return <AppShell creatorName={creator.name ?? creator.email}>{children}</AppShell>;
}
