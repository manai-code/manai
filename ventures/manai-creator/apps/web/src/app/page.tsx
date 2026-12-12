import { isDevAuth, loadEnv } from "@manai/config";
import { getSessionCreator } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";

export default async function HomePage() {
  const creator = await getSessionCreator();
  if (creator) redirect("/dashboard");

  const env = loadEnv();
  return <LoginForm allowDevAuth={isDevAuth(env)} />;
}
