import { Navbar } from "@/components/landing/navbar";
import { PricingSection } from "@/components/landing/pricing-section";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";
import { getAuthenticatedSession } from "@/lib/auth/session";

const faqs = [
  {
    q: "Apa bedanya paket Rp 35.000/tahun dan Rp 69.000 selamanya?",
    a: "Fiturnya 100% sama: terbuka semua 63 paket (3 paket gratis + 60 paket Premium sesuai KepmenPANRB 674/2026), pembahasan lengkap dengan diagram, Mode Drilling 18 topik, Bank Salah otomatis, Gym TIU tanpa batas, dan Peta Kisi-Kisi. Bedanya cuma di durasi: Rp 35.000 aktif 365 hari, sedangkan Rp 69.000 aktif terus selamanya khusus seluruh paket & update SKD CPNS tanpa perpanjangan.",
  },
  {
    q: "Kalau belum mau bayar, akun gratis dapat apa saja?",
    a: "Akun gratis tetap bisa kerjakan 3 paket tryout pembuka (330 soal edisi 2026 & 2027), main Arena By-1, coba Mode Survival, Prediktor SKB, 48 Flashcard Audio, Catatan H-3, dan Roadmap 30 Hari — plus kunci dan pembahasan lengkap gratis di Paket #01 (2026 & 2027).",
  },
  {
    q: "Kalau beli paket 1 Tahun dulu, nanti bisa lanjut ke Selamanya?",
    a: "Bisa. Kapan pun kamu ambil paket Rp 69.000 Selamanya, status akunmu langsung jadi permanen untuk seluruh paket SKD CPNS tanpa masa kedaluwarsa.",
  },
  {
    q: "Cara bayarnya lewat apa dan berapa lama aktifnya?",
    a: "Transfer Bank ke rekening BRI atau BNI a.n. DIMAS CHANDRA WINATA, lalu kirim bukti transfer ke WhatsApp Admin (0813-7175-8592). Begitu dicek, akses penuh langsung aktif di akunmu.",
  },
];

export default async function PricingPage() {
  const session = await getAuthenticatedSession();

  return (
    <div className="min-h-screen bg-white text-[#0F172A] dark:bg-[#0C0F14] dark:text-[#F8FAFC]">
      <Navbar />
      <main>
        <PricingSection
          isLoggedIn={Boolean(session)}
          currentPlan={session?.planType ?? "free"}
        />

        <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20 dark:border-white/[0.08] dark:bg-[#10141D]">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#60A5FA]">
                PERTANYAAN PEMBAYARAN
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
                Hal yang sering ditanyakan
              </h2>
            </div>

            <div className="space-y-3.5">
              {faqs.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-white/[0.09] dark:bg-[#131822]"
                >
                  <h3 className="text-sm font-semibold text-slate-950 sm:text-base dark:text-white">
                    {item.q}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                    {item.a}
                  </p>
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
