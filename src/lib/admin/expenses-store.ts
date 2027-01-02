import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  EXPENSE_CATEGORIES,
  type AdminExpenseItem,
  type ExpenseCategory,
} from "@/lib/admin/expenses-types";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export { EXPENSE_CATEGORIES, type AdminExpenseItem, type ExpenseCategory };

const VALID_CATEGORIES = new Set<ExpenseCategory>(
  EXPENSE_CATEGORIES.map((c) => c.id)
);

const PRIVATE_BUCKET = "admin-private";
const STORAGE_OBJECT_PATH = "financial/admin-expenses.json";
const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_EXPENSES_FILE = path.join(LOCAL_DATA_DIR, "admin-expenses.json");

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

export function sanitizeExpenseCategory(raw: unknown): ExpenseCategory {
  if (typeof raw === "string" && VALID_CATEGORIES.has(raw as ExpenseCategory)) {
    return raw as ExpenseCategory;
  }
  return "other";
}

export function sanitizeExpenseDate(raw: unknown): string {
  if (typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return raw.trim();
  }
  const nowWib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const y = nowWib.getUTCFullYear();
  const m = String(nowWib.getUTCMonth() + 1).padStart(2, "0");
  const d = String(nowWib.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function sortExpenses(items: AdminExpenseItem[]): AdminExpenseItem[] {
  return [...items].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    if (byDate !== 0) return byDate;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

async function ensurePrivateBucket(): Promise<void> {
  const supabase = createServiceRoleClient();
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = (buckets ?? []).some((b) => b.name === PRIVATE_BUCKET);
  if (!exists) {
    await supabase.storage.createBucket(PRIVATE_BUCKET, {
      public: false,
      fileSizeLimit: 2 * 1024 * 1024,
      allowedMimeTypes: ["application/json"],
    });
  }
}

async function readStorageExpenses(): Promise<AdminExpenseItem[]> {
  try {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase.storage
      .from(PRIVATE_BUCKET)
      .download(STORAGE_OBJECT_PATH);
    if (error || !data) return [];
    const text = await data.text();
    const parsed = JSON.parse(text) as AdminExpenseItem[];
    return Array.isArray(parsed) ? sortExpenses(parsed) : [];
  } catch {
    return [];
  }
}

async function writeStorageExpenses(items: AdminExpenseItem[]): Promise<void> {
  await ensurePrivateBucket();
  const supabase = createServiceRoleClient();
  const payload = Buffer.from(JSON.stringify(sortExpenses(items), null, 2), "utf8");
  const { error } = await supabase.storage
    .from(PRIVATE_BUCKET)
    .upload(STORAGE_OBJECT_PATH, payload, {
      contentType: "application/json",
      upsert: true,
      cacheControl: "0",
    });
  if (error) {
    throw new Error(`Gagal menyimpan catatan modal ke cloud: ${error.message}`);
  }
}

async function readLocalExpenses(): Promise<AdminExpenseItem[]> {
  try {
    const raw = await readFile(LOCAL_EXPENSES_FILE, "utf8");
    const parsed = JSON.parse(raw) as AdminExpenseItem[];
    return Array.isArray(parsed) ? sortExpenses(parsed) : [];
  } catch {
    return [];
  }
}

async function writeLocalExpenses(items: AdminExpenseItem[]): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_EXPENSES_FILE, JSON.stringify(sortExpenses(items), null, 2), "utf8");
}

function mapTableRow(row: Record<string, unknown>): AdminExpenseItem {
  return {
    id: String(row.id),
    date: String(row.expense_date ?? sanitizeExpenseDate(null)).slice(0, 10),
    title: String(row.title ?? ""),
    category: sanitizeExpenseCategory(row.category),
    amount: Math.max(0, Math.round(Number(row.amount ?? 0))),
    note: typeof row.note === "string" && row.note.trim() ? row.note.trim() : null,
    isRecurring: Boolean(row.is_recurring),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? row.created_at ?? new Date().toISOString()),
  };
}

export async function listAdminExpenses(): Promise<AdminExpenseItem[]> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("admin_expenses")
      .select("*")
      .order("expense_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1000);

    if (!error && data) {
      return data.map((r) => mapTableRow(r as Record<string, unknown>));
    }

    if (isMissingTableError(error)) {
      return readStorageExpenses();
    }
  }

  return readLocalExpenses();
}

