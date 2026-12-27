"use client";

const testimonials = [
  {
    name: "Fajar Ramadhan",
    role: "Pejuang Kemenkeu · Latihan rutin malam hari",
    initials: "FR",
    quote:
      "Soal TIU sama figuralnya lumayan bikin mikir keras, tapi yang paling ngebantu itu pembahasannya. Dijelasin pelan pakai ilustrasi, jadi nggak cuma hafal kunci tapi ngerti polanya.",
  },
  {
    name: "Siti Nurhaliza",
    role: "Fresh graduate · Target Kemenimipas",
    initials: "SN",
    quote:
      "Dulu nilai TKP saya mentok terus karena semua pilihan rasanya baik semua. Pas lihat bedah poin 4 vs 5 di sini baru ngeh bedanya ada di prosedur dan transparansi.",
  },
  {
    name: "Dimas Pratama",
    role: "Karyawan swasta · Belajar via HP sepulang kerja",
    initials: "DP",
    quote:
      "Suka banget karena bisa gonta-ganti mode terang atau gelap dan nggak berat dibuka di HP. Pas lagi capek nggak sempat tryout 100 menit, tinggal main Arena By-1 atau drilling 10 soal.",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimoni" className="border-t border-[#E7E4DC] py-20 sm:py-24 dark:border-white/[0.08]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            Cerita dari pengguna
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl dark:text-[#F4F3EE]">
            Bukan janji pasti lulus, tapi teman latihan yang bikin progresmu kelihatan.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.name}
              className="glass-card flex flex-col justify-between rounded-2xl p-6"
            >
              <blockquote className="text-sm leading-relaxed text-[#3F3F46] dark:text-[#D4D3CC]">
                &ldquo;{item.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-6 flex items-center gap-3 border-t border-[#EAE7DF] pt-4 dark:border-white/[0.08]">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0FDFA] text-xs font-bold text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                  {item.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#18181B] dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-xs text-[#71717A] dark:text-[#9E9C94]">{item.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
