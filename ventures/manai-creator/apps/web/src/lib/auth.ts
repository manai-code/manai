import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { prisma, type Creator } from "@manai/db";
import { isDevAuth, loadEnv } from "@manai/config";

const DEV_COOKIE = "manai_dev_creator";
export const DEV_CREATOR_USER_ID = "dev-local-user";

class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

export async function getSessionCreator(): Promise<Creator | null> {
  const env = loadEnv();

  if (isDevAuth(env)) {
    const store = await cookies();
    const creatorId = store.get(DEV_COOKIE)?.value;
    if (!creatorId) return null;
    return prisma.creator.findFirst({ where: { id: creatorId } });
  }

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const store = await cookies();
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) return null;

  return prisma.creator.upsert({
    where: { userId: user.id },
    update: { email: user.email, name: user.user_metadata?.name ?? undefined },
    create: {
      userId: user.id,
      email: user.email,
      name: user.user_metadata?.name ?? user.email,
    },
  });
}

export async function requireCreator() {
  const creator = await getSessionCreator();
  if (!creator) {
    throw new UnauthorizedError();
  }
  return creator;
}

export { DEV_COOKIE };
