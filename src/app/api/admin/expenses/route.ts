import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  createAdminExpense,
  listAdminExpenses,
  sanitizeExpenseCategory,
  sanitizeExpenseDate,
} from "@/lib/admin/expenses-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const expenses = await listAdminExpenses();
  return NextResponse.json({ expenses }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      date?: string;
      title?: string;
      category?: string;
      amount?: number | string;
      note?: string | null;
      isRecurring?: boolean;
    };

    const rawAmount =
      typeof body.amount === "string"
        ? Number(body.amount.replace(/[^\d]/g, ""))
        : Number(body.amount);

    const item = await createAdminExpense({
      date: sanitizeExpenseDate(body.date),
      title: String(body.title ?? ""),
      category: sanitizeExpenseCategory(body.category),
      amount: rawAmount,
      note: body.note ?? null,
      isRecurring: Boolean(body.isRecurring),
    });

    return NextResponse.json({ ok: true, expense: item }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal menyimpan pengeluaran modal.",
      },
      { status: 400 }
    );
  }
}
