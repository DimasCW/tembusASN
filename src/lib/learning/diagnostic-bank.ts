import { siteConfig } from "@/lib/config";
import type { OptionKey, SubtestType } from "@/lib/types/database";

export interface DiagnosticOption {
  key: OptionKey;
  text: string;
}

export interface DiagnosticQuestionFull {
  id: string;
  order: number;
  subtest: SubtestType;
  topic: string;
  badge674?: string;
  question_text: string;
  options: DiagnosticOption[];
  answer_key: Record<OptionKey, number>;
  explanation: string;
  freePreview: boolean;
}

export interface DiagnosticQuestionPublic {
  id: string;
  order: number;
  subtest: SubtestType;
  topic: string;
  badge674?: string;
  question_text: string;
  options: DiagnosticOption[];
}

export interface DiagnosticReviewItem {
  id: string;
  order: number;
  subtest: SubtestType;
  topic: string;
  badge674?: string;
  question_text: string;
  options: DiagnosticOption[];
  selectedKey: OptionKey | null;
  earnedPoints: number;
  locked: boolean;
  answer_key?: Record<OptionKey, number>;
  explanation?: string;
}

export interface DiagnosticGradeResult {
  rawScores: { twk: number; tiu: number; tkp: number; total: number };
  projectedScores: { twk: number; tiu: number; tkp: number; total: number };
  passedPgProjection: boolean;
  gapToSafeZone: number;
  weakestSubtest: SubtestType;
  answeredCount: number;
  totalQuestions: number;
  unlockedCount: number;
  lockedCount: number;
  review: DiagnosticReviewItem[];
}

