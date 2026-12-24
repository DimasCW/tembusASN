export interface RoadmapAction {
  label: string;
  href: string;
  kind: "tryout" | "drilling" | "flashcards" | "mistakes";
}

export interface RoadmapDay {
  day: number;
  phase: 1 | 2 | 3 | 4;
  phaseTitle: string;
  title: string;
  targetMinutes: number;
  objective: string;
  tasks: string[];
  action: RoadmapAction;
}

export const ROADMAP_PHASES = [
  {
    phase: 1 as const,
    label: "Fase 1 (Hari 1–7)",
    title: "Fondasi & Penyelamatan Passing Grade",
    accent: "text-[#00D2FF]",
    desc: "Peta awal kemampuan, kunci konsep dasar TWK-TIU-TKP, dan pastikan semua subtes aman di atas PG (65 / 80 / 166).",
  },
  {
    phase: 2 as const,
    label: "Fase 2 (Hari 8–16)",
    title: "Penguasaan Pola Jebakan Super HOTS",
    accent: "text-[#A78BFA]",
    desc: "Taklukkan topik penentu skor tertinggi: Figural visual, Silogisme 3 premis, Penalaran Analitis, Pilar UUD 1945, & TKP Poin 5 vs 4.",
  },
  {
    phase: 3 as const,
    label: "Fase 3 (Hari 17–24)",
    title: "Akselerasi Menuju Zona Aman 3× Formasi (420+)",
    accent: "text-emerald-400",
    desc: "Tutup 100% kesalahan berulang lewat Bank Salah Otomatis, perbaiki manajemen waktu <54 detik/soal, dan stabilkan skor di 420+.",
  },
  {
    phase: 4 as const,
    label: "Fase 4 (Hari 25–30)",
    title: "Simulasi Tempur 100 Menit & Pemantapan Hari H",
    accent: "text-amber-300",
    desc: "Uji ketahanan stamina CAT 100 menit pada paket Akbar & Grand Final, review Flashcard cepat, dan kunci mental tenang.",
  },
];

