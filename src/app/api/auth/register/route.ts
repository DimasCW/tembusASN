import { NextResponse, type NextRequest } from "next/server";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Endpoint pendaftaran email instan (server-side).
 * Menggunakan Supabase Admin createUser dengan email_confirm: true agar:
 * 1) Tidak terblokir batas SMTP bawaan Supabase (maks. 2 email/jam) saat ramai pendaftar.
 * 2) Peserta langsung bisa masuk ke dashboard tanpa tersangkut di folder Spam / gagal PKCE lintas browser.
 * 3) Tidak pernah menimpa akun yang sudah ada (Supabase menolak duplikat email).
 */
export async function POST(request: NextRequest) {
  if (!isSupabaseServerConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Mode lokal aktif — gunakan login simulasi lokal." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
    fullName?: string;
  };

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const fullName = (body.fullName ?? "").trim().slice(0, 80);

  if (!email || !EMAIL_REGEX.test(email) || email.length > 160) {
    return NextResponse.json(
      { error: "Format alamat email tidak valid. Periksa kembali penulisan emailmu." },
      { status: 400 }
    );
  }

  if (password.length < 6 || password.length > 128) {
    return NextResponse.json(
      { error: "Kata sandi minimal 6 karakter." },
      { status: 400 }
    );
  }

  const displayName = fullName || email.split("@")[0] || "Peserta TembusASN";

  try {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: displayName,
      },
    });

    if (error) {
      const msg = (error.message ?? "").toLowerCase();
      if (
        msg.includes("already") ||
        msg.includes("registered") ||
        msg.includes("exists") ||
        msg.includes("duplicate")
      ) {
        return NextResponse.json(
          {
            code: "email_exists",
            error:
              "Email ini sudah terdaftar. Silakan masuk di menu Masuk atau klik 'Lanjutkan dengan Google'.",
          },
          { status: 409 }
        );
      }

      if (msg.includes("password")) {
        return NextResponse.json(
          { error: "Kata sandi minimal 6 karakter dan tidak boleh kosong." },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: "Gagal membuat akun saat ini. Coba beberapa saat lagi atau gunakan Login Google." },
        { status: 400 }
      );
    }

    if (data.user) {
      // Pastikan baris profiles tersedia segera sebelum redirect ke dashboard
      await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          email,
          full_name: displayName,
        },
        { onConflict: "id", ignoreDuplicates: true }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Terjadi gangguan koneksi ke server autentikasi. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
