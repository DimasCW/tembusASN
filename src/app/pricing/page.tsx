import { Navbar } from "@/components/landing/navbar";
import { PricingSection } from "@/components/landing/pricing-section";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";
import { getAuthenticatedSession } from "@/lib/auth/session";

const faqs = [
  {
    q: "Apa bedanya paket Rp 15.000/tahun dan Rp 35.000 selamanya?",
    a: "Fiturnya 100% sama: terbuka semua 63 paket (30 paket reguler + 33 paket VIP sesuai KepmenPANRB 674/2026), pembahasan lengkap dengan diagram, Mode Drilling 18 topik, Bank Salah otomatis, Gym TIU tanpa batas, dan Peta Kisi-Kisi. Bedanya cuma di durasi: Rp 15.000 aktif 365 hari, sedangkan Rp 35.000 aktif terus tanpa perpanjangan.",
  },
  {
    q: "Kalau belum mau bayar, akun gratis dapat apa saja?",
    a: "Akun gratis tetap bisa kerjakan 30 paket tryout reguler (3.300 soal edisi 2026 & 2027), main Arena By-1, coba Mode Survival, Prediktor SKB, 48 Flashcard Audio, Catatan H-3, dan Roadmap 30 Hari — plus kunci dan pembahasan lengkap gratis di Paket #01 (2026 & 2027).",
  },
  {
    q: "Kalau beli paket 1 Tahun dulu, nanti bisa lanjut ke Selamanya?",
    a: "Bisa. Kapan pun kamu ambil paket Rp 35.000 Selamanya, status akunmu langsung jadi permanen tanpa masa kedaluwarsa.",
  },
  {
    q: "Cara bayarnya lewat apa dan berapa lama aktifnya?",
    a: "Transfer Bank ke rekening BRI atau BNI a.n. DIMAS CHANDRA WINATA, lalu kirim bukti transfer ke WhatsApp Admin (0813-7175-8592). Begitu dicek, akses penuh langsung aktif di akunmu.",
  },
];

export default async function PricingPage() {
  const session = await getAuthenticatedSession();

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#18181B] dark:bg-[#111110] dark:text-[#F4F3EE]">
      <Navbar />
      <main>
        <PricingSection
          isLoggedIn={Boolean(session)}
          currentPlan={session?.planType ?? "free"}
        />

        <section className="border-t border-[#E7E4DC] bg-[#F4F2EC]/60 py-16 sm:py-20 dark:border-white/[0.08] dark:bg-[#151513]">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                Pertanyaan seputar pembayaran
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#18181B] sm:text-3xl dark:text-[#F4F3EE]">
                Hal yang sering ditanyakan
              </h2>
            </div>

            <div className="space-y-3.5">
              {faqs.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#E4E0D5] bg-white p-5 sm:p-6 dark:border-white/[0.09] dark:bg-[#191917]"
                >
                  <h3 className="text-sm font-semibold text-[#18181B] sm:text-base dark:text-white">
                    {item.q}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#52525B] sm:text-sm dark:text-[#A8A69E]">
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
