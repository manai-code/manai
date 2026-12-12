import { NextResponse } from "next/server";
import { prisma } from "@manai/db";
import { brandInputSchema } from "@manai/validation";
import { requireCreator } from "@/lib/auth";
import { jsonError } from "@/lib/http";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const creator = await requireCreator();
    const { id } = await params;
    const body = brandInputSchema.partial().parse(await request.json());
    const existing = await prisma.brand.findFirst({
      where: { id, creatorId: creator.id },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const brand = await prisma.brand.update({
      where: { id },
      data: {
        name: body.name,
        website: body.website === "" ? null : body.website,
        notes: body.notes,
      },
    });
    return NextResponse.json(brand);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const creator = await requireCreator();
    const { id } = await params;
    const existing = await prisma.brand.findFirst({
      where: { id, creatorId: creator.id },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await prisma.brand.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
