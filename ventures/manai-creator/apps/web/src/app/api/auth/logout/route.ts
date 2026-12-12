import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { loadEnv } from "@manai/config";
import { DEV_COOKIE } from "@/lib/auth";

export async function POST() {
  const store = await cookies();
  store.delete(DEV_COOKIE);

  const env = loadEnv();
  if (env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = createServerClient(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() {
            return store.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              store.set(name, value, options);
            });
          },
        },
      },
    );
    await supabase.auth.signOut();
  }

  return NextResponse.json({ ok: true });
}