export const ROADMAP_30_DAYS: RoadmapDay[] = [
  // FASE 1: HARI 1-7
  {
    day: 1,
    phase: 1,
    phaseTitle: "Fondasi & Penyelamatan PG",
    title: "Tes Diagnostik Awal (Ukur Posisi Sebenarnya)",
    targetMinutes: 100,
    objective: "Ketahui skor awal TWK, TIU, TKP dan topik mana yang paling menggerus nilai.",
    tasks: [
      "Kerjakan Paket Super HOTS #01 (2027) penuh 100 menit tanpa distraksi",
      "Catat 2 topik terlemah dari Analisis Sub-Materi di halaman hasil",
      "Cek Radar Waktu untuk melihat soal yang paling menyedot waktu",
    ],
    action: { label: "Mulai Paket #01 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-01", kind: "tryout" },
  },
  {
    day: 2,
    phase: 1,
    phaseTitle: "Fondasi & Penyelamatan PG",
    title: "Bedah Pilar Negara & UUD 1945",
    targetMinutes: 45,
    objective: "Kuasai kewenangan DPR, MK, MA, KY, BPK, dan alur impeachment agar TWK aman ≥ 85.",
    tasks: [
      "Hafalkan 7 Flashcard TWK Pilar Negara (Jembatan 2/3-90-30 & GR-MA/AM-DPR)",
      "Drilling 15 soal khusus Pilar Negara & UUD 1945 (Mode Instan)",
    ],
    action: { label: "Drilling Pilar UUD 1945", href: "/dashboard/drilling?subtest=TWK&topic=pilar&count=15", kind: "drilling" },
  },
  {
    day: 3,
    phase: 1,
    phaseTitle: "Fondasi & Penyelamatan PG",
    title: "Kuasai Dasar Figural Visual A–E",
    targetMinutes: 45,
    objective: "Hilangkan rasa takut pada soal gambar dengan jurus kunci 1 variabel & Matriks XOR.",
    tasks: [
      "Pelajari 4 Flashcard Figural (Matriks XOR, Cermin CW/CCW, Origami)",
      "Drilling 15 soal khusus TIU Figural Visual (Opsi Gambar A–E)",
    ],
    action: { label: "Drilling Figural Visual", href: "/dashboard/drilling?subtest=TIU&topic=figural&count=15", kind: "drilling" },
  },
  {
    day: 4,
    phase: 1,
    phaseTitle: "Fondasi & Penyelamatan PG",
    title: "Pola Pikir TKP Poin 5 (Pelayanan & Jejaring)",
    targetMinutes: 40,
    objective: "Ubah kebiasaan dapat poin 4 menjadi konsisten poin 5 di Pelayanan Publik & Jejaring Kerja.",
    tasks: [
      "Baca Flashcard TKP Pelayanan Publik & Jejaring Kerja",
      "Drilling 20 soal Pelayanan Publik (Mode Instan) & bedah beda poin 5 vs 4",
    ],
    action: { label: "Drilling Pelayanan Publik", href: "/dashboard/drilling?subtest=TKP&topic=pelayanan&count=20", kind: "drilling" },
  },
  {
    day: 5,
    phase: 1,
    phaseTitle: "Fondasi & Penyelamatan PG",
    title: "Anti-Terkecoh Silogisme & Kontraposisi",
    targetMinutes: 45,
    objective: "Tuntaskan hukum Kontraposisi, De Morgan, 'Hanya Jika', dan kuantor Semua + Sebagian.",
    tasks: [
      "Review Flashcard Silogisme (3 kartu inti logika premis)",
      "Drilling 15 soal Silogisme HOTS (target akurasi ≥ 80%)",
    ],
    action: { label: "Drilling Silogisme HOTS", href: "/dashboard/drilling?subtest=TIU&topic=silogisme&count=15", kind: "drilling" },
  },
  {
    day: 6,
    phase: 1,
    phaseTitle: "Fondasi & Penyelamatan PG",
    title: "Pancasila, Integritas & Bela Negara",
    targetMinutes: 45,
    objective: "Bedakan tegas Sila ke-2 vs Sila ke-5 serta zona abu-abu gratifikasi ASN.",
    tasks: [
      "Drilling 15 soal Pancasila & Integritas ASN",
      "Review seluruh soal salah dari Hari 1–5 di Bank Salah",
    ],
    action: { label: "Drilling Integritas ASN", href: "/dashboard/drilling?subtest=TWK&topic=integritas&count=15", kind: "drilling" },
  },
  {
    day: 7,
    phase: 1,
    phaseTitle: "Fondasi & Penyelamatan PG",
    title: "Evaluasi Pekan 1 — Target Lulus Semua PG!",
    targetMinutes: 100,
    objective: "Uji kenaikan skor setelah 1 minggu fondasi; target wajib tembus PG TWK 65, TIU 80, TKP 166.",
    tasks: [
      "Kerjakan Paket Super HOTS #02 (2027) penuh 100 menit",
      "Bandingkan skor dengan Hari 1 di Riwayat Ujian",
    ],
    action: { label: "Kerjakan Paket #02 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-02", kind: "tryout" },
  },

  // FASE 2: HARI 8-16
  {
    day: 8,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "Deret Angka, Huruf & Larik Ganda",
    targetMinutes: 40,
    objective: "Deteksi pola deret dalam 3 detik (loncat, bertingkat, atau perkalian).",
    tasks: [
      "Hafalkan jangkar alfabet EJOTY (5-10-15-20-25)",
      "Drilling 20 soal Deret (Mode Sprint 55 detik/soal)",
    ],
    action: { label: "Drilling Deret Angka", href: "/dashboard/drilling?subtest=TIU&topic=deret&count=20", kind: "drilling" },
  },
  {
    day: 9,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "Numerik Kecepatan, Pekerja & Pecahan Istimewa",
    targetMinutes: 50,
    objective: "Kuasai rumus 'Papasan Tambah, Susul Kurang' dan metode 'O × H' tanpa salah hitung.",
    tasks: [
      "Hafalkan Flashcard Pecahan Istimewa (1/8 s.d. 7/8) & Kecepatan",
      "Drilling 15 soal Numerik & Perbandingan",
    ],
    action: { label: "Drilling Numerik TIU", href: "/dashboard/drilling?subtest=TIU&topic=numerik&count=15", kind: "drilling" },
  },
  {
    day: 10,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "Bahasa Negara & EYD V (Anti-Hilang Subjek)",
    targetMinutes: 40,
    objective: "Amankan 6 soal penuh Bahasa Indonesia per paket lewat checklist 5 detik EYD V.",
    tasks: [
      "Review Flashcard Kalimat Efektif, Kapitalisasi & Kata Baku KBBI",
      "Drilling 15 soal Bahasa Indonesia (EYD V)",
    ],
    action: { label: "Drilling Bahasa EYD V", href: "/dashboard/drilling?subtest=TWK&topic=bahasa&count=15", kind: "drilling" },
  },
  {
    day: 11,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "Penalaran Analitis Meja Bundar & Gedung",
    targetMinutes: 45,
    objective: "Selesaikan soal cerita analitis < 60 detik dengan metode Jangkar + Blok.",
    tasks: [
      "Siapkan kertas buram untuk menggambar slot lingkaran & lantai",
      "Drilling 15 soal Penalaran Analitis",
    ],
    action: { label: "Drilling Penalaran Analitis", href: "/dashboard/drilling?subtest=TIU&topic=analitis&count=15", kind: "drilling" },
  },
  {
    day: 12,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "TKP Sosial Budaya & Transformasi TIK",
    targetMinutes: 40,
    objective: "Raih rata-rata ≥ 4,5 poin per soal di aspek Sosial Budaya & TIK.",
    tasks: [
      "Review Flashcard Sosial Budaya & Keamanan Data TIK",
      "Drilling 20 soal Teknologi Informasi (TIK)",
    ],
    action: { label: "Drilling TKP TIK", href: "/dashboard/drilling?subtest=TKP&topic=tik&count=20", kind: "drilling" },
  },
  {
    day: 13,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "Simulasi Paket #03 & Bedah Radar Waktu",
    targetMinutes: 100,
    objective: "Latih disiplin langsung klik 'Ragu & Lewati' bila 1 soal sudah melewati 60 detik.",
    tasks: [
      "Kerjakan Paket Super HOTS #03 (2027) dalam Mode Terang CAT BKN",
      "Evaluasi 5 Soal Penyedot Waktu di halaman hasil",
    ],
    action: { label: "Kerjakan Paket #03 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-03", kind: "tryout" },
  },
  {
    day: 14,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "Hari Pembersihan Bank Salah (Putaran 1)",
    targetMinutes: 45,
    objective: "Tuntaskan minimal 15 soal dari Bank Salah hingga mencapai streak benar 2×.",
    tasks: [
      "Buka menu Bank Salahku & filter soal TWK + TIU dulu",
      "Kerjakan ulang tanpa melihat catatan sampai paham pola jebakannya",
    ],
    action: { label: "Buka Bank Salahku", href: "/dashboard/mistakes", kind: "mistakes" },
  },
  {
    day: 15,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "TKP Profesionalisme & Anti-Radikalisme",
    targetMinutes: 40,
    objective: "Kuasai rumus 2 Level Anti-Radikalisme & ketegasan integritas di bawah tekanan.",
    tasks: [
      "Review Flashcard Profesionalisme & Anti-Radikalisme",
      "Drilling 20 soal Anti-Radikalisme",
    ],
    action: { label: "Drilling Anti-Radikalisme", href: "/dashboard/drilling?subtest=TKP&topic=antiradikalisme&count=20", kind: "drilling" },
  },
  {
    day: 16,
    phase: 2,
    phaseTitle: "Pola Jebakan Super HOTS",
    title: "Evaluasi Tengah Musim — Paket #05 (2027)",
    targetMinutes: 100,
    objective: "Target skor menembus 380+ dengan ketiga subtes aman di atas PG.",
    tasks: [
      "Kerjakan Paket Super HOTS #05 (2027) penuh 100 menit",
      "Gunakan Resep Belajar 1-Klik di halaman hasil untuk topik terlemah",
    ],
    action: { label: "Kerjakan Paket #05 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-05", kind: "tryout" },
  },

  // FASE 3: HARI 17-24
  {
    day: 17,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Sprint TIU Figural & Analogi Verbal",
    targetMinutes: 40,
    objective: "Naikkan kecepatan akurasi TIU agar skor TIU tembus ≥ 125.",
    tasks: [
      "Drilling Sprint 15 soal Figural Visual",
      "Drilling Instan 15 soal Analogi Verbal",
    ],
    action: { label: "Sprint Figural TIU", href: "/dashboard/drilling?subtest=TIU&topic=figural&count=15", kind: "drilling" },
  },
  {
    day: 18,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Simulasi Paket #08 (Pancasila & Geometri)",
    targetMinutes: 100,
    objective: "Stabilkan waktu pengerjaan: target selesai 110 soal dalam 90 menit (sisa 10 menit cek ulang).",
    tasks: [
      "Kerjakan Paket Super HOTS #08 (2027)",
      "Review seluruh soal yang ditandai Ragu-Ragu",
    ],
    action: { label: "Kerjakan Paket #08 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-08", kind: "tryout" },
  },
  {
    day: 19,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Bedah Nasionalisme & Bela Negara Siber",
    targetMinutes: 40,
    objective: "Dongkrak skor TWK menembus ≥ 100 lewat studi kasus kebangsaan & siber.",
    tasks: [
      "Drilling 15 soal Nasionalisme & Sejarah Kebangsaan",
      "Drilling 15 soal Bela Negara & Ketahanan Siber",
    ],
    action: { label: "Drilling Bela Negara", href: "/dashboard/drilling?subtest=TWK&topic=bela&count=15", kind: "drilling" },
  },
  {
    day: 20,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Simulasi Uji Tengah Musim (Paket #10 Akbar)",
    targetMinutes: 100,
    objective: "Uji ketangguhan pada Tryout Akbar #10 — target skor ≥ 400!",
    tasks: [
      "Kerjakan Paket Tryout Akbar #10 (2027) tanpa jeda",
      "Cek posisi peringkatmu di Papan Peringkat Nasional",
    ],
    action: { label: "Kerjakan Akbar #10 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-10", kind: "tryout" },
  },
  {
    day: 21,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Pembersihan Bank Salah (Putaran 2)",
    targetMinutes: 45,
    objective: "Nolkan soal salah berulang di TIU & TKP poin ≤ 3.",
    tasks: [
      "Selesaikan minimal 20 soal di Bank Salahku",
      "Review ulang semua Flashcard yang masih ditandai 'Ulangi Lagi'",
    ],
    action: { label: "Bersihkan Bank Salah", href: "/dashboard/mistakes", kind: "mistakes" },
  },
  {
    day: 22,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Latihan Presisi TKP (Target ≥ 195 Poin)",
    targetMinutes: 45,
    objective: "Kejar konsistensi poin 5 di seluruh 6 aspek TKP sebagai lumbung skor terbesar.",
    tasks: [
      "Drilling 25 soal TKP Campuran (target akurasi ≥ 86%)",
      "Catat 3 pola jebakan poin 4 yang paling sering kamu pilih",
    ],
    action: { label: "Drilling 25 Soal TKP", href: "/dashboard/drilling?subtest=TKP&topic=ALL&count=25", kind: "drilling" },
  },
  {
    day: 23,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Simulasi Paket #14 (Integritas & Analogi HOTS)",
    targetMinutes: 100,
    objective: "Tembus Zona Aman 3× Formasi (≥ 420 poin total).",
    tasks: [
      "Kerjakan Paket Super HOTS #14 (2027)",
      "Analisis perbandingan TWK/TIU/TKP terhadap target 100/125/195",
    ],
    action: { label: "Kerjakan Paket #14 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-14", kind: "tryout" },
  },
  {
    day: 24,
    phase: 3,
    phaseTitle: "Zona Aman 3× Formasi (420+)",
    title: "Maraton Flashcard 48 Jurus Sakti",
    targetMinutes: 30,
    objective: "Pastikan seluruh 48 Jembatan Ingat TWK, TIU, TKP sudah di luar kepala.",
    tasks: [
      "Buka menu Flashcard & jalankan Mode Acak Semua Subtes",
      "Tandai 'Sudah Hafal' minimal 40 dari 48 kartu",
    ],
    action: { label: "Buka Flashcard Sakti", href: "/dashboard/flashcards", kind: "flashcards" },
  },

  // FASE 4: HARI 25-30
  {
    day: 25,
    phase: 4,
    phaseTitle: "Simulasi Tempur & Mental Hari H",
    title: "Simulasi Paket #17 (Checks & Balances)",
    targetMinutes: 100,
    objective: "Latih stamina ujian pada jam yang sama dengan sesi ujian resmi (pagi/siang).",
    tasks: [
      "Kerjakan Paket Super HOTS #17 (2027) dalam Mode Terang CAT BKN",
      "Pastikan 0 soal kosong terlewat di akhir waktu",
    ],
    action: { label: "Kerjakan Paket #17 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-17", kind: "tryout" },
  },
  {
    day: 26,
    phase: 4,
    phaseTitle: "Simulasi Tempur & Mental Hari H",
    title: "Drilling Kilat Campuran SKD (Mode Sprint)",
    targetMinutes: 35,
    objective: "Pertajam refleks baca cepat lintas TWK, TIU, dan TKP di bawah timer ketat.",
    tasks: [
      "Jalankan 2 sesi Drilling Campuran SKD (15 soal/sesi, Mode Sprint)",
      "Fokus menjaga ketenangan saat ketemu soal panjang",
    ],
    action: { label: "Sprint Campuran SKD", href: "/dashboard/drilling?subtest=ALL&topic=ALL&count=15", kind: "drilling" },
  },
  {
    day: 27,
    phase: 4,
    phaseTitle: "Simulasi Tempur & Mental Hari H",
    title: "Prediksi Emas BKN 2027 — Paket #19 Akbar",
    targetMinutes: 100,
    objective: "Uji coba tingkat kesulitan prediksi tertinggi BKN 2027.",
    tasks: [
      "Kerjakan Paket Prediksi Emas #19 (2027) penuh 100 menit",
      "Bagikan Kartu Skor pencapaianmu sebagai pemicu semangat!",
    ],
    action: { label: "Kerjakan Akbar #19 (2027)", href: "/tryout/tryout-skd-super-hots-2027-paket-19", kind: "tryout" },
  },
  {
    day: 28,
    phase: 4,
    phaseTitle: "Simulasi Tempur & Mental Hari H",
    title: "Tuntaskan 100% Sisa Bank Salah",
    targetMinutes: 45,
    objective: "Pastikan tidak ada lagi pola soal jebakan yang belum kamu kuasai.",
    tasks: [
      "Selesaikan seluruh antrean soal tersisa di Bank Salahku",
      "Catat 5 pengingat terpenting untuk dibaca H-1 ujian",
    ],
    action: { label: "Tuntaskan Bank Salah", href: "/dashboard/mistakes", kind: "mistakes" },
  },
  {
    day: 29,
    phase: 4,
    phaseTitle: "Simulasi Tempur & Mental Hari H",
    title: "Grand Final Champion 2027 — Paket #20",
    targetMinutes: 100,
    objective: "Taklukkan paket puncak tersulit agar ujian asli terasa jauh lebih ringan!",
    tasks: [
      "Kerjakan Paket Grand Final #20 (2027) dengan simulasi suasana ruang CAT asli",
      "Cek Radar Waktu & pastikan tidak ada soal melebihi 90 detik",
    ],
    action: { label: "Kerjakan Grand Final #20", href: "/tryout/tryout-skd-super-hots-2027-paket-20", kind: "tryout" },
  },
  {
    day: 30,
    phase: 4,
    phaseTitle: "Simulasi Tempur & Mental Hari H",
    title: "Review Ringan, Flashcard 15 Menit & Istirahat Total",
    targetMinutes: 20,
    objective: "Jaga otak tetap segar dan percaya diri menjelang hari H — dilarang begadang!",
    tasks: [
      "Review santai Cheat Sheet 1 Halaman di menu Flashcard (15 menit saja)",
      "Siapkan dokumen ujian (KTP, Kartu Ujian, pakaian hitam putih)",
      "Tidur cukup minimal 7–8 jam & percayakan pada 30 hari latihanmu!",
    ],
    action: { label: "Review Cheat Sheet", href: "/dashboard/flashcards", kind: "flashcards" },
  },
];
