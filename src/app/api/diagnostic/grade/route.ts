import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { gradeDiagnosticSubmission } from "@/lib/learning/diagnostic-bank";
import type { OptionKey } from "@/lib/types/database";

export async function POST(request: Request) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  let body: { answers?: Record<string, OptionKey | null> };
  try {
    body = (await request.json()) as { answers?: Record<string, OptionKey | null> };
  } catch {
    return NextResponse.json({ error: "Format jawaban tidak valid." }, { status: 400 });
  }

  const isUnlockedFull = session.isPremium || session.role === "admin";
  const result = gradeDiagnosticSubmission(body.answers ?? {}, isUnlockedFull);

  return NextResponse.json(result);
}
