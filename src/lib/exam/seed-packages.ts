import type { FullQuestion, PublicQuestion } from "@/lib/types/database";

export interface SeedPackageDefinition {
  id: string;
  slug: string;
  title: string;
  description: string;
  edition_year: number;
  category: string;
  is_free: boolean;
  duration_minutes: number;
  total_questions: number;
  pg_twk: number;
  pg_tiu: number;
  pg_tkp: number;
  questions: FullQuestion[];
}

export function stripSensitiveQuestionFields(q: FullQuestion): PublicQuestion {
  return {
    id: q.id,
    order_number: q.order_number,
    subtest: q.subtest,
    topic: q.topic,
    question_text: q.question_text,
    image_url: q.image_url ?? null,
    options: q.options,
  };
}

/** SVG Data URL untuk contoh soal TIU Figural agar tajam di mode gelap & terang */
const FIGURAL_SERIES_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 150" width="640" height="150">
    <rect width="640" height="150" rx="14" fill="#14161D" stroke="#2D3342" stroke-width="2"/>
    <!-- Kotak 1: panah ke atas + 1 titik -->
    <rect x="24" y="25" width="110" height="100" rx="10" fill="#0B0D12" stroke="#384152"/>
    <text x="34" y="44" fill="#8C96AA" font-family="sans-serif" font-size="12" font-weight="bold">1</text>
    <polygon points="79,45 96,74 62,74" fill="#00D2FF"/>
    <circle cx="79" cy="100" r="6" fill="#A78BFA"/>
    <!-- Kotak 2: panah ke kanan + 2 titik -->
    <rect x="174" y="25" width="110" height="100" rx="10" fill="#0B0D12" stroke="#384152"/>
    <text x="184" y="44" fill="#8C96AA" font-family="sans-serif" font-size="12" font-weight="bold">2</text>
    <polygon points="250,70 220,53 220,87" fill="#00D2FF"/>
    <circle cx="215" cy="105" r="6" fill="#A78BFA"/>
    <circle cx="237" cy="105" r="6" fill="#A78BFA"/>
    <!-- Kotak 3: panah ke bawah + 3 titik -->
    <rect x="324" y="25" width="110" height="100" rx="10" fill="#0B0D12" stroke="#384152"/>
    <text x="334" y="44" fill="#8C96AA" font-family="sans-serif" font-size="12" font-weight="bold">3</text>
    <polygon points="379,95 396,66 362,66" fill="#00D2FF"/>
    <circle cx="357" cy="110" r="5" fill="#A78BFA"/>
    <circle cx="379" cy="110" r="5" fill="#A78BFA"/>
    <circle cx="401" cy="110" r="5" fill="#A78BFA"/>
    <!-- Kotak 4: tanda tanya -->
    <rect x="474" y="25" width="140" height="100" rx="10" fill="#101824" stroke="#00D2FF" stroke-dasharray="6 4" stroke-width="2"/>
    <text x="544" y="88" text-anchor="middle" fill="#00D2FF" font-family="sans-serif" font-size="36" font-weight="bold">?</text>
  </svg>`
)}`;

