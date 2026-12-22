import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { deleteQuestionFromPackage } from "@/lib/admin/package-store";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string; questionId: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const { id, questionId } = await context.params;
  const ok = await deleteQuestionFromPackage(id, questionId);
  if (!ok) {
    return NextResponse.json({ error: "Soal tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
