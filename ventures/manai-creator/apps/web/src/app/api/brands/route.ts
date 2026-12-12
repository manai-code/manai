import { NextResponse } from "next/server";
import { prisma } from "@manai/db";
import { brandInputSchema } from "@manai/validation";
import { requireCreator } from "@/lib/auth";
import { jsonError } from "@/lib/http";

export async function GET() {
  try {
    const creator = await requireCreator();
    const brands = await prisma.brand.findMany({
      where: { creatorId: creator.id },
      orderBy: { name: "asc" },
      include: { _count: { select: { opportunities: true } } },
    });
    return NextResponse.json(brands);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const creator = await requireCreator();
    const body = brandInputSchema.parse(await request.json());
    const brand = await prisma.brand.create({
      data: {
        creatorId: creator.id,
        name: body.name,
        website: body.website || null,
        notes: body.notes,
      },
    });
    return NextResponse.json(brand, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
