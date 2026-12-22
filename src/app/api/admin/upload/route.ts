import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { uploadQuestionImage } from "@/lib/r2/assets";

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File gambar tidak ditemukan pada form upload." },
      { status: 400 }
    );
  }

  try {
    const uploaded = await uploadQuestionImage(file);
    return NextResponse.json({ ok: true, ...uploaded });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal mengunggah gambar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
