import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  deleteAdminExpense,
  sanitizeExpenseCategory,
  sanitizeExpenseDate,
  updateAdminExpense,
} from "@/lib/admin/expenses-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      date?: string;
      title?: string;
      category?: string;
      amount?: number | string;
      note?: string | null;
      isRecurring?: boolean;
    };

    const rawAmount =
      body.amount !== undefined
        ? typeof body.amount === "string"
          ? Number(body.amount.replace(/[^\d]/g, ""))
          : Number(body.amount)
        : undefined;

    const updated = await updateAdminExpense(id, {
      ...(body.date !== undefined ? { date: sanitizeExpenseDate(body.date) } : {}),
      ...(body.title !== undefined ? { title: String(body.title) } : {}),
      ...(body.category !== undefined
        ? { category: sanitizeExpenseCategory(body.category) }
        : {}),
      ...(rawAmount !== undefined ? { amount: rawAmount } : {}),
      ...(body.note !== undefined ? { note: body.note } : {}),
      ...(body.isRecurring !== undefined
        ? { isRecurring: Boolean(body.isRecurring) }
        : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Data pengeluaran tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, expense: updated });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal memperbarui data modal.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const ok = await deleteAdminExpense(id);
    if (!ok) {
      return NextResponse.json(
        { error: "Data pengeluaran tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal menghapus data modal.",
      },
      { status: 400 }
    );
  }
}
