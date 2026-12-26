import { Navbar } from "@/components/landing/navbar";
import { PricingSection } from "@/components/landing/pricing-section";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    q: "Apa bedanya paket Rp 15.000/tahun dan Rp 35.000 selamanya?",
    a: "Fiturnya 100% sama: membuka penuh 63 paket (6.930 soal: 30 paket Reguler 2026 & 2027 + 33 paket Eksklusif VIP Ultra HOTS selaras KepmenPANRB 674/2026), Mode Drilling 18 topik, Bank Salah Otomatis (Spaced Repetition), Resep Belajar 1-Klik, Radar Waktu Per Soal, 48 Flashcard & Cheat Sheet 1 Halaman, serta Roadmap 30 Hari Tembus NIP. Bedanya hanya di masa berlaku: Rp 15.000 aktif 365 hari, sedangkan Rp 35.000 aktif selamanya tanpa perpanjangan.",
  },
  {
    q: "Apa saja yang didapat di akun Gratis (Rp 0)?",
    a: "Akun gratis langsung bisa mengerjakan 30 Paket Tryout Reguler (3.300 soal CPNS 2026 & 2027) secara gratis serta memakai seluruh fitur TembusASN: Resep Belajar 1-Klik, Radar Waktu, 48 Flashcard & Cheat Sheet, Catatan H-3, Roadmap 30 Hari, Ranking Nasional, dan Kartu Skor 9:16 — plus BONUS Kunci Jawaban, Pembahasan Penuh, Mode Drilling, dan Bank Salah di Paket HOTS #01 (2026 & 2027). Upgrade Premium membuka kunci & pembahasan seluruh 30 paket tersebut PLUS akses penuh 33 Paket Eksklusif VIP Ultra HOTS KepmenPANRB 674/2026 (total 63 paket / 6.930 soal).",
  },
  {
    q: "Kalau saya beli paket 1 Tahun dulu, bisakah nanti upgrade ke Selamanya?",
    a: "Bisa. Kapan pun kamu membeli paket Rp 35.000 Selamanya, akunmu langsung berubah permanen tanpa masa kedaluwarsa. Jika kamu memperpanjang paket 1 Tahun sebelum habis, masa aktif akan ditambah +365 hari dari tanggal berakhir sebelumnya.",
  },
  {
    q: "Bagaimana cara pembayarannya dan berapa lama aktifnya?",
    a: "Pembayaran dilakukan melalui Transfer Bank ke rekening BRI atau BNI a.n. DIMAS CHANDRA WINATA, lalu kirim bukti transfer ke WhatsApp Admin (0813-7175-8592). Setelah diverifikasi, Akses Penuh langsung aktif di akunmu.",
  },
];

export default async function PricingPage() {
  const session = await getAuthenticatedSession();

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <Navbar />
      <main>
        <PricingSection
          isLoggedIn={Boolean(session)}
          currentPlan={session?.planType ?? "free"}
        />

        <section className="border-t border-white/[0.06] py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#C8C8D4]">
                <HelpCircle className="h-3.5 w-3.5 text-[#00D2FF]" />
                Pertanyaan Umum
              </span>
              <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
                Hal yang sering ditanyakan
              </h2>
            </div>

            <div className="space-y-3.5">
              {faqs.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6"
                >
                  <h3 className="text-sm font-semibold text-white sm:text-base">{item.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <FinalCtaAndFooter />
    </div>
  );
}