export async function createAdminExpense(input: {
  date: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  note?: string | null;
  isRecurring?: boolean;
}): Promise<AdminExpenseItem> {
  const nowIso = new Date().toISOString();
  const cleanTitle = input.title.trim().slice(0, 140);
  const cleanAmount = Math.round(Number(input.amount));
  const cleanDate = sanitizeExpenseDate(input.date);
  const cleanCategory = sanitizeExpenseCategory(input.category);
  const cleanNote = input.note?.trim() ? input.note.trim().slice(0, 400) : null;
  const cleanRecurring = Boolean(input.isRecurring);

  if (!cleanTitle) {
    throw new Error("Nama pengeluaran / modal wajib diisi.");
  }
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    throw new Error("Nominal modal harus lebih dari Rp 0.");
  }

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("admin_expenses")
      .insert({
        expense_date: cleanDate,
        title: cleanTitle,
        category: cleanCategory,
        amount: cleanAmount,
        note: cleanNote,
        is_recurring: cleanRecurring,
      })
      .select("*")
      .single();

    if (!error && data) {
      return mapTableRow(data as Record<string, unknown>);
    }

    if (isMissingTableError(error)) {
      const existing = await readStorageExpenses();
      const item: AdminExpenseItem = {
        id: crypto.randomUUID(),
        date: cleanDate,
        title: cleanTitle,
        category: cleanCategory,
        amount: cleanAmount,
        note: cleanNote,
        isRecurring: cleanRecurring,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await writeStorageExpenses([item, ...existing]);
      return item;
    }

    throw new Error(error?.message ?? "Gagal menyimpan data modal.");
  }

  const existing = await readLocalExpenses();
  const item: AdminExpenseItem = {
    id: crypto.randomUUID(),
    date: cleanDate,
    title: cleanTitle,
    category: cleanCategory,
    amount: cleanAmount,
    note: cleanNote,
    isRecurring: cleanRecurring,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  await writeLocalExpenses([item, ...existing]);
  return item;
}

export async function updateAdminExpense(
  id: string,
  input: {
    date?: string;
    title?: string;
    category?: ExpenseCategory;
    amount?: number;
    note?: string | null;
    isRecurring?: boolean;
  }
): Promise<AdminExpenseItem | null> {
  const nowIso = new Date().toISOString();

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const patch: Record<string, unknown> = { updated_at: nowIso };
    if (input.date !== undefined) patch.expense_date = sanitizeExpenseDate(input.date);
    if (input.title !== undefined) {
      const clean = input.title.trim().slice(0, 140);
      if (!clean) throw new Error("Nama pengeluaran wajib diisi.");
      patch.title = clean;
    }
    if (input.category !== undefined) {
      patch.category = sanitizeExpenseCategory(input.category);
    }
    if (input.amount !== undefined) {
      const amt = Math.round(Number(input.amount));
      if (!Number.isFinite(amt) || amt <= 0) {
        throw new Error("Nominal modal harus lebih dari Rp 0.");
      }
      patch.amount = amt;
    }
    if (input.note !== undefined) {
      patch.note = input.note?.trim() ? input.note.trim().slice(0, 400) : null;
    }
    if (input.isRecurring !== undefined) {
      patch.is_recurring = Boolean(input.isRecurring);
    }

    const { data, error } = await supabase
      .from("admin_expenses")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (!error) {
      return data ? mapTableRow(data as Record<string, unknown>) : null;
    }

    if (isMissingTableError(error)) {
      const existing = await readStorageExpenses();
      const idx = existing.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      const prev = existing[idx];
      const next: AdminExpenseItem = {
        ...prev,
        date: input.date !== undefined ? sanitizeExpenseDate(input.date) : prev.date,
        title: input.title !== undefined ? input.title.trim().slice(0, 140) : prev.title,
        category:
          input.category !== undefined
            ? sanitizeExpenseCategory(input.category)
            : prev.category,
        amount:
          input.amount !== undefined
            ? Math.max(1, Math.round(Number(input.amount)))
            : prev.amount,
        note:
          input.note !== undefined
            ? input.note?.trim()
              ? input.note.trim().slice(0, 400)
              : null
            : prev.note,
        isRecurring:
          input.isRecurring !== undefined ? Boolean(input.isRecurring) : prev.isRecurring,
        updatedAt: nowIso,
      };
      existing[idx] = next;
      await writeStorageExpenses(existing);
      return next;
    }

    throw new Error(error?.message ?? "Gagal memperbarui data modal.");
  }

  const existing = await readLocalExpenses();
  const idx = existing.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  const prev = existing[idx];
  const next: AdminExpenseItem = {
    ...prev,
    date: input.date !== undefined ? sanitizeExpenseDate(input.date) : prev.date,
    title: input.title !== undefined ? input.title.trim().slice(0, 140) : prev.title,
    category:
      input.category !== undefined
        ? sanitizeExpenseCategory(input.category)
        : prev.category,
    amount:
      input.amount !== undefined
        ? Math.max(1, Math.round(Number(input.amount)))
        : prev.amount,
    note:
      input.note !== undefined
        ? input.note?.trim()
          ? input.note.trim().slice(0, 400)
          : null
        : prev.note,
    isRecurring:
      input.isRecurring !== undefined ? Boolean(input.isRecurring) : prev.isRecurring,
    updatedAt: nowIso,
  };
  existing[idx] = next;
  await writeLocalExpenses(existing);
  return next;
}

export async function deleteAdminExpense(id: string): Promise<boolean> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("admin_expenses")
      .delete()
      .eq("id", id)
      .select("id");

    if (!error) {
      return Boolean(data && data.length > 0);
    }

    if (isMissingTableError(error)) {
      const existing = await readStorageExpenses();
      const filtered = existing.filter((e) => e.id !== id);
      if (filtered.length === existing.length) return false;
      await writeStorageExpenses(filtered);
      return true;
    }

    throw new Error(error?.message ?? "Gagal menghapus catatan modal.");
  }

  const existing = await readLocalExpenses();
  const filtered = existing.filter((e) => e.id !== id);
  if (filtered.length === existing.length) return false;
  await writeLocalExpenses(filtered);
  return true;
}
