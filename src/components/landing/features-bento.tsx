"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Layers,
  Swords,
  Target,
} from "lucide-react";

export function FeaturesBento() {
  return (
    <section id="fitur" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            Apa saja yang ada di dalam dashboard?
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl dark:text-[#F4F3EE]">
            Dibuat biar kamu betah latihan tiap malam, nggak cuma semangat di hari pertama.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A8A69E]">
            Semua alat belajarnya langsung nyambung satu sama lain. Ringan dibuka dari HP saat
            senggang, nyaman juga dipakai fokus di laptop.
          </p>
        </div>

        {/* Clean 2-Column Editorial Feature Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Card 1 (7 cols): Bank Soal & CAT */}
          <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 md:col-span-7">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#18181B] dark:text-[#F4F3EE]">
                63 paket tryout CAT (30 gratis, 33 VIP terbaru)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                Mulai dari 30 paket reguler (3.300 soal) yang bebas kamu kerjakan gratis. Kalau mau
                latihan lebih dalam, ada 33 paket VIP baru yang sudah mengikuti kisi-kisi{" "}
                <span className="font-medium text-[#18181B] dark:text-[#F4F3EE]">
                  KepmenPANRB 674/2026
                </span>{" "}
                termasuk penalaran induktif, perbandingan 3 data (P-Q-R), matriks figural 3×3, dan
                TKP adaptasi AI.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-[#EAE7DF] bg-[#FAF9F5] p-3.5 dark:border-white/[0.08] dark:bg-[#141412]">
              <div>
                <div className="text-[11px] font-medium text-[#71717A] dark:text-[#9E9C94]">TWK</div>
                <div className="mt-0.5 font-mono text-base font-bold text-[#18181B] dark:text-white">
                  1.890 soal
                </div>
                <div className="mt-0.5 text-[11px] text-[#52525B] dark:text-[#8E8C84]">
                  Penalaran kasus &amp; UUD
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#71717A] dark:text-[#9E9C94]">TIU</div>
                <div className="mt-0.5 font-mono text-base font-bold text-[#18181B] dark:text-white">
                  2.205 soal
                </div>
                <div className="mt-0.5 text-[11px] text-[#52525B] dark:text-[#8E8C84]">
                  Termasuk 378 figural A–E
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#71717A] dark:text-[#9E9C94]">TKP</div>
                <div className="mt-0.5 font-mono text-base font-bold text-[#18181B] dark:text-white">
                  2.835 soal
                </div>
                <div className="mt-0.5 text-[11px] text-[#52525B] dark:text-[#8E8C84]">
                  Skala 1–5 &amp; bedah poin 4 vs 5
                </div>
              </div>
            </div>
          </div>

          {/* Card 2 (5 cols): Arena By-1 & Mode Cepat */}
          <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 md:col-span-5">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-300">
                <Swords className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#18181B] dark:text-[#F4F3EE]">
                Lagi malas tryout 100 menit? Coba sesi pendek.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                Nggak setiap hari kita sempat duduk hampir dua jam penuh. Kamu tetap bisa jaga
                ritme belajar lewat sesi 5–10 menit:
              </p>
            </div>

            <ul className="mt-5 space-y-2.5 text-xs text-[#3F3F46] dark:text-[#D4D3CC]">
              <li className="rounded-lg border border-[#EAE7DF] bg-[#FAF9F5] px-3 py-2.5 dark:border-white/[0.08] dark:bg-[#141412]">
                <strong className="text-[#18181B] dark:text-white">Arena By-1 Ranked</strong> — adu
                10 soal langsung lawan pejuang CPNS lain atau bikin room bareng teman.
              </li>
              <li className="rounded-lg border border-[#EAE7DF] bg-[#FAF9F5] px-3 py-2.5 dark:border-white/[0.08] dark:bg-[#141412]">
                <strong className="text-[#18181B] dark:text-white">Mode Survival</strong> — 3 nyawa,
                melatih fokus supaya tidak ceroboh baca soal.
              </li>
              <li className="rounded-lg border border-[#EAE7DF] bg-[#FAF9F5] px-3 py-2.5 dark:border-white/[0.08] dark:bg-[#141412]">
                <strong className="text-[#18181B] dark:text-white">Mode Drilling &amp; Gym TIU</strong>{" "}
                — kejar subtes yang paling sering bikin nilai jatuh.
              </li>
            </ul>
          </div>

          {/* Card 3 (5 cols): Bank Salah, Audio Flashcard & Roadmap */}
          <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 md:col-span-5">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#18181B] dark:text-[#F4F3EE]">
                Biar yang salah kemarin nggak keulang lagi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                Tiap soal yang keliru saat tryout otomatis masuk ke{" "}
                <strong className="text-[#18181B] dark:text-white">Bank Salah</strong> untuk diulang
                sampai kamu benar 2 kali berturut-turut. Ada juga{" "}
                <strong className="text-[#18181B] dark:text-white">48 Flashcard Audio</strong> yang
                bisa didengarkan pakai earphone sambil beres-beres, plus{" "}
                <strong className="text-[#18181B] dark:text-white">Roadmap 30 Hari</strong> biar
                nggak bingung besok harus belajar apa.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-medium text-[#52525B] dark:text-[#A8A69E]">
              <span className="rounded-md bg-[#F3F1EA] px-2.5 py-1 dark:bg-white/[0.06]">
                Bank Salah otomatis
              </span>
              <span className="rounded-md bg-[#F3F1EA] px-2.5 py-1 dark:bg-white/[0.06]">
                48 Flashcard + Audio
              </span>
              <span className="rounded-md bg-[#F3F1EA] px-2.5 py-1 dark:bg-white/[0.06]">
                Catatan H-3
              </span>
              <span className="rounded-md bg-[#F3F1EA] px-2.5 py-1 dark:bg-white/[0.06]">
                Kertas buram digital
              </span>
            </div>
          </div>

          {/* Card 4 (7 cols): Evaluasi Passing Grade & Prediktor */}
          <div className="glass-card flex flex-col justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:p-7 md:col-span-7">
            <div className="max-w-sm">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#18181B] dark:text-[#F4F3EE]">
                Tahu persis posisimu, bukan cuma tebak-tebakan
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                Selesai klik kumpulkan, langsung kelihatan status Passing Grade (TWK 65, TIU 80, TKP
                166), durasi per soal, dan perkiraan peluang masuk perankingan 3× formasi di
                instansi incaranmu.
              </p>
              <Link
                href="/prediktor"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
              >
                Coba hitung peluang SKB sekarang
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="w-full max-w-xs shrink-0 self-center rounded-xl border border-[#EAE7DF] bg-[#FAF9F5] p-4 dark:border-white/[0.08] dark:bg-[#141412]">
              <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-[#71717A] dark:text-[#9E9C94]">
                <span>Contoh Peringkat Paket #01</span>
                <span>Skor</span>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { rank: "#1", name: "Nadia Pratama", score: 468 },
                  { rank: "#2", name: "Rizky Mahendra", score: 459 },
                  { rank: "#3", name: "Aulia Rahma", score: 451 },
                  { rank: "#12", name: "Kamu (Simulasi)", score: 447, highlight: true },
                ].map((row) => (
                  <div
                    key={row.rank}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 ${
                      row.highlight
                        ? "border border-[#0F766E]/30 bg-[#F0FDFA] font-semibold text-[#0F766E] dark:border-[#2DD4BF]/35 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]"
                        : "bg-white text-[#3F3F46] dark:bg-[#1B1B19] dark:text-[#D4D3CC]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold">{row.rank}</span>
                      <span className="truncate">{row.name}</span>
                    </div>
                    <span className="font-mono font-bold">{row.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