const paket2026FreeQuestions: FullQuestion[] = [
  // ===================== TWK (6 Soal) =====================
  {
    id: "q-2026-01-01",
    order_number: 1,
    subtest: "TWK",
    topic: "Pilar Negara • UUD 1945",
    question_text:
      "Pasca amandemen UUD 1945, Majelis Permusyawaratan Rakyat (MPR) tidak lagi berkedudukan sebagai lembaga tertinggi negara, melainkan sejajar dengan lembaga negara lainnya. Konsekuensi ketatanegaraan paling langsung dari perubahan tersebut adalah...",
    options: [
      { key: "A", text: "Presiden dipilih langsung oleh rakyat dan tidak bertanggung jawab kepada MPR." },
      { key: "B", text: "DPR dapat memberhentikan Presiden sewaktu-waktu melalui mosi tidak percaya." },
      { key: "C", text: "Mahkamah Agung berwenang mengamandemen UUD 1945 secara mandiri." },
      { key: "D", text: "MPR tetap menetapkan Garis-Garis Besar Haluan Negara yang mengikat Presiden." },
      { key: "E", text: "DPD memiliki kewenangan penuh mengesahkan rancangan APBN tanpa DPR." },
    ],
    answer_key: { A: 5, B: 0, C: 0, D: 0, E: 0 },
    explanation:
      "Sesuai Pasal 6A ayat (1) UUD 1945 hasil amandemen, Presiden dan Wakil Presiden dipilih dalam satu pasangan secara langsung oleh rakyat. Dalam sistem presidensial dengan checks and balances, Presiden tidak lagi mandataris MPR dan tidak dapat dijatuhkan hanya karena mosi tidak percaya.",
  },
  {
    id: "q-2026-01-02",
    order_number: 2,
    subtest: "TWK",
    topic: "Nasionalisme",
    question_text:
      "Semangat Sumpah Pemuda 28 Oktober 1928 menjadi tonggak penting persatuan nasional sebelum kemerdekaan. Makna strategis ikrar 'menjunjung bahasa persatuan, bahasa Indonesia' bagi pembentukan negara modern adalah...",
    options: [
      { key: "A", text: "Menghapus penggunaan seluruh bahasa daerah di ruang keluarga." },
      { key: "B", text: "Mewajibkan penggunaan bahasa asing pada seluruh lembaga pendidikan." },
      { key: "C", text: "Menjadikan bahasa Indonesia sebagai jembatan integrasi antarsuku tanpa menghilangkan jati diri daerah." },
      { key: "D", text: "Mengganti sistem pemerintahan kolonial menjadi sistem federasi berbasis suku." },
      { key: "E", text: "Membatasi partisipasi organisasi kepemudaan daerah dalam pergerakan nasional." },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "Pemilihan bahasa Melayu menjadi bahasa Indonesia berfungsi sebagai alat pemersatu lintas suku dan pulau, sementara bahasa daerah tetap dilindungi sebagai kekayaan budaya nasional sesuai Pasal 32 ayat (2) UUD 1945.",
  },
  {
    id: "q-2026-01-03",
    order_number: 3,
    subtest: "TWK",
    topic: "Integritas ASN",
    question_text:
      "Seorang pejabat pengadaan barang di instansi daerah menerima bingkisan bernilai besar dari salah satu vendor yang sedang mengikuti proses tender terbuka. Tindakan yang paling mencerminkan nilai integritas dan pencegahan konflik kepentingan adalah...",
    options: [
      { key: "A", text: "Menerima bingkisan tersebut asalkan tidak memengaruhi keputusan pemenang tender." },
      { key: "B", text: "Menyimpan bingkisan di kantor agar bisa dinikmati bersama seluruh panitia." },
      { key: "C", text: "Menolak secara tegas dengan sopan dan melaporkan upaya pemberian tersebut kepada Unit Pengendalian Gratifikasi atau KPK." },
      { key: "D", text: "Meminta vendor menyerahkan bingkisan setelah proses tender selesai diumumkan." },
      { key: "E", text: "Mendiamkan pemberian tersebut agar tidak menimbulkan ketegangan antarrekan kerja." },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "Pemberian dari peserta tender berhubungan langsung dengan jabatan dan berpotensi menimbulkan konflik kepentingan (gratifikasi ilegal). ASN berintegritas wajib menolak serta melaporkan sesuai ketentuan UU Pemberantasan Tipikor.",
  },
  {
    id: "q-2026-01-04",
    order_number: 4,
    subtest: "TWK",
    topic: "Bela Negara",
    question_text:
      "Dalam konteks ancaman non-militer di era digital, wujud konkret pengamalan nilai bela negara yang paling relevan dilakukan oleh seorang Aparatur Sipil Negara (ASN) di lingkungan kerjanya adalah...",
    options: [
      { key: "A", text: "Menyebarkan informasi kebijakan internal yang belum resmi demi transparansi cepat." },
      { key: "B", text: "Menjaga kerahasiaan data negara, melawan hoaks, dan menghadirkan layanan publik berbasis digital yang akuntabel." },
      { key: "C", text: "Menolak seluruh perangkat lunak modern demi mencegah risiko kebocoran data." },
      { key: "D", text: "Menyerahkan seluruh tanggung jawab keamanan informasi hanya kepada aparat TNI/Polri." },
      { key: "E", text: "Menggunakan akun pribadi media sosial untuk berdebat kasar mempertahankan opini instansi." },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "Bela negara non-fisik sesuai Pasal 27 ayat (3) UUD 1945 dapat diwujudkan melalui pengabdian sesuai profesi. Bagi ASN di era digital, menjaga keamanan data publik, menangkal disinformasi, dan meningkatkan mutu layanan adalah kontribusi langsung ketahanan nasional.",
  },
  {
    id: "q-2026-01-05",
    order_number: 5,
    subtest: "TWK",
    topic: "Bahasa Negara • Kalimat Efektif",
    question_text:
      "Manakah di antara kalimat berikut yang paling sesuai dengan kaidah kalimat efektif dan Ejaan Bahasa Indonesia yang Disempurnakan (EYD V)?",
    options: [
      { key: "A", text: "Bagi semua para peserta seleksi diharap membawa kartu ujian asli." },
      { key: "B", text: "Surat keputusan itu sudah ditandatangani oleh kepala dinas kemarin sore." },
      { key: "C", text: "Walaupun hujan turun sangat deras sekali, tetapi upacara tetap berlangsung." },
      { key: "D", text: "Di dalam rapat koordinasi tersebut membahas mengenai anggaran tahunan." },
      { key: "E", text: "Agar supaya pelayanan cepat, loket pendaftaran dibuka lebih awal." },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "Opsi B memiliki struktur SPOK yang jelas dan bebas pleonasme. Opsi A boros kata ('semua para'), C menggunakan konjungsi ganda ('walaupun... tetapi'), D kehilangan subjek karena kata depan 'Di dalam', dan E boros kata ('Agar supaya').",
  },
  {
    id: "q-2026-01-06",
    order_number: 6,
    subtest: "TWK",
    topic: "Pancasila • Pengamalan Sila",
    question_text:
      "Kebijakan pemerintah pusat membangun infrastruktur jalan, listrik, dan akses internet berkecepatan tinggi di wilayah 3T (Terdepan, Terluar, Tertinggal) agar setara dengan wilayah perkotaan merupakan perwujudan utama dari Pancasila sila ke...",
    options: [
      { key: "A", text: "Sila Pertama — Ketuhanan Yang Maha Esa" },
      { key: "B", text: "Sila Kedua — Kemanusiaan yang Adil dan Beradab" },
      { key: "C", text: "Sila Ketiga — Persatuan Indonesia" },
      { key: "D", text: "Sila Keempat — Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan" },
      { key: "E", text: "Sila Kelima — Keadilan Sosial bagi Seluruh Rakyat Indonesia" },
    ],
    answer_key: { A: 0, B: 0, C: 0, D: 0, E: 5 },
    explanation:
      "Pemerataan pembangunan infrastruktur dan kesejahteraan ekonomi untuk seluruh lapisan masyarakat tanpa ketimpangan wilayah merupakan inti dari Sila Kelima (Keadilan Sosial bagi Seluruh Rakyat Indonesia).",
  },

  // ===================== TIU (6 Soal) =====================
  {
    id: "q-2026-01-07",
    order_number: 7,
    subtest: "TIU",
    topic: "Verbal • Silogisme",
    question_text:
      "Semua peserta yang lulus Passing Grade SKD berhak mengikuti tahap SKB. Sebagian pendaftar formasi Analis Kebijakan tidak lulus Passing Grade TIU. Kesimpulan yang paling tepat berdasarkan kedua premis tersebut adalah...",
    options: [
      { key: "A", text: "Semua pendaftar Analis Kebijakan tidak mengikuti tahap SKB." },
      { key: "B", text: "Sebagian pendaftar formasi Analis Kebijakan tidak berhak mengikuti tahap SKB." },
      { key: "C", text: "Semua peserta SKB berasal dari formasi Analis Kebijakan." },
      { key: "D", text: "Sebagian pendaftar yang lulus TIU pasti tidak lulus TKP." },
      { key: "E", text: "Tidak ada pendaftar Analis Kebijakan yang lulus SKD." },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "Syarat lulus Passing Grade SKD adalah lulus TWK, TIU, dan TKP sekaligus. Karena sebagian pendaftar Analis Kebijakan tidak lulus PG TIU, maka kelompok 'sebagian' tersebut otomatis tidak lulus PG SKD sehingga tidak berhak mengikuti tahap SKB.",
  },
  {
    id: "q-2026-01-08",
    order_number: 8,
    subtest: "TIU",
    topic: "Verbal • Analogi Kata",
    question_text:
      "ARSITEK : DENAH = ... : ...",
    options: [
      { key: "A", text: "DOKTER : STETOSKOP" },
      { key: "B", text: "KOMPONIS : PARTITUR" },
      { key: "C", text: "NELAYAN : LAUT" },
      { key: "D", text: "HAKIM : PALU" },
      { key: "E", text: "GURU : SEKOLAH" },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "Hubungan analoginya adalah 'Profesi : Karya rancangan tertulis/visual yang dibuatnya'. Arsitek merancang Denah, sebagaimana Komponis menciptakan Partitur. (Stetoskop dan Palu adalah alat, sedangkan Laut dan Sekolah adalah tempat kerja).",
  },
  {
    id: "q-2026-01-09",
    order_number: 9,
    subtest: "TIU",
    topic: "Numerik • Deret Angka",
    question_text:
      "Tentukan dua bilangan berikutnya dari pola deret berikut: 4, 7, 12, 19, 28, ..., ...",
    options: [
      { key: "A", text: "37 dan 48" },
      { key: "B", text: "38 dan 50" },
      { key: "C", text: "39 dan 52" },
      { key: "D", text: "40 dan 54" },
      { key: "E", text: "41 dan 56" },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "Selisih antarsuku membentuk deret bilangan ganjil berurutan: +3 (4→7), +5 (7→12), +7 (12→19), +9 (19→28). Maka selisih berikutnya adalah +11 dan +13: 28 + 11 = 39, lalu 39 + 13 = 52.",
  },
  {
    id: "q-2026-01-10",
    order_number: 10,
    subtest: "TIU",
    topic: "Numerik • Perbandingan Kuantitatif",
    question_text:
      "Sebuah tim verifikasi berkas berisi 6 orang mampu menyelesaikan 180 berkas dalam waktu 3 hari dengan kecepatan kerja yang sama. Jika instansi menambah 3 orang lagi sehingga menjadi 9 orang, berapa hari waktu yang dibutuhkan untuk menyelesaikan 270 berkas?",
    options: [
      { key: "A", text: "2 hari" },
      { key: "B", text: "3 hari" },
      { key: "C", text: "4 hari" },
      { key: "D", text: "4,5 hari" },
      { key: "E", text: "5 hari" },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "Rumus cepat: Output / (Orang × Hari) = konstan. 180 / (6 × 3) = 10 berkas/orang/hari. Untuk 9 orang menyelesaikan 270 berkas: Hari = 270 / (9 × 10) = 270 / 90 = 3 hari.",
  },
  {
    id: "q-2026-01-11",
    order_number: 11,
    subtest: "TIU",
    topic: "Numerik • Hitung Cepat",
    question_text:
      "Jika harga sebuah modul belajar setelah mendapatkan diskon 20% adalah Rp 64.000, berapakah harga awal modul tersebut sebelum diskon?",
    options: [
      { key: "A", text: "Rp 76.800" },
      { key: "B", text: "Rp 78.000" },
      { key: "C", text: "Rp 80.000" },
      { key: "D", text: "Rp 82.000" },
      { key: "E", text: "Rp 84.000" },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "Diskon 20% berarti harga bayar adalah 80% (atau 4/5) dari harga awal. Harga awal = Rp 64.000 ÷ 0,8 = (64.000 × 5) / 4 = Rp 80.000.",
  },
  {
    id: "q-2026-01-12",
    order_number: 12,
    subtest: "TIU",
    topic: "Figural • Serial Pola Gambar",
    question_text:
      "Perhatikan pola perubahan arah segitiga biru dan jumlah titik ungu pada urutan kotak 1, 2, dan 3 di atas. Kombinasi gambar yang tepat untuk mengisi kotak ke-4 (?) adalah...",
    image_url: FIGURAL_SERIES_SVG,
    options: [
      { key: "A", text: "Segitiga mengarah ke KIRI dengan 4 titik ungu." },
      { key: "B", text: "Segitiga mengarah ke ATAS dengan 4 titik ungu." },
      { key: "C", text: "Segitiga mengarah ke KIRI dengan 3 titik ungu." },
      { key: "D", text: "Segitiga mengarah ke KANAN dengan 4 titik ungu." },
      { key: "E", text: "Segitiga mengarah ke BAWAH dengan 5 titik ungu." },
    ],
    answer_key: { A: 5, B: 0, C: 0, D: 0, E: 0 },
    explanation:
      "Amati 2 aturan sekaligus: (1) Segitiga biru berputar 90° searah jarum jam setiap langkah: Atas → Kanan → Bawah → Kiri. (2) Jumlah titik ungu bertambah +1 tiap langkah: 1 → 2 → 3 → 4. Jadi kotak ke-4 adalah segitiga ke KIRI dengan 4 titik ungu.",
  },

  // ===================== TKP (6 Soal — Skala 1..5) =====================
  {
    id: "q-2026-01-13",
    order_number: 13,
    subtest: "TKP",
    topic: "Pelayanan Publik",
    question_text:
      "Saat antrean loket pelayanan sedang padat, seorang warga lanjut usia tampak kebingungan mengisi formulir digital yang diwajibkan instansi Anda. Sikap yang paling tepat Anda lakukan adalah...",
    options: [
      { key: "A", text: "Meminta warga tersebut membaca ulang papan panduan yang ditempel di dinding." },
      { key: "B", text: "Menyuruh warga tersebut pulang dan kembali besok bersama keluarganya." },
      { key: "C", text: "Membantu mengarahkan pengisian formulir dengan ramah atau mengoordinasikan petugas pendamping tanpa mengganggu ketertiban antrean." },
      { key: "D", text: "Meminta warga tersebut menunggu hingga seluruh antrean selesai di akhir jam kerja." },
      { key: "E", text: "Menerima berkas secara manual tanpa formulir walau melanggar SOP sistem digital." },
    ],
    answer_key: { A: 3, B: 1, C: 5, D: 2, E: 4 },
    explanation:
      "Indikator Pelayanan Publik mencari sikap empatik, solutif, adil, dan tetap sesuai SOP. Opsi C (5 poin) membantu kelompok rentan dengan ramah tanpa mengorbankan ketertiban antrean maupun aturan sistem.",
  },
  {
    id: "q-2026-01-14",
    order_number: 14,
    subtest: "TKP",
    topic: "Jejaring Kerja",
    question_text:
      "Anda ditunjuk menjadi ketua tim lintas bidang untuk menyusun laporan tahunan dalam 5 hari. Di hari kedua, salah satu anggota dari bidang lain belum juga mengirimkan datanya karena sedang menumpuk pekerjaan rutin. Langkah terbaik Anda adalah...",
    options: [
      { key: "A", text: "Langsung melaporkan anggota tersebut kepada pimpinan agar diberi teguran." },
      { key: "B", text: "Menghubungi yang bersangkutan secara persuasif untuk menanyakan kendala, lalu menawarkan bantuan sinkronisasi data agar target tetap tercapai." },
      { key: "C", text: "Mengambil alih seluruh pekerjaannya sendirian tanpa memberi tahu anggota tim lain." },
      { key: "D", text: "Menunggu saja hingga hari kelima dengan harapan datanya dikirim tepat waktu." },
      { key: "E", text: "Mengeluarkan bidang tersebut dari laporan tahunan agar tim cepat selesai." },
    ],
    answer_key: { A: 2, B: 5, C: 3, D: 1, E: 4 },
    explanation:
      "Jejaring Kerja menilai kemampuan kolaborasi, komunikasi asertif, dan pemecahan masalah bersama. Opsi B (5 poin) membuka komunikasi empatik sekaligus mencari solusi konkret agar tenggat waktu tetap terjaga.",
  },
  {
    id: "q-2026-01-15",
    order_number: 15,
    subtest: "TKP",
    topic: "Sosial Budaya",
    question_text:
      "Anda baru saja ditempatkan di daerah yang memiliki tradisi dan bahasa daerah yang sangat berbeda dengan latar belakang Anda. Pada minggu pertama, Anda merasa canggung saat berinteraksi dengan warga setempat. Sikap yang paling tepat adalah...",
    options: [
      { key: "A", text: "Hanya bergaul dengan rekan kerja yang berasal dari daerah yang sama." },
      { key: "B", text: "Tetap bersikap profesional di jam kerja namun menghindari kegiatan kemasyarakatan." },
      { key: "C", text: "Aktif mempelajari adat istiadat lokal, menghormati tradisi setempat, dan mulai belajar kosakata sapaan dasar agar lebih akrab." },
      { key: "D", text: "Meminta mutasi ke daerah asal karena merasa sulit beradaptasi." },
      { key: "E", text: "Menunggu warga setempat menyapa lebih dulu agar tidak dianggap mencampuri urusan mereka." },
    ],
    answer_key: { A: 2, B: 3, C: 5, D: 1, E: 4 },
    explanation:
      "Sosial Budaya mengukur keterbukaan, toleransi, dan adaptabilitas ASN di lingkungan majemuk. Opsi C (5 poin) menunjukkan inisiatif aktif beradaptasi dan menghormati kearifan lokal.",
  },
  {
    id: "q-2026-01-16",
    order_number: 16,
    subtest: "TKP",
    topic: "Teknologi Informasi & Komunikasi",
    question_text:
      "Instansi Anda baru meluncurkan aplikasi presensi dan pelaporan kinerja berbasis cloud. Beberapa pegawai senior mengeluh kesulitan mengoperasikannya dan ingin kembali memakai formulir kertas. Respon Anda sebagai rekan kerja adalah...",
    options: [
      { key: "A", text: "Membiarkan saja karena setiap pegawai seharusnya belajar secara mandiri." },
      { key: "B", text: "Menyetujui usulan kembali ke formulir kertas agar tidak merepotkan pegawai senior." },
      { key: "C", text: "Mengusulkan sesi pendampingan singkat dan membuat panduan visual sederhana langkah demi langkah agar semua pegawai terbantu." },
      { key: "D", text: "Menyuruh mereka membaca buku manual teknis setebal 80 halaman." },
      { key: "E", text: "Membantu mengisikan laporan mereka setiap hari dengan akun masing-masing." },
    ],
    answer_key: { A: 2, B: 1, C: 5, D: 3, E: 4 },
    explanation:
      "Aspek TIK menekankan adopsi teknologi efektif sekaligus memberdayakan lingkungan kerja. Opsi C (5 poin) mendorong transformasi digital secara inklusif dan berkelanjutan, bukan sekadar mengerjakan pekerjaan orang lain.",
  },
  {
    id: "q-2026-01-17",
    order_number: 17,
    subtest: "TKP",
    topic: "Profesionalisme",
    question_text:
      "Menjelang batas akhir pengiriman laporan bulanan, Anda menemukan kekeliruan kecil pada perhitungan tabel lampiran yang kemungkinan besar tidak akan disadari atasan jika langsung dikirim. Apa yang Anda lakukan?",
    options: [
      { key: "A", text: "Tetap mengirim laporan apa adanya agar tidak terlambat dari jadwal." },
      { key: "B", text: "Segera memperbaiki kekeliruan data tersebut dengan teliti dan memastikan laporan tetap terkirim akurat sebelum tenggat." },
      { key: "C", text: "Menghapus tabel lampiran tersebut agar tidak terlihat ada kesalahan." },
      { key: "D", text: "Menunda pengiriman hingga minggu depan tanpa memberi tahu atasan." },
      { key: "E", text: "Mengirim dulu laporan yang keliru lalu berniat memperbaikinya jika nanti ditanya." },
    ],
    answer_key: { A: 2, B: 5, C: 1, D: 3, E: 4 },
    explanation:
      "Profesionalisme menuntut tanggung jawab penuh atas akurasi kualitas kerja serta ketepatan waktu. Opsi B (5 poin) memastikan integritas data tetap akurat tanpa mengorbankan tenggat.",
  },
  {
    id: "q-2026-01-18",
    order_number: 18,
    subtest: "TKP",
    topic: "Anti-Radikalisme",
    question_text:
      "Di sebuah grup pesan instan informal antarpegawai, seorang rekan membagikan tautan artikel provokatif yang menyudutkan kelompok agama tertentu dan mengajak menolak aturan seragam nasional. Tindakan paling tepat yang Anda ambil adalah...",
    options: [
      { key: "A", text: "Ikut membalas dengan emosi keras di grup agar rekan tersebut jera." },
      { key: "B", text: "Keluar dari grup diam-diam tanpa mengambil sikap apa pun." },
      { key: "C", text: "Mengingatkan secara tenang dan santun bahwa konten tersebut tidak sesuai nilai netralitas & kebinekaan ASN, serta berkoordinasi dengan atasan jika berulang." },
      { key: "D", text: "Meneruskan tautan tersebut ke grup lain untuk meminta pendapat teman." },
      { key: "E", text: "Mengabaikan pesan tersebut selama tidak mengganggu pekerjaan harian Anda." },
    ],
    answer_key: { A: 2, B: 3, C: 5, D: 1, E: 4 },
    explanation:
      "Indikator Anti-Radikalisme menilai ketegasan ASN menjaga ideologi Pancasila, kebinekaan, dan persatuan dengan cara konstruktif dan berjenjang. Opsi C (5 poin) tegas, santun, serta menempuh jalur pembinaan bila terus berlanjut.",
  },
];

const paket2025ArsipQuestions: FullQuestion[] = paket2026FreeQuestions
  .slice(0, 15)
  .map((q, index) => ({
    ...q,
    id: `q-2025-arsip-${index + 1}`,
    order_number: index + 1,
  }));

const paket2026HotsQuestions: FullQuestion[] = paket2026FreeQuestions.map((q, index) => ({
  ...q,
  id: `q-2026-hots-${index + 1}`,
  order_number: index + 1,
}));

export const SEED_PACKAGES: SeedPackageDefinition[] = [
  {
    id: "pkg-2026-free-01",
    slug: "tryout-skd-cpns-2026-paket-01",
    title: "Tryout SKD CPNS 2026 — Paket 01 (Simulasi Nasional)",
    description:
      "Paket simulasi CAT SKD lengkap (TWK, TIU termasuk Figural, dan TKP skala 1–5) untuk mengukur skor awal dan kelulusan Passing Grade.",
    edition_year: 2026,
    category: "SKD Reguler",
    is_free: true,
    duration_minutes: 30,
    total_questions: paket2026FreeQuestions.length,
    pg_twk: 15,
    pg_tiu: 20,
    pg_tkp: 22,
    questions: paket2026FreeQuestions,
  },
  {
    id: "pkg-2026-hots-02",
    slug: "tryout-skd-cpns-2026-paket-02",
    title: "Tryout SKD CPNS 2026 — Paket 02 (HOTS Penalaran & Figural)",
    description:
      "Latihan tingkat lanjut untuk soal TIU hitungan cepat, silogisme analitis, figural, dan studi kasus pelayanan publik TKP.",
    edition_year: 2026,
    category: "SKD HOTS",
    is_free: false,
    duration_minutes: 30,
    total_questions: paket2026HotsQuestions.length,
    pg_twk: 15,
    pg_tiu: 20,
    pg_tkp: 22,
    questions: paket2026HotsQuestions,
  },
  {
    id: "pkg-2026-akbar-03",
    slug: "tryout-akbar-skd-cpns-2026-seri-01",
    title: "Tryout Akbar Nasional SKD 2026 — Seri 01",
    description:
      "Simulasi serentak nasional berstandar kisi-kisi terbaru dengan komposisi seimbang TWK, TIU, dan TKP.",
    edition_year: 2026,
    category: "Tryout Akbar",
    is_free: false,
    duration_minutes: 100,
    total_questions: 110,
    pg_twk: 65,
    pg_tiu: 80,
    pg_tkp: 166,
    questions: paket2026HotsQuestions,
  },
  {
    id: "pkg-2026-reg-04",
    slug: "tryout-skd-cpns-2026-paket-03",
    title: "Tryout SKD CPNS 2026 — Paket 03 (Pemantapan BKN)",
    description:
      "Fokus manajemen waktu dengan komposisi soal bela negara, pilar negara, deret angka, dan anti-radikalisme.",
    edition_year: 2026,
    category: "SKD Reguler",
    is_free: false,
    duration_minutes: 100,
    total_questions: 110,
    pg_twk: 65,
    pg_tiu: 80,
    pg_tkp: 166,
    questions: paket2026HotsQuestions,
  },
  {
    id: "pkg-2027-prep-01",
    slug: "prediksi-skd-cpns-2027-paket-01",
    title: "Prediksi Awal SKD CPNS 2027 — Paket 01",
    description:
      "Paket persiapan dini untuk formasi periode CPNS 2027 dengan soal penalaran verbal, numerik, dan integritas ASN.",
    edition_year: 2027,
    category: "Prediksi",
    is_free: false,
    duration_minutes: 100,
    total_questions: 110,
    pg_twk: 65,
    pg_tiu: 80,
    pg_tkp: 166,
    questions: paket2026HotsQuestions,
  },
  {
    id: "pkg-2025-arsip-01",
    slug: "arsip-skd-cpns-2025-paket-01",
    title: "Arsip Evaluasi SKD CPNS 2025 — Paket 01",
    description:
      "Kumpulan soal latihan arsip periode CPNS 2025 untuk memperkaya jam terbang simulasi CAT.",
    edition_year: 2025,
    category: "Arsip Edisi",
    is_free: true,
    duration_minutes: 25,
    total_questions: paket2025ArsipQuestions.length,
    pg_twk: 15,
    pg_tiu: 15,
    pg_tkp: 18,
    questions: paket2025ArsipQuestions,
  },
];

export function findSeedPackageBySlug(slug: string): SeedPackageDefinition | undefined {
  return SEED_PACKAGES.find((p) => p.slug === slug);
}

export function findSeedPackageById(id: string): SeedPackageDefinition | undefined {
  return SEED_PACKAGES.find((p) => p.id === id);
}
