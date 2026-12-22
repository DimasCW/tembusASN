import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  parseQuestionsFromCsv,
  parseQuestionsFromJson,
} from "@/lib/admin/import-parser";
import { addOrImportQuestions } from "@/lib/admin/package-store";
import type { FullQuestion } from "@/lib/types/database";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const { id: packageId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    format?: "csv" | "json" | "single";
    content?: string;
    question?: Omit<FullQuestion, "id" | "order_number">;
    mode?: "append" | "replace";
  };

  const mode = body.mode === "replace" ? "replace" : "append";

  if (body.format === "single" && body.question) {
    try {
      const result = await addOrImportQuestions({
        packageId,
        incoming: [body.question],
        mode: "append",
      });
      return NextResponse.json({ ok: true, ...result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menambah soal.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }
  }

  if (!body.content || !body.content.trim()) {
    return NextResponse.json(
      { error: "Konten CSV atau JSON tidak boleh kosong." },
      { status: 400 }
    );
  }

  const parsed =
    body.format === "csv"
      ? parseQuestionsFromCsv(body.content)
      : parseQuestionsFromJson(body.content);

  if (parsed.errors.length > 0 && parsed.questions.length === 0) {
    return NextResponse.json(
      { error: "Gagal memproses file import.", details: parsed.errors },
      { status: 400 }
    );
  }

  try {
    const result = await addOrImportQuestions({
      packageId,
      incoming: parsed.questions,
      mode,
    });
    return NextResponse.json({
      ok: true,
      ...result,
      warnings: parsed.errors,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal menyimpan soal import.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