const DIAGNOSTIC_BANK: DiagnosticQuestionFull[] = [
  // ===================== TWK (5 SOAL) =====================
  {
    id: "diag-twk-01",
    order: 1,
    subtest: "TWK",
    topic: "Pilar Negara & UUD 1945",
    badge674: "Update 2026–2027",
    question_text:
      "Dalam arsitektur Kabinet Merah Putih (Perpres No. 139/2024 jo. UU No. 61/2024 tentang Kementerian Negara), batasan kaku jumlah maksimal 34 kementerian dihapus agar Presiden dapat menyesuaikan struktur kabinet dengan kebutuhan penyelenggaraan pemerintahan. Meski demikian, bila suatu kementerian diubah atau dibubarkan, mekanisme konstitusional menurut Pasal 17 ayat (4) UUD 1945 dan UU Kementerian Negara yang wajib dipatuhi adalah...",
    options: [
      {
        key: "A",
        text: "Presiden dapat membubarkan seluruh kementerian tanpa kecuali cukup dengan Keputusan Presiden agar birokrasi lincah.",
      },
      {
        key: "B",
        text: "Pembentukan, pengubahan, dan pembubaran kementerian diatur dalam undang-undang, serta kementerian yang urusannya disebut tegas dalam UUD 1945 (Luar Negeri, Dalam Negeri, Pertahanan) tidak dapat dibubarkan.",
      },
      {
        key: "C",
        text: "Setiap pembentukan kementerian baru harus terlebih dahulu memperoleh persetujuan dua pertiga anggota MPR melalui sidang istimewa.",
      },
      {
        key: "D",
        text: "Mahkamah Konstitusi berwenang menyetujui susunan nomenklatur kementerian sebelum Presiden melantik menteri terkait.",
      },
      {
        key: "E",
        text: "DPR memilih langsung menteri koordinator sementara Presiden hanya berwenang menetapkan menteri teknis di bawahnya.",
      },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "[KONSEP] Pasal 17 ayat (4) UUD 1945 menegaskan pembentukan, pengubahan, dan pembubaran kementerian negara diatur dalam UU. Sementara Pasal 8 ayat (3) UUD 1945 secara eksplisit menyebut tiga kementerian inti (Tri Tunggal: Luar Negeri, Dalam Negeri, Pertahanan) sebagai pelaksana tugas kepresidenan bila Presiden dan Wakil Presiden mangkat/berhalangan tetap bersamaan.\n[CEPAT] Ingat aturan emas: Pasal 17(4) = diatur UU + 3 kementerian inti Pasal 8(3) (Menlu, Mendagri, Menhan) TIDAK BOLEH dibubarkan.\n[LANGKAH] 1. Cek dasar konstitusi: Pasal 17 ayat (4) mensyaratkan payung UU (UU 39/2008 jo. UU 61/2024). 2. Cek batas pembubaran: UU Kementerian Negara melarang pembubaran Kemenlu, Kemendagri, dan Kemhan karena mandat Pasal 8 ayat (3) UUD 1945. 3. Cocokkan opsi: hanya opsi B yang memuat kedua syarat tersebut secara akurat.\n[JEBAKAN] Opsi A menjebak peserta yang mengira hak prerogatif Presiden bersifat absolut tanpa batas konstitusi; Opsi C/D/E keliru mencampuradukkan kewenangan MPR, MK, dan DPR.\n[TIPS] Soal TWK terbaru 2026–2027 sering mengaitkan Perpres 139/2024 (Kabinet Merah Putih) dengan pasal permanen UUD 1945 (Pasal 8 ayat 3 & Pasal 17).",
    freePreview: true,
  },
  {
    id: "diag-twk-02",
    order: 2,
    subtest: "TWK",
    topic: "Pancasila Praksis",
    question_text:
      "Pemerintah daerah menetapkan subsidi tarif transportasi publik yang lebih besar bagi pekerja berpenghasilan rendah dan pelajar dibandingkan pengguna kendaraan pribadi agar akses mobilitas merata. Di sisi lain, dinas sosial segera mengevakuasi warga terdampak banjir tanpa melihat status ekonomi mereka. Pembedaan praksis nilai Pancasila yang paling tepat untuk kedua kebijakan tersebut secara berurutan adalah...",
    options: [
      {
        key: "A",
        text: "Kebijakan pertama adalah Sila ke-2 karena membantu manusia; kebijakan kedua adalah Sila ke-3 karena menumbuhkan gotong royong.",
      },
      {
        key: "B",
        text: "Keduanya merupakan pengamalan Sila ke-5 karena sama-sama menggunakan anggaran APBD untuk kepentingan warga.",
      },
      {
        key: "C",
        text: "Kebijakan pertama mencerminkan Sila ke-5 (keadilan distributif proporsional untuk pemerataan kesejahteraan); kebijakan kedua mencerminkan Sila ke-2 (kemanusiaan universal menyelamatkan martabat nyawa tanpa pembedaan).",
      },
      {
        key: "D",
        text: "Kebijakan pertama adalah Sila ke-4 karena ditetapkan lewat Perda; kebijakan kedua adalah Sila ke-1 karena didorong rasa syukur.",
      },
      {
        key: "E",
        text: "Kebijakan pertama adalah Sila ke-3 karena menyatukan kota; kebijakan kedua adalah Sila ke-5 karena menolong korban bencana.",
      },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "[KONSEP] Salah satu jebakan paling mematikan di TWK adalah membedakan Sila ke-2 (Kemanusiaan) vs Sila ke-5 (Keadilan Sosial).\n[CEPAT] Kata kunci kilat: Sila 2 = martabat nyawa, HAM, empati universal tanpa lihat kaya/miskin; Sila 5 = distribusi sumber daya, pemerataan ekonomi, subsidi proporsional, keseimbangan hak-kewajiban.\n[LANGKAH] 1. Kebijakan subsidi bertingkat untuk pekerja berpenghasilan rendah = distribusi sumber daya proporsional → Sila ke-5. 2. Evakuasi darurat banjir tanpa melihat status ekonomi = penyelamatan nyawa & martabat manusia universal → Sila ke-2. 3. Urutan tepat: Sila ke-5 lalu Sila ke-2 (Opsi C).\n[JEBAKAN] Banyak peserta tertukar memilih Opsi A karena merasa 'membantu orang miskin = kemanusiaan (Sila 2)'. Padahal kebijakan fiskal/subsidi afirmatif adalah jantung Sila ke-5.\n[TIPS] Uji cepat: kalau fokusnya 'nyawa/HAM/anti-diskriminasi' pilih Sila 2; kalau fokusnya 'ekonomi/subsidi/pemerataan akses' pilih Sila 5.",
    freePreview: true,
  },
  {
    id: "diag-twk-03",
    order: 3,
    subtest: "TWK",
    topic: "Integritas & Etika ASN",
    question_text:
      "Seorang Pejabat Pembuat Komitmen (PPK) menolak uang suap saat proses tender berlangsung. Dua minggu setelah kontrak selesai dan vendor menang secara sah tanpa kecurangan, vendor tersebut mengirimkan voucher menginap hotel senilai Rp 3.500.000 sebagai 'tanda terima kasih persahabatan'. Menurut UU No. 20/2001 (Pasal 12B–12C) dan prinsip integritas ASN, tindakan paling tepat yang wajib dilakukan PPK tersebut adalah...",
    options: [
      {
        key: "A",
        text: "Boleh menerimanya karena proses tender telah selesai murni tanpa rekayasa dan tidak merugikan keuangan negara.",
      },
      {
        key: "B",
        text: "Menerima voucher lalu membagikannya kepada staf honorer kantor agar tidak dinikmati secara pribadi.",
      },
      {
        key: "C",
        text: "Menolak secara tegas sejak awal atau — bila sudah telanjur diterima tanpa sepengetahuan — melaporkannya ke KPK/UPG paling lambat 30 hari kerja agar gugur unsur pidananya.",
      },
      {
        key: "D",
        text: "Menyimpannya sementara sampai masa jabatan PPK berakhir tahun depan barulah dipakai bersama keluarga.",
      },
      {
        key: "E",
        text: "Mengembalikan sebagian nilainya sehingga sisanya di bawah Rp 1.000.000 agar terbebas dari kategori gratifikasi.",
      },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "[KONSEP] Pasal 12B UU Tipikor menyatakan setiap gratifikasi kepada pegawai negeri/penyelenggara negara dianggap pemberian suap apabila berhubungan dengan jabatan dan berlawanan dengan kewajiban/tugasnya — meskipun diberikan SETELAH proyek selesai.\n[CEPAT] Gratifikasi terkait jabatan = tolak! Jika telanjur diterima → lapor KPK/UPG maksimal 30 hari kerja (Pasal 12C).\n[LANGKAH] 1. Hubungan vendor–PPK jelas berhubungan dengan jabatan meski tender sudah usai. 2. Membagikan ke staf (B) atau menunda pemakaian (D) tetap melanggar hukum karena asal pemberian ilegal. 3. Hanya opsi C yang memenuhi kepatuhan hukum Pasal 12B–12C.\n[JEBAKAN] Opsi A memanfaatkan 'ilusi selesai proyek' seolah pemberian pascatender aman; padahal itu bentuk gratifikasi tertunda (deferred kickback).\n[TIPS] Ingat angka sakti gratifikasi: batas lapor = 30 hari kerja ke KPK/UPG; nilai ≥ Rp 10 juta = beban pembuktian terbalik pada penerima.",
    freePreview: false,
  },
  {
    id: "diag-twk-04",
    order: 4,
    subtest: "TWK",
    topic: "Bela Negara Nirmiliter",
    question_text:
      "Serangan ransomware yang melumpuhkan pusat data layanan publik sekaligus menyebarkan video deepfake untuk memecah belah masyarakat termasuk kategori ancaman nirmiliter berdimensi teknologi dan ideologi. Berdasarkan UU No. 23/2019 (PSDN) dan doktrin Sishankamrata, unsur utama dalam menghadapi ancaman nirmiliter tersebut adalah...",
    options: [
      {
        key: "A",
        text: "TNI sebagai kekuatan utama tunggal di seluruh lapisan penanggulangan siber sipil, sementara kementerian sipil hanya menjadi pengamat.",
      },
      {
        key: "B",
        text: "Kementerian atau lembaga di luar bidang pertahanan sesuai bentuk dan sifat ancamannya (seperti BSSN dan Kemenkomdigi) dengan didukung unsur bangsa lain termasuk TNI sebagai pendukung.",
      },
      {
        key: "C",
        text: "Komponen Cadangan wajib dimobilisasi langsung oleh Menteri Pertahanan tanpa perlu persetujuan DPR maupun Presiden.",
      },
      {
        key: "D",
        text: "Pemutusan total akses internet nasional secara permanen agar tidak ada lagi data yang dapat diakses secara daring.",
      },
      {
        key: "E",
        text: "Penyerahan seluruh pengelolaan pusat data negara kepada vendor swasta asing agar tanggung jawab keamanan beralih penuh.",
      },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "[KONSEP] Dalam UU No. 3/2002 & UU No. 23/2019 (PSDN), pertahanan terhadap ANCAMAN MILITER menempatkan TNI sebagai komponen utama, sedangkan terhadap ANCAMAN NONMILITER/NIRMILITER unsur utamanya adalah lembaga pemerintah di luar bidang pertahanan sesuai sifat ancaman.\n[CEPAT] Ancaman Militer → TNI utama. Ancaman Nirmiliter (siber, kesehatan, pangan, ekonomi) → K/L terkait sebagai unsur utama!\n[LANGKAH] 1. Identifikasi sifat ancaman: ransomware & deepfake = ancaman nonmiliter siber/informasi. 2. Tentukan unsur utama: BSSN, Kemenkomdigi, dan instansi sipil terkait, didukung unsur bangsa lain. 3. Eliminasi opsi A (tertukar dengan ancaman militer) & opsi C (mobilisasi Komcad harus oleh Presiden dengan persetujuan DPR).\n[JEBAKAN] Opsi A adalah pengecoh klasik yang langsung dipilih peserta saat melihat kata 'Sishankamrata' tanpa membaca kata 'nirmiliter'.\n[TIPS] Selalu garis bawahi kata 'militer' vs 'nonmiliter/nirmiliter' sebelum memilih lembaga penanggung jawab utama.",
    freePreview: false,
  },
  {
    id: "diag-twk-05",
    order: 5,
    subtest: "TWK",
    topic: "Bahasa Indonesia EYD V",
    question_text:
      "Cermati lima kalimat dalam naskah dinas berikut. Kalimat yang 100% efektif serta sesuai kaidah EYD V dan KBBI terbaru adalah...",
    options: [
      {
        key: "A",
        text: "Dalam rapat koordinasi kemarin membahas mengenai jadwal pengadaan CPNS di lingkungan kementerian.",
      },
      {
        key: "B",
        text: "Seluruh peserta ujian diwajibkan untuk mensukseskan dan mempraktekkan tata tertib ruang CAT.",
      },
      {
        key: "C",
        text: "Sekretariat jenderal menyampaikan bahwa seluruh berkas pascasarjana telah diverifikasi secara objektif pada hari Senin, 2 Februari 2027.",
      },
      {
        key: "D",
        text: "Karena minimnya sinyal internet di pulau terluar, sehingga petugas memakai aplikasi versi luring.",
      },
      {
        key: "E",
        text: "Rincian anggaran sebesar Rp. 15.000,- per tahun sudah disetujui oleh para hadirin sekalian.",
      },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "[KONSEP] Kalimat efektif wajib memiliki Subjek–Predikat jelas, bebas pleonasme, bebas konjungsi ganda, dan menggunakan kata baku KBBI + aturan penulisan unsur terikat/Rp di EYD V.\n[CEPAT] Coret cepat kesalahan fatal: A (tanpa Subjek karena 'Dalam'), B ('mensukseskan/mempraktekkan' tidak baku), D ('Karena... sehingga' ganda), E ('Rp.' pakai titik & 'para hadirin sekalian' pleonasme).\n[LANGKAH] 1. A: 'Dalam rapat...' membuat subjek hilang + 'membahas mengenai' pleonasme. 2. B: baku = 'menyukseskan' (peluluhan K-P-T-S) & 'mempraktikkan'. 3. D: 'Karena... sehingga' konjungsi intrakalimat ganda. 4. E: penulisan Rupiah baku = 'Rp15.000,00' (tanpa titik setelah Rp) dan 'para hadirin sekalian' boros. 5. C: unsur terikat 'pascasarjana' serangkai, 'objektif' baku, S-P lengkap!\n[JEBAKAN] Opsi C memakai huruf kecil 'sekretariat jenderal' (benar karena tidak diikuti nama instansi spesifik) sehingga sering dikira salah oleh peserta yang hafalan setengah-setengah.\n[TIPS] Hafalkan 4 bentuk terikat wajib serangkai di EYD V: pascasarjana, antarkementerian, nonaktif, subbagian.",
    freePreview: false,
  },

  // ===================== TIU (5 SOAL — 100% KEPMENPANRB 674/2026) =====================
  {
    id: "diag-tiu-01",
    order: 6,
    subtest: "TIU",
    topic: "Penalaran Induktif",
    badge674: "Baru 674/2026",
    question_text:
      "Audit kualitas layanan di empat kantor imigrasi menunjukkan data berikut: (1) Kantor P menambah 4 loket fisik tanpa sistem antrean daring, waktu tunggu turun 8%; (2) Kantor Q tetap 6 loket namun menerapkan verifikasi berkas prakedatangan berbasis aplikasi, waktu tunggu turun 46%; (3) Kantor R menambah 5 loket tanpa praverifikasi berkas, waktu tunggu turun 10%; (4) Kantor S tidak menambah loket tetapi menerapkan praverifikasi berkas daring + pemisahan loket prioritas, waktu tunggu turun 52%. Kesimpulan induktif yang PALING didukung data empiris tersebut adalah...",
    options: [
      {
        key: "A",
        text: "Penambahan loket fisik sama sekali tidak memberikan dampak terhadap penurunan waktu tunggu di seluruh kantor pelayanan publik di Indonesia.",
      },
      {
        key: "B",
        text: "Seluruh kantor imigrasi yang menurunkan waktu tunggu di atas 50% pasti menghilangkan seluruh layanan tatap muka.",
      },
      {
        key: "C",
        text: "Penerapan praverifikasi berkas daring berkorelasi jauh lebih kuat terhadap penurunan waktu tunggu dibandingkan sekadar menambah jumlah loket fisik.",
      },
      {
        key: "D",
        text: "Kantor P dan Kantor R memiliki jumlah pegawai yang lebih sedikit sehingga antreannya lebih lambat.",
      },
      {
        key: "E",
        text: "Pemisahan loket prioritas adalah satu-satunya faktor yang menyebabkan waktu tunggu di Kantor Q turun hingga 46%.",
      },
    ],
    answer_key: { A: 0, B: 0, C: 5, D: 0, E: 0 },
    explanation:
      "[KONSEP] Penalaran Induktif (resmi menggantikan Analogi Kata di KepmenPANRB 674/2026) menguji kemampuan menarik pola dari beberapa fakta empiris TANPA melakukan overgeneralisasi atau mengarang variabel di luar data.\n[CEPAT] Coret opsi yang mengandung kata absolut ('sama sekali tidak', 'seluruh Indonesia', 'pasti', 'satu-satunya') atau mengarang fakta baru ('jumlah pegawai').\n[LANGKAH] 1. Bandingkan P & R (tambah loket tanpa praverifikasi → turun 8%–10%) vs Q & S (pakai praverifikasi daring tanpa tambah loket → turun 46%–52%). 2. Pola konsisten: praverifikasi berkas daring jauh lebih efektif menurunkan waktu tunggu. 3. Opsi C menyatakan pola ini secara presisi tanpa klaim berlebihan.\n[JEBAKAN] Opsi A tampak masuk akal tapi keliru karena data menunjukkan tambah loket tetap turun 8%–10% (bukan 'sama sekali tidak') dan melakukan overgeneralisasi ke 'seluruh Indonesia'.\n[TIPS] Kunci emas Penalaran Induktif 674/2026: pilih pernyataan yang paling akurat merangkum data — hindari kata ekstrem seperti 'selalu', 'pasti', 'hanya', 'sama sekali tidak'.",
    freePreview: true,
  },
  {
    id: "diag-tiu-02",
    order: 7,
    subtest: "TIU",
    topic: "Silogisme Multi-Premis",
    question_text:
      "Cermati tiga premis berikut:\n• Premis 1: Jika seorang pelamar lulus seleksi administrasi dan berkasnya terverifikasi, maka ia berhak mengikuti CAT SKD.\n• Premis 2: Jika ia berhak mengikuti CAT SKD, maka ia menerima kartu ujian resmi.\n• Premis 3: Raka lulus seleksi administrasi, tetapi Raka tidak menerima kartu ujian resmi.\nSimpulan yang PASTI BENAR secara logika adalah...",
    options: [
      {
        key: "A",
        text: "Raka berhak mengikuti CAT SKD meskipun belum mencetak kartu ujian.",
      },
      {
        key: "B",
        text: "Berkas Raka tidak terverifikasi dan ia tidak berhak mengikuti CAT SKD.",
      },
      {
        key: "C",
        text: "Raka tidak lulus seleksi administrasi atau berkasnya sedang menunggu jadwal susulan.",
      },
      {
        key: "D",
        text: "Sebagian pelamar yang tidak menerima kartu ujian tetap boleh mengikuti CAT SKD.",
      },
      {
        key: "E",
        text: "Tidak dapat ditarik kesimpulan karena tidak diketahui kapan Raka mendaftar.",
      },
    ],
    answer_key: { A: 0, B: 5, C: 0, D: 0, E: 0 },
    explanation:
      "[KONSEP] Gabungan Modus Tollens dan Hukum De Morgan: jika `(A ∧ V) → C` dan `C → K`, maka jika `¬K` benar, pasti `¬C` benar dan `¬(A ∧ V) ≡ (¬A ∨ ¬V)` benar.\n[CEPAT] Tidak dapat kartu (`¬K`) → tidak berhak CAT (`¬C`) → salah satu syarat (lulus admin ATAU berkas terverifikasi) pasti gagal. Karena Raka sudah lulus admin, berarti BERKASNYA TIDAK TERVERIFIKASI!\n[LANGKAH] 1. Dari Premis 2 (`C → K`) dan fakta `¬K`, simpulkan `¬C` (Raka tidak berhak ikut CAT SKD). 2. Dari Premis 1 (`(A ∧ V) → C`) dan `¬C`, simpulkan `¬A ∨ ¬V`. 3. Karena fakta `A` (Raka lulus admin) benar, maka `¬V` (berkas Raka tidak terverifikasi) WAJIB benar. 4. Gabungan `¬V` dan `¬C` = Opsi B.\n[JEBAKAN] Banyak peserta terjebak memilih E ('tidak dapat disimpulkan') karena lupa memecah negasi konjungsi `¬(A ∧ V)` menjadi `¬A ∨ ¬V` (De Morgan).\n[TIPS] Hafalkan Hukum De Morgan untuk TIU: negasi dari 'P dan Q' adalah 'bukan P ATAU bukan Q'.",
    freePreview: false,
  },
  {
    id: "diag-tiu-03",
    order: 8,
    subtest: "TIU",
    topic: "Perbandingan Kuantitatif 3 Data",
    badge674: "Baru 674/2026",
    question_text:
      "Diketahui bilangan real x memenuhi pertidaksamaan -1 < x < 0. Didefinisikan tiga besaran berikut:\n• P = x²\n• Q = x³\n• R = 1/x\nHubungan urutan yang SELALU BENAR untuk semua nilai x pada interval tersebut adalah...",
    options: [
      { key: "A", text: "P > Q > R" },
      { key: "B", text: "P > R > Q" },
      { key: "C", text: "Q > P > R" },
      { key: "D", text: "R > Q > P" },
      { key: "E", text: "Hubungan antara P, Q, dan R tidak dapat ditentukan" },
    ],
    answer_key: { A: 5, B: 0, C: 0, D: 0, E: 0 },
    explanation:
      "[KONSEP] Perbandingan Kuantitatif 3 Data (P-Q-R) adalah format baru KepmenPANRB 674/2026 yang menguji kepekaan terhadap sifat bilangan pecahan negatif (`-1 < x < 0`).\n[CEPAT] Ambil 1 titik uji di tengah interval, misal `x = -1/2`: `P = (-1/2)² = +0,25`; `Q = (-1/2)³ = -0,125`; `R = 1/(-1/2) = -2`. Langsung terlihat `0,25 > -0,125 > -2` → `P > Q > R`!\n[LANGKAH] 1. Karena `x ≠ 0`, maka `P = x² > 0` (selalu positif). 2. Karena `-1 < x < 0`, pangkat ganjil tetap di antara `-1` dan `0`, sehingga `-1 < Q = x³ < 0`. 3. Karena `-1 < x < 0`, kebalikannya `R = 1/x < -1`. 4. Urutan mutlak untuk seluruh interval: `R < -1 < Q < 0 < P`, yaitu `P > Q > R` (Opsi A).\n[JEBAKAN] Opsi B dan E sangat sering dipilih peserta yang lupa bahwa membagi 1 dengan pecahan negatif kecil (misal `-0,5` atau `-0,1`) menghasilkan angka negatif BESAR (`-2` atau `-10`), sehingga `R` justru paling kecil!\n[TIPS] Untuk soal pertidaksamaan 3 data (P-Q-R), selalu uji 2 titik (dekat batas kiri dan kanan, misal `-0,9` dan `-0,1`) untuk memastikan urutannya tidak berubah.",
    freePreview: true,
  },
  {
    id: "diag-tiu-04",
    order: 9,
    subtest: "TIU",
    topic: "Deret Angka Tingkat Lanjut",
    question_text:
      "Tentukan angka yang tepat untuk melengkapi pola deret bertingkat berikut:\n3, 7, 14, 26, 45, 73, ...",
    options: [
      { key: "A", text: "101" },
      { key: "B", text: "108" },
      { key: "C", text: "110" },
      { key: "D", text: "112" },
      { key: "E", text: "116" },
    ],
    answer_key: { A: 0, B: 0, C: 0, D: 5, E: 0 },
    explanation:
      "[KONSEP] Deret bertingkat 3 memiliki selisih tingkat pertama yang belum konstan, tetapi selisih tingkat keduanya membentuk barisan aritmetika teratur (beda tingkat ke-3 konstan).\n[CEPAT] Cari beda 2 lapis: Beda Lapis 1 = `+4, +7, +12, +19, +28` → Beda Lapis 2 = `+3, +5, +7, +9` (ganjil naik +2) → berikutnya `+11` → `28 + 11 = 39` → `73 + 39 = 112`!\n[LANGKAH] 1. Hitung selisih suku berdekatan: `7-3=4`, `14-7=7`, `26-14=12`, `45-26=19`, `73-45=28`. 2. Hitung selisih dari selisih: `7-4=3`, `12-7=5`, `19-12=7`, `28-19=9`. 3. Pola lapis 2 adalah bilangan ganjil berurutan (+2), maka angka berikutnya `9 + 2 = 11`. 4. Selisih lapis 1 berikutnya `28 + 11 = 39`. 5. Suku yang dicari: `73 + 39 = 112` (Opsi D).\n[JEBAKAN] Opsi A (`101 = 73 + 28`) adalah jebakan bagi peserta yang hanya mengulang selisih terakhir tanpa mencari pola lapis kedua.\n[TIPS] Jika deret naik mulus tanpa lonjakan eksponensial tapi selisih pertama tampak acak, langsung tulis selisih lapis ke-2 di bawahnya — 90% langsung terbongkar dalam 10 detik!",
    freePreview: false,
  },
  {
    id: "diag-tiu-05",
    order: 10,
    subtest: "TIU",
    topic: "Penalaran Analitis",
    question_text:
      "Lima peserta seleksi wawancara CPNS — Arif, Bima, Citra, Dinda, dan Eka — duduk berderet pada kursi nomor 1 sampai 5 dari kiri ke kanan dengan aturan:\n1) Bima duduk tepat di sebelah kanan Arif.\n2) Citra duduk tepat di kursi tengah.\n3) Eka tidak duduk di kursi paling kiri dan tidak bersebelahan dengan Citra.\nBerdasarkan aturan tersebut, siapakah yang PASTI duduk di kursi nomor 4?",
    options: [
      { key: "A", text: "Arif" },
      { key: "B", text: "Bima" },
      { key: "C", text: "Citra" },
      { key: "D", text: "Dinda" },
      { key: "E", text: "Eka" },
    ],
    answer_key: { A: 0, B: 0, C: 0, D: 5, E: 0 },
    explanation:
      "[KONSEP] Penalaran Analitis posisi linier diselesaikan paling cepat dengan mengunci syarat paling kaku (anchor) terlebih dahulu, lalu mencoret kursi terlarang.\n[CEPAT] Kunci tengah: Kursi 3 = Citra. Eka tak boleh di 1, 2, 4 → Eka PASTI di 5! Pasangan berurutan [Arif–Bima] hanya muat di [1–2] → Sisa Kursi 4 PASTI Dinda!\n[LANGKAH] 1. Buat 5 slot: `[1] [2] [3] [4] [5]`. 2. Aturan (2): `[3] = Citra`. 3. Aturan (3): Eka ≠ 1 (paling kiri) dan Eka ≠ 2, 4 (tetangga Citra) → maka `[5] = Eka`. 4. Sisa kursi kosong: 1, 2, dan 4. Aturan (1): Arif–Bima harus bersebelahan berurutan (Arif kiri, Bima kanan) → satu-satunya slot berdampingan adalah `[1] = Arif`, `[2] = Bima`. 5. Satu-satunya kursi tersisa `[4]` pasti ditempati **Dinda** (Opsi D).\n[JEBAKAN] Peserta yang terburu-buru sering menaruh Eka di kursi 4 karena lupa bahwa kursi 4 bersebelahan dengan Citra di kursi 3.\n[TIPS] Selalu gambar kotak `[1][2][3][4][5]` di Scratchpad/kertas buram — jangan dihitung di kepala saja agar 100% bebas slip!",
    freePreview: false,
  },

  // ===================== TKP (5 SOAL — SKALA 1–5 TIPIS, 674/2026) =====================
  {
    id: "diag-tkp-01",
    order: 11,
    subtest: "TKP",
    topic: "Teknologi Informasi & Etika AI (TIK)",
    badge674: "Baru 674/2026",
    question_text:
      "Atasan meminta Anda merangkum 40 halaman berkas aduan masyarakat yang memuat NIK, nomor telepon, dan riwayat kesehatan pelapor dalam waktu 1 jam. Seorang rekan menyarankan mengunggah file PDF mentah tersebut ke layanan AI generatif publik gratis agar ringkasannya selesai dalam 2 menit. Sikap paling tepat yang Anda ambil adalah...",
    options: [
      {
        key: "A",
        text: "Mengikuti saran rekan karena mengejar tenggat 1 jam dari atasan adalah prioritas utama agar pelayanan masyarakat tidak terhambat.",
      },
      {
        key: "B",
        text: "Menolak menggunakan AI sama sekali, lalu mengerjakan ringkasan manual walaupun kemungkinan besar melewati batas waktu 1 jam.",
      },
      {
        key: "C",
        text: "Melakukan anonimisasi/penghapusan seluruh data pribadi (NIK, nomor telepon, nama) terlebih dahulu sebelum memanfaatkan alat bantu yang diizinkan SOP instansi, lalu memverifikasi ulang akurasinya sebelum diserahkan.",
      },
      {
        key: "D",
        text: "Meminta izin lisan kepada atasan untuk mengunggah berkas mentah ke AI publik dengan mencentang opsi agar riwayat obrolan tidak disimpan.",
      },
      {
        key: "E",
        text: "Menyarankan rekan saja yang mengunggah file tersebut memakai akun pribadinya agar akun kantor tidak tercatat dalam sistem.",
      },
    ],
    answer_key: { A: 2, B: 4, C: 5, D: 3, E: 1 },
    explanation:
      "[KONSEP] Kisi-kisi TKP KepmenPANRB 674/2026 menekankan Adaptasi TIK yang aman: cakap memanfaatkan teknologi (SPBE/AI) SEKALIGUS patuh UU Perlindungan Data Pribadi (UU PDP No. 27/2022).\n[CEPAT] Rumus Poin 5 TIK 674/2026 = Adaptif Teknologi + Patuh Keamanan Data/UU PDP + Verifikasi Manual!\n[LANGKAH] Peringkat skor 5 → 1:\n• C (5 poin): Solutif dan patuh hukum — melakukan anonimisasi data pribadi terlebih dahulu, memakai alat sesuai SOP, tetap cepat selesai, dan diverifikasi ulang.\n• B (4 poin): Punya kesadaran keamanan data tinggi, tetapi kaku terhadap teknologi sehingga berisiko melanggar tenggat layanan.\n• D (3 poin): Ada itikad meminta izin, tetapi tetap melanggar prinsip keamanan data karena berkas mentah berisi NIK/kesehatan (data spesifik UU PDP) tetap dikirim ke server publik.\n• A (2 poin): Mengorbankan kerahasiaan data warga demi kecepatan.\n• E (1 poin): Melempar tanggung jawab pelanggaran data ke rekan kerja.\n[JEBAKAN] Beda C (5) vs B (4) sangat tipis! Banyak peserta memilih B karena merasa anti-AI paling aman, padahal TKP TIK menghargai inovasi yang terukur & aman (C).\n[TIPS] Pada soal TKP AI/SPBE, jangan pilih 'tolak teknologi mentah-mentah' (biasanya poin 4) dan jangan pilih 'pakai sembarangan tanpa proteksi data' (poin 2).",
    freePreview: true,
  },
  {
    id: "diag-tkp-02",
    order: 12,
    subtest: "TKP",
    topic: "Pelayanan Publik",
    question_text:
      "Saat sistem antrean daring di Mal Pelayanan Publik mengalami gangguan server selama 20 menit, seorang ibu lansia yang datang dari desa terpencil mulai menangis karena khawatir berkasnya ditolak dan ia tidak punya ongkos untuk kembali besok. Sementara itu, antrean di belakangnya mulai ricuh. Tindakan Anda sebagai petugas loket adalah...",
    options: [
      {
        key: "A",
        text: "Meminta ibu tersebut menunggu tenang di kursi sampai server pulih sambil menjelaskan bahwa gangguan berasal dari pusat, bukan kesalahan petugas.",
      },
      {
        key: "B",
        text: "Menenangkan ibu tersebut dan segera memproses berkasnya mendahului antrean lain tanpa memberi penjelasan ke pengunjung lain agar tidak makin ramai.",
      },
      {
        key: "C",
        text: "Mengumumkan status gangguan dan estimasi pemulihan secara transparan kepada seluruh antrean, langsung mengaktifkan pencatatan manual sementara sesuai SOP kontingensi, serta mendampingi verifikasi berkas ibu lansia pada jalur prioritas kelompok rentan.",
      },
      {
        key: "D",
        text: "Meminta satuan pengamanan menertibkan antrean yang ricuh terlebih dahulu lalu menutup loket sementara sampai jaringan normal kembali.",
      },
      {
        key: "E",
        text: "Menyarankan ibu tersebut menitipkan berkas kepada calo atau petugas keamanan agar bisa diurus besok pagi tanpa harus bolak-balik.",
      },
    ],
    answer_key: { A: 3, B: 4, C: 5, D: 2, E: 1 },
    explanation:
      "[KONSEP] Pelayanan Publik BerAKHLAK (Berorientasi Pelayanan) menuntut 3 hal sekaligus saat krisis: transparansi komunikasi, solusi kontingensi agar layanan tidak berhenti, dan keberpihakan prosedural pada kelompok rentan (lansia/disabilitas).\n[CEPAT] Poin 5 = Transparan ke semua antrean + Aktifkan SOP cadangan + Jalur prioritas lansia secara tertib.\n[LANGKAH] Peringkat skor 5 → 1:\n• C (5 poin): Menjawab krisis secara menyeluruh — meredam kericuhan lewat transparansi, menjaga layanan tetap jalan via pencatatan manual, dan melayani lansia lewat jalur prioritas resmi.\n• B (4 poin): Empati tinggi pada lansia, tetapi berisiko memicu konflik baru karena tidak memberi penjelasan transparan ke antrean lain.\n• A (3 poin): Sopan namun pasif (hanya menyuruh menunggu tanpa solusi kontingensi).\n• D (2 poin): Menutup loket justru memperparah kekecewaan publik.\n• E (1 poin): Melanggar integritas dengan menyarankan calo/penitipan tak resmi.\n[JEBAKAN] Opsi B terlihat sangat heroik, namun tanpa komunikasi transparan ke publik di belakangnya, ia hanya mendapat 4 poin.\n[TIPS] Di soal Pelayanan Publik, pilih opsi yang 'solutif + komunikatif + adil sesuai SOP', bukan sekadar berempati sepihak.",
    freePreview: true,
  },
  {
    id: "diag-tkp-03",
    order: 13,
    subtest: "TKP",
    topic: "Jejaring Kerja",
    question_text:
      "Anda ditunjuk memimpin proyek integrasi data lintas tiga instansi. Di tengah jalan, perwakilan Instansi B enggan membagikan skema data karena khawatir tanggung jawab kerjanya bertambah dan merasa proyek ini hanya menguntungkan instansi Anda. Langkah kolaboratif terbaik yang Anda lakukan adalah...",
    options: [
      {
        key: "A",
        text: "Langsung melaporkan keengganan Instansi B ke pimpinan tertinggi agar mereka mendapat teguran administratif dan terpaksa bekerja sama.",
      },
      {
        key: "B",
        text: "Mengajak perwakilan Instansi B berdialog untuk memetakan kekhawatiran beban kerja mereka, menunjukkan manfaat langsung integrasi bagi efisiensi tugas mereka, serta menyepakati pembagian peran dan SOP berbagi data secara tertulis bersama.",
      },
      {
        key: "C",
        text: "Tetap melanjutkan integrasi hanya dengan Instansi A dan C sambil menunggu Instansi B berubah pikiran suatu saat nanti.",
      },
      {
        key: "D",
        text: "Mengambil alih seluruh pekerjaan teknis Instansi B agar mereka tidak merasa terbebani asalkan mereka mau menandatangani berita acara.",
      },
      {
        key: "E",
        text: "Menghargai penolakan Instansi B dan mengusulkan pembatalan proyek integrasi lintas instansi agar tidak menimbulkan ketegangan.",
      },
    ],
    answer_key: { A: 2, B: 5, C: 3, D: 4, E: 1 },
    explanation:
      "[KONSEP] Jejaring Kerja (Kolaboratif dalam BerAKHLAK) menekankan win-win solution, menghilangkan ego sektoral lewat komunikasi empatik, dan kejelasan pembagian peran.\n[CEPAT] Poin 5 = Dialog menyentuh kepentingan bersama (win-win) + kesepakatan peran yang adil.\n[LANGKAH] Peringkat skor 5 → 1:\n• B (5 poin): Mengatasi akar resistensi (takut beban kerja) dengan dialog, framing manfaat bersama, dan pembagian peran tertulis yang adil.\n• D (4 poin): Menunjukkan niat baik agar proyek jalan, tetapi tidak sehat dalam jangka panjang karena menghilangkan rasa kepemilikan mitra.\n• C (3 poin): Mengabaikan satu mitra kunci membuat integrasi pincang.\n• A (2 poin): Eskalasi represif terlalu dini merusak kepercayaan jejaring kerja.\n• E (1 poin): Menyerah dan membatalkan tujuan bersama.\n[JEBAKAN] Opsi D tampak 'mengalah demi tim', tapi dalam standar Jejaring Kerja ASN, kolaborasi sejati adalah berbagi peran secara adil (B), bukan mengambil alih semua beban sendirian.\n[TIPS] Cari kata kunci 'manfaat bersama', 'dialog', dan 'pembagian peran jelas' untuk mengunci Poin 5 Jejaring Kerja.",
    freePreview: false,
  },
  {
    id: "diag-tkp-04",
    order: 14,
    subtest: "TKP",
    topic: "Sosial Budaya",
    question_text:
      "Anda ditempatkan sebagai ASN baru di daerah yang mayoritas masyarakatnya sangat menjunjung tinggi peran tokoh adat sebelum menerima program pemerintah. Program vaksinasi dan layanan administrasi dari pusat sempat sepi peminat karena warga merasa sosialisasi hanya datang dari 'orang luar'. Langkah paling tepat yang Anda ambil adalah...",
    options: [
      {
        key: "A",
        text: "Menjalankan sosialisasi sesuai brosur standar dari pusat saja karena seluruh warga negara wajib mengikuti program nasional tanpa perlakuan khusus.",
      },
      {
        key: "B",
        text: "Melibatkan tokoh adat sejak tahap perencanaan komunikasi, mendengarkan masukan kearifan lokal tanpa mengurangi substansi standar medis/hukum, serta menyampaikan sosialisasi bersama tokoh setempat menggunakan bahasa yang ramah warga.",
      },
      {
        key: "C",
        text: "Menunda seluruh pelaksanaan program sampai tokoh adat meminta sendiri kepada kantor dinas untuk datang ke desa mereka.",
      },
      {
        key: "D",
        text: "Memberikan bantuan sembako kepada warga yang datang agar partisipasi cepat naik tanpa perlu berdiskusi panjang dengan tokoh adat.",
      },
      {
        key: "E",
        text: "Meminta bantuan aparat keamanan untuk mewajibkan setiap kepala keluarga hadir di balai desa agar target angka tercapai.",
      },
    ],
    answer_key: { A: 3, B: 5, C: 2, D: 4, E: 1 },
    explanation:
      "[KONSEP] Sosial Budaya (Harmonis & Adaptif) menguji kemampuan ASN menghormati kearifan lokal sebagai jembatan keberhasilan kebijakan publik, tanpa mengorbankan standar hukum/kesehatan.\n[CEPAT] Poin 5 = Rangkul tokoh adat sejak awal + adaptasi komunikasi lokal + tetap jaga standar program!\n[LANGKAH] Peringkat skor 5 → 1:\n• B (5 poin): Pendekatan kultural partisipatif yang menghormati kearifan lokal sekaligus menjaga substansi program.\n• D (4 poin): Ada inisiatif menarik minat warga, namun transaksional dan melewatkan pembangunan kepercayaan sosial jangka panjang.\n• A (3 poin): Patuh prosedur pusat tapi kaku/kurang peka konteks budaya setempat.\n• C (2 poin): Pasif dan menghambat pelayanan hak dasar warga.\n• E (1 poin): Pendekatan koersif yang memicu penolakan budaya.\n[JEBAKAN] Opsi A sering dikira benar karena memakai kata 'standar pusat', padahal aspek Sosial Budaya menilai keluwesan beradaptasi di masyarakat majemuk.\n[TIPS] Di soal Sosial Budaya, selalu kombinasikan 'penghormatan kearifan lokal' + 'kolaborasi tokoh masyarakat' + 'tetap dalam koridor aturan negara'.",
    freePreview: false,
  },
  {
    id: "diag-tkp-05",
    order: 15,
    subtest: "TKP",
    topic: "Anti-Radikalisme",
    question_text:
      "Di grup obrolan non-formal pegawai unit kerja, seorang rekan senior mulai rutin mengirim tautan kajian yang terang-terangan menyebut sistem pemerintahan Pancasila haram dipatuhi dan mengajak rekan lain menolak ikut upacara bendera. Beberapa pegawai muda mulai ikut menyukai pesan tersebut. Sikap Anda yang paling tepat adalah...",
    options: [
      {
        key: "A",
        text: "Diam saja dan langsung keluar dari grup agar tidak ikut terseret masalah maupun menyinggung rekan senior.",
      },
      {
        key: "B",
        text: "Membalas keras di grup dengan mencaci maki rekan senior tersebut agar semua pegawai muda takut dan langsung berhenti menyukainya.",
      },
      {
        key: "C",
        text: "Menyampaikan pengingat yang sejuk, objektif, dan tegas di grup mengenai sumpah/kode etik ASN setia pada Pancasila dan NKRI, mendokumentasikan bukti, lalu melaporkannya melalui kanal pembinaan resmi atasan/unit kepatuhan internal.",
      },
      {
        key: "D",
        text: "Menegur rekan senior secara pribadi lewat pesan singkat sambil berharap ia sadar sendiri tanpa perlu melapor ke unit pembinaan.",
      },
      {
        key: "E",
        text: "Menghormati unggahan tersebut sebagai bentuk kebebasan berpendapat pribadi di luar jam kerja dinas.",
      },
    ],
    answer_key: { A: 2, B: 3, C: 5, D: 4, E: 1 },
    explanation:
      "[KONSEP] Anti-Radikalisme ASN menuntut ketegasan ideologis (setia pada Pancasila, UUD 1945, NKRI), kontra-narasi yang sejuk/bermartabat, serta pelaporan berjenjang lewat mekanisme pembinaan resmi agar paparan tidak meluas ke pegawai muda.\n[CEPAT] Poin 5 = Tegas & sejuk meluruskan di ruang grup + kumpulkan bukti + lapor kanal pembinaan resmi!\n[LANGKAH] Peringkat skor 5 → 1:\n• C (5 poin): Melindungi pegawai muda dengan pelurusan yang sejuk namun tegas sekaligus menjalankan mekanisme deteksi dini & pembinaan resmi instansi.\n• D (4 poin): Punya keberanian menegur pribadi, tetapi tidak menutup risiko paparan berlanjut ke pegawai muda karena tidak ada pembinaan institusional.\n• B (3 poin): Tegas menolak paham radikal, namun cara mencaci justru memicu polarisasi dan tidak profesional.\n• A (2 poin): Pembiaran pasif terhadap pelanggaran sumpah ASN.\n• E (1 poin): Menormalisasi paham anti-Pancasila di lingkungan ASN.\n[JEBAKAN] Selisih C (5) vs D (4) sangat tipis! Pada kasus ajakan terbuka menolak Pancasila di lingkungan ASN, teguran pribadi saja belum cukup — perlu pembinaan resmi instansi.\n[TIPS] Formula Poin 5 Anti-Radikalisme: Tolak tegas dengan santun + Edukasi moderasi/kode etik + Lapor jalur pembinaan resmi.",
    freePreview: false,
  },
];

export function getPublicDiagnosticQuestions(): DiagnosticQuestionPublic[] {
  return DIAGNOSTIC_BANK.map((q) => ({
    id: q.id,
    order: q.order,
    subtest: q.subtest,
    topic: q.topic,
    badge674: q.badge674,
    question_text: q.question_text,
    options: q.options,
  }));
}

export function gradeDiagnosticSubmission(
  answers: Record<string, OptionKey | null | undefined>,
  isUnlockedFull: boolean
): DiagnosticGradeResult {
  let rawTwk = 0;
  let rawTiu = 0;
  let rawTkp = 0;
  let answeredCount = 0;
  let unlockedCount = 0;
  let lockedCount = 0;

  const review: DiagnosticReviewItem[] = DIAGNOSTIC_BANK.map((q) => {
    const picked = answers[q.id] ?? null;
    const validPicked =
      picked && ["A", "B", "C", "D", "E"].includes(picked) ? picked : null;
    if (validPicked) answeredCount++;

    const pts = validPicked ? Number(q.answer_key[validPicked] ?? 0) : 0;
    if (q.subtest === "TWK") rawTwk += pts;
    else if (q.subtest === "TIU") rawTiu += pts;
    else rawTkp += pts;

    const unlocked = isUnlockedFull || q.freePreview;
    if (unlocked) unlockedCount++;
    else lockedCount++;

    return {
      id: q.id,
      order: q.order,
      subtest: q.subtest,
      topic: q.topic,
      badge674: q.badge674,
      question_text: q.question_text,
      options: q.options,
      selectedKey: validPicked,
      earnedPoints: pts,
      locked: !unlocked,
      ...(unlocked
        ? {
            answer_key: q.answer_key,
            explanation: q.explanation,
          }
        : {}),
    };
  });

  // Skalakan 5 soal/subtes ke standar resmi BKN: TWK 30 (150), TIU 35 (175), TKP 45 (225)
  const projTwk = Math.round((rawTwk / 25) * 150);
  const projTiu = Math.round((rawTiu / 25) * 175);
  const projTkp = Math.round((rawTkp / 25) * 225);
  const projTotal = projTwk + projTiu + projTkp;

  const passedPgProjection =
    projTwk >= siteConfig.skdDefaults.composition.TWK.passingGrade &&
    projTiu >= siteConfig.skdDefaults.composition.TIU.passingGrade &&
    projTkp >= siteConfig.skdDefaults.composition.TKP.passingGrade;

  const gapToSafeZone = Math.max(0, siteConfig.safeZoneTargets.total - projTotal);

  const subtestRatios: Array<{ sub: SubtestType; ratio: number }> = [
    { sub: "TWK", ratio: rawTwk / 25 },
    { sub: "TIU", ratio: rawTiu / 25 },
    { sub: "TKP", ratio: rawTkp / 25 },
  ];
  subtestRatios.sort((a, b) => a.ratio - b.ratio);
  const weakestSubtest = subtestRatios[0]?.sub ?? "TIU";

  return {
    rawScores: { twk: rawTwk, tiu: rawTiu, tkp: rawTkp, total: rawTwk + rawTiu + rawTkp },
    projectedScores: { twk: projTwk, tiu: projTiu, tkp: projTkp, total: projTotal },
    passedPgProjection,
    gapToSafeZone,
    weakestSubtest,
    answeredCount,
    totalQuestions: DIAGNOSTIC_BANK.length,
    unlockedCount,
    lockedCount,
    review,
  };
}
