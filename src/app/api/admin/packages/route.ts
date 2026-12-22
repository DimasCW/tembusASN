import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  createManagedPackage,
  listAllManagedPackages,
  type CreatePackageInput,
} from "@/lib/admin/package-store";

async function requireAdmin() {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") return null;
  return session;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const packages = await listAllManagedPackages();
  return NextResponse.json({ packages });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as Partial<CreatePackageInput>;
  if (!body.title || body.title.trim().length < 3) {
    return NextResponse.json(
      { error: "Judul paket minimal 3 karakter." },
      { status: 400 }
    );
  }

  try {
    const created = await createManagedPackage({
      title: body.title,
      slug: body.slug,
      description: body.description ?? "",
      edition_year: Number(body.edition_year) || new Date().getFullYear(),
      category: body.category || "SKD Reguler",
      is_free: Boolean(body.is_free),
      duration_minutes: Math.max(5, Number(body.duration_minutes) || 100),
      pg_twk: Math.max(0, Number(body.pg_twk) || 65),
      pg_tiu: Math.max(0, Number(body.pg_tiu) || 80),
      pg_tkp: Math.max(0, Number(body.pg_tkp) || 166),
    });

    return NextResponse.json({ package: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat paket.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
