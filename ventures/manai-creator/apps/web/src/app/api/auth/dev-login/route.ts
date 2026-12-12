import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@manai/db";
import { isDevAuth, loadEnv } from "@manai/config";
import { DEV_COOKIE, DEV_CREATOR_USER_ID } from "@/lib/auth";

export async function POST() {
  const env = loadEnv();
  if (!isDevAuth(env)) {
    return NextResponse.json({ error: "DEV_AUTH is disabled" }, { status: 403 });
  }

  const creator = await prisma.creator.upsert({
    where: { userId: DEV_CREATOR_USER_ID },
    update: {},
    create: {
      userId: DEV_CREATOR_USER_ID,
      email: "creator@localhost",
      name: "Local Creator",
    },
  });

  const store = await cookies();
  store.set(DEV_COOKIE, creator.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  return NextResponse.json({ ok: true, creatorId: creator.id });
}
