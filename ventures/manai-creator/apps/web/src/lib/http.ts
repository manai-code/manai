import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function jsonError(error: unknown, fallbackStatus = 400) {
  if (error instanceof Response) {
    return error;
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed", details: error.flatten() },
      { status: 422 },
    );
  }
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Unauthorized" ? 401 : fallbackStatus;
  return NextResponse.json({ error: message }, { status });
}
