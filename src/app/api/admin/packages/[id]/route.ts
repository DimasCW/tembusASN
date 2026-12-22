import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  deleteManagedPackage,
  updateManagedPackage,
} from "@/lib/admin/package-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string") patch.title = body.title.trim();
  if (typeof body.description === "string") patch.description = body.description.trim();
  if (typeof body.category === "string") patch.category = body.category.trim();
  if (typeof body.edition_year === "number") patch.edition_year = body.edition_year;
  if (typeof body.is_free === "boolean") patch.is_free = body.is_free;
  if (typeof body.is_published === "boolean") patch.is_published = body.is_published;
  if (typeof body.duration_minutes === "number") patch.duration_minutes = body.duration_minutes;
  if (typeof body.pg_twk === "number") patch.pg_twk = body.pg_twk;
  if (typeof body.pg_tiu === "number") patch.pg_tiu = body.pg_tiu;
  if (typeof body.pg_tkp === "number") patch.pg_tkp = body.pg_tkp;

  const updated = await updateManagedPackage(id, patch);
  if (!updated) {
    return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ package: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const { id } = await context.params;
  const deleted = await deleteManagedPackage(id);
  if (!deleted) {
    return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
