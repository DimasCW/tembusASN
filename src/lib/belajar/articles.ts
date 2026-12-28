import type { OptionKey, SubtestType } from "@/lib/types/database";

export interface BelajarQuizQuestion {
  id: string;
  question: string;
  options: Record<OptionKey, string>;
  correctKey: OptionKey;
  explanation: string;
}

export interface BelajarSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export interface BelajarFaq {
  question: string;
  answer: string;
}

export interface BelajarArticle {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  category: "Strategi" | SubtestType;
  readMinutes: number;
  publishedAt: string;
  updatedAt: string;
  keywords: string[];
  quickFormula: {
    label: string;
    formula: string;
    tip: string;
  };
  sections: BelajarSection[];
  quiz: BelajarQuizQuestion[];
  faqs: BelajarFaq[];
  drillHref: string;
  drillLabel: string;
}

export const BELAJAR_ARTICLES: BelajarArticle[] = [
  {
    slug: "kisi-kisi-passing-grade-skd-cpns-2027",
    title: "Kisi-Kisi & Passing Grade SKD CPNS 2026–2027 (KepmenPANRB 674/2026) + Target Skor Aman",
    shortTitle: "Kisi-Kisi & Passing Grade SKD (674/2026)",
    description:
      "Panduan resmi KepmenPANRB No. 674 Tahun 2026: Passing Grade Umum & Khusus, perubahan kisi-kisi TIU (Penalaran Induktif & Matriks) dan TKP (Adaptasi TIK), jadwal SKD 2–21 Feb 2027, serta strategi tembus Zona Aman 420+.",
    category: "Strategi",
    readMinutes: 7,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-25",
    keywords: [
      "kepmenpanrb 674 tahun 2026",
      "passing grade cpns 2026 2027",
      "kisi-kisi skd cpns 2027",
      "penalaran induktif matriks tiu",
      "nilai ambang batas skd bkn",
      "skor aman skd cpns",
    ],
    quickFormula: {
      label: "Rumus Manajemen Waktu 100 Menit (110 Soal)",
      formula: "TKP (35 mnt) → TIU (40 mnt) → TWK (20 mnt) + Review 5 mnt",
      tip: "Rata-rata jatah waktu per soal adalah 54 detik. Lewati soal hitung/bacaan panjang yang lewat 60 detik, tandai ragu-ragu, lalu kembali di menit akhir.",
    },
    sections: [
      {
        heading: "Struktur Resmi SKD CPNS (KepmenPANRB No. 674 Tahun 2026)",
        paragraphs: [
          "Berdasarkan Keputusan Menteri PANRB Nomor 674 Tahun 2026 (ditetapkan 20 November 2026), Seleksi Kompetensi Dasar (SKD) CPNS memakai sistem CAT BKN dengan total 110 butir soal dan durasi 100 menit (khusus disabilitas sensorik netra 130 menit). Sesuai Surat Kepala BKN No. 9002/B-KS.04.01/SD/K/2026, pelaksanaan SKD CPNS 2026–2027 dijadwalkan berlangsung pada 2–21 Februari 2027.",
        ],
        bullets: [
          "TWK (Tes Wawasan Kebangsaan): 30 soal — Benar +5, Salah 0 — Maksimal 150 — Passing Grade Umum: 65.",
          "TIU (Tes Inteligensia Umum): 35 soal — Benar +5, Salah 0 — Maksimal 175 — Passing Grade Umum: 80.",
          "TKP (Tes Karakteristik Pribadi): 45 soal — Skala poin 1 sampai 5 — Maksimal 225 — Passing Grade Umum: 166.",
          "Kebutuhan Khusus: Cumlaude & Diaspora (Total ≥ 311, TIU ≥ 85); Disabilitas & Putra/Putri Papua (Total ≥ 286, TIU ≥ 60); Olahragawan Berprestasi (mengikuti nilai terendah kelompoknya).",
        ],
      },
      {
        heading: "Kenapa Lulus Passing Grade (311) Saja Belum Cukup?",
        paragraphs: [
          "Banyak peserta kaget karena sudah lulus semua Passing Grade (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166), namun tetap gagal melaju ke tahap SKB. Penyebabnya adalah aturan perankingan 3× jumlah formasi per jabatan.",
          "Di instansi pusat maupun kementerian favorit, skor terendah yang masuk perankingan 3× formasi umumnya berada di kisaran 410 hingga 445. Karena itu di TembusASN, target latihan diarahkan ke Zona Aman ≥ 420.",
        ],
        bullets: [
          "Target Zona Aman TWK: ≥ 100 (minimal benar 20 dari 30 soal).",
          "Target Zona Aman TIU: ≥ 125 (minimal benar 25 dari 35 soal).",
          "Target Zona Aman TKP: ≥ 195 (rata-rata poin 4,33 per soal — wajib banyak dapat poin 5).",
        ],
        callout:
          "Kunci lolos perankingan ada di TIU & TKP: 1 soal TIU bernilai 5 poin pasti (objektif), sedangkan TKP menyumbang 41% bobot total skor SKD (225 dari 550 poin).",
      },
      {
        heading: "Pembaruan Penting Kisi-Kisi SKD di KepmenPANRB 674/2026",
        paragraphs: [
          "Dibandingkan tahun-tahun sebelumnya, KepmenPANRB Nomor 674 Tahun 2026 membawa penyesuaian substansial pada subtes TIU dan TKP agar selaras dengan tantangan birokrasi digital. Analogi Kata dan Ketidaksamaan Gambar resmi dihapus dan digantikan oleh Penalaran Induktif serta Penalaran Matriks.",
        ],
        bullets: [
          "TWK HOTS: Nasionalisme, Integritas, Bela Negara, Empat Konsensus Kebangsaan (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), dan Bahasa Negara.",
          "TIU Terbaru (674/2026): Silogisme, Penalaran Induktif (baru!), Penalaran Analitis, Berhitung, Deret Angka, Perbandingan Kuantitatif 2–3 Data (diperluas!), Soal Cerita, serta Figural: Analogi Gambar, Serial, dan Penalaran Matriks (baru!).",
          "TKP BerAKHLAK + Adaptasi TIK (674/2026): Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Profesionalisme, Anti Radikalisme, dan penekanan khusus Adaptasi Perkembangan TIK (SPBE/INA Digital, etika AI, mitigasi phishing/deepfake & perlindungan data pribadi).",
        ],
      },
    ],
    quiz: [
      {
        id: "pg-1",
        question:
          "Seorang peserta CPNS formasi Umum meraih skor TWK 95, TIU 130, dan TKP 164 (Total 389). Bagaimana status kelulusan ambang batas (Passing Grade) peserta tersebut?",
        options: {
          A: "Lulus Passing Grade karena total skor 389 jauh di atas 311",
          B: "Lulus bersyarat dengan mempertimbangkan nilai TIU yang tinggi",
          C: "Tidak Lulus Passing Grade karena skor TKP di bawah ambang batas 166",
          D: "Tetap lolos ke SKB jika masuk 3× formasi di instansinya",
          E: "Lulus Passing Grade karena rata-rata ketiga subtes sudah tinggi",
        },
        correctKey: "C",
        explanation:
          "Syarat lulus Passing Grade bersifat mutlak di SETIAP subtes (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166). Meskipun total skor 389 tinggi, TKP 164 kurang 2 poin dari batas 166 sehingga langsung gugur.",
      },
      {
        id: "pg-2",
        question:
          "Jika durasi ujian CAT BKN adalah 100 menit untuk 110 soal, berapa rata-rata alokasi waktu ideal per soal agar tidak kehabisan waktu di 20 nomor terakhir?",
        options: {
          A: "30 detik per soal",
          B: "45 detik per soal",
          C: "54 detik per soal",
          D: "75 detik per soal",
          E: "90 detik per soal",
        },
        correctKey: "C",
        explanation:
          "100 menit = 6.000 detik. Dibagi 110 soal menghasilkan 54,54 detik per soal. Oleh karena itu, jika 1 soal memakan lebih dari 75 detik, segera tandai ragu-ragu dan lanjut ke soal berikutnya.",
      },
      {
        id: "pg-3",
        question:
          "Untuk mengamankan posisi Zona Aman ≥ 420 (TWK 100, TIU 125, TKP 195), minimal berapa soal TIU yang harus dijawab benar dari total 35 soal TIU?",
        options: {
          A: "16 soal",
          B: "20 soal",
          C: "22 soal",
          D: "25 soal",
          E: "30 soal",
        },
        correctKey: "D",
        explanation:
          "Setiap jawaban benar TIU bernilai 5 poin. Untuk mencapai skor 125, kamu perlu menjawab benar 125 ÷ 5 = 25 soal dari 35 soal (akurasi ~71%).",
      },
    ],
    faqs: [
      {
        question: "Apakah Passing Grade SKD CPNS 2026–2027 berbeda untuk formasi Cumlaude & Disabilitas?",
        answer:
          "Ya. Berdasarkan KepmenPANRB No. 674 Tahun 2026, Cumlaude & Diaspora mensyaratkan total minimal 311 dan TIU minimal 85, sedangkan Penyandang Disabilitas & Putra/Putri Papua mensyaratkan total minimal 286 dan TIU minimal 60 (dengan tambahan durasi 130 menit khusus disabilitas sensorik netra).",
      },
      {
        question: "Apakah nilai SKD CPNS 2024 masih bisa dipakai ulang di CPNS 2026–2027?",
        answer:
          "KepmenPANRB No. 674 Tahun 2026 tetap memuat koridor opsi pemanfaatan nilai SKD 2024 bagi pelamar yang memenuhi syarat administratif (seperti jenjang pendidikan sama dan melampaui ambang batas jenis kebutuhan yang dilamar). Cek ketentuan final di akun SSCASN masing-masing.",
      },
      {
        question: "Lebih baik mengerjakan TKP, TIU, atau TWK terlebih dahulu?",
        answer:
          "Mayoritas peraih skor 430+ mengerjakan TKP dulu (saat mata masih segar membaca narasi panjang, target 35 menit), lanjut TIU (40 menit), dan tutup dengan TWK (20 menit) + 5 menit cek soal ragu-ragu.",
      },
    ],
    drillHref: "/dashboard/packages",
    drillLabel: "Uji Skor Awalmu di Paket Super HOTS #01 Gratis",
  },
  {
    slug: "trik-tiu-figural-cpns",
    title: "Trik Cepat TIU Figural CPNS 2026–2027: Penalaran Matriks, Analogi Gambar & Serial",
    shortTitle: "Trik TIU Figural (Matriks, Analogi & Serial)",
    description:
      "Sesuai KepmenPANRB 674/2026, fokus Figural terbaru bergeser ke Penalaran Matriks, Analogi Gambar, dan Serial. Kuasai jurus 1-elemen agar menjawab di bawah 25 detik.",
    category: "TIU",
    readMinutes: 5,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-25",
    keywords: [
      "penalaran matriks figural cpns",
      "trik tiu figural cpns",
      "soal gambar cpns 2027",
      "pola rotasi figural tiu",
      "figural serial cpns",
      "kepmenpanrb 674 2026 figural",
    ],
    quickFormula: {
      label: "Jembatan Ingat: Metode 1-Elemen (RO-CER-JU-WAR)",
      formula: "Cek 1 bagian dulu: ROtasi → CERmin → JUmlah sisi → WARna/arsiran",
      tip: "Jangan menatap seluruh gambar sekaligus! Pilih 1 titik patokan (misal panah kecil atau titik hitam), lacak geraknya, lalu langsung eliminasi 3 opsi yang salah.",
    },
    sections: [
      {
        heading: "3 Fokus Utama TIU Figural Terbaru (KepmenPANRB 674/2026)",
        paragraphs: [
          "Soal TIU Figural menyumbang 8 hingga 10 nomor (40–50 poin!). Sesuai pembaruan KepmenPANRB No. 674 Tahun 2026, tipe Ketidaksamaan Gambar resmi dihapus dan digantikan oleh Penalaran Matriks (Matrix Reasoning) di samping Analogi Gambar dan Serial.",
        ],
        bullets: [
          "Penalaran Matriks 3×3 (Materi Baru 674/2026!): Cek aturan per baris (kiri→kanan) atau per kolom (atas→bawah), sering memakai logika XOR (elemen yang muncul dua kali hilang, yang muncul sekali bertahan), pergeseran posisi, atau penjumlahan sisi.",
          "Analogi Figural (A : B = C : ?): Identifikasi perubahan dari gambar 1 ke gambar 2 (rotasi 90° CW/CCW, pencerminan horizontal/vertikal, tukar warna hitam-putih, atau tukar ukuran luar-dalam).",
          "Serial Figural (Deret Gambar): Lacak pola loncatan sudut (misal +45°, +90°, +135° tiap langkah) atau pola selang-seling (ganjil ikut ganjil, genap ikut genap).",
          "Catatan Orientasi Rotasi vs Cerminan: Meski Ketidaksamaan Gambar tak lagi menjadi sub-tipe tersendiri, teknik membedakan rotasi vs cermin (flip) tetap sangat vital untuk menaklukkan pengecoh di Penalaran Matriks & Analogi Gambar!",
        ],
      },
      {
        heading: "Trik Membedakan Rotasi vs Pencerminan dalam 5 Detik",
        paragraphs: [
          "Jebakan nomor satu di soal Ketidaksamaan Figural adalah menyisipkan 1 gambar hasil cerminan (flip) di antara 4 gambar hasil rotasi biasa. Cara tercepat membongkarnya adalah teknik Arah Jarum Jam (Clock-Check).",
        ],
        bullets: [
          "Pilih dua komponen yang menempel (misal: titik hitam dan ujung panah).",
          "Pada gambar A, cek urutan dari titik hitam ke ujung panah: searah jarum jam (CW) atau berlawanan (CCW)?",
          "Rotasi seberapa pun (45°, 90°, 180°, 270°) TIDAK PERNAH mengubah orientasi CW/CCW.",
          "Pencerminan (Mirror/Flip) PASTI membalik orientasi CW menjadi CCW (atau sebaliknya). Itulah jawabannya!",
        ],
        callout:
          "Aturan Emas Figural: Rotasi menjaga orientasi kiri-kanan; Cerminan membalik orientasi kiri-kanan. Cek cukup 1 sudut patokan, selesai dalam 10 detik!",
      },
    ],
    quiz: [
      {
        id: "fig-1",
        question:
          "Pada soal Serial Figural, sebuah jarum panah menunjuk arah Utara (0°), lalu Timur Laut (45°), lalu Tenggara (135°), lalu Barat (270°). Ke arah mana panah menunjuk pada langkah ke-5?",
        options: {
          A: "Utara (0°)",
          B: "Timur (90°)",
          C: "Timur Laut (45°)",
          D: "Selatan (180°)",
          E: "Barat Daya (225°)",
        },
        correctKey: "B",
        explanation:
          "Selisih sudutnya bertingkat: +45° (0→45), +90° (45→135), +135° (135→270). Maka langkah berikutnya +180°: 270° + 180° = 450° ≡ 90° (Timur).",
      },
      {
        id: "fig-2",
        question:
          "Dalam soal Ketidaksamaan Gambar, keempat gambar huruf 'F' diputar 90°, 180°, dan 270° searah jarum jam, sementara satu gambar dicerminkan secara horizontal. Apa ciri khas pasti dari gambar yang berbeda?",
        options: {
          A: "Ukuran garisnya lebih pendek",
          B: "Posisi kakinya menghadap ke atas",
          C: "Orientasi cabang garis terhadap tiang utama terbalik (CW menjadi CCW)",
          D: "Posisinya berada di sudut bawah kotak",
          E: "Warnanya berubah dari hitam ke abu-abu",
        },
        correctKey: "C",
        explanation:
          "Rotasi murni tidak pernah mengubah orientasi searah/berlawanan jarum jam suatu bentuk asimetris seperti huruf 'F'. Hanya pencerminan (flip) yang membalik orientasi tersebut.",
      },
      {
        id: "fig-3",
        question:
          "Pada Matriks Figural 3×3 aturan XOR (gabung lalu hapus bagian yang sama): Kolom 1 berisi garis vertikal + horizontal (+), Kolom 2 berisi garis horizontal (−) + diagonal (/). Maka Kolom 3 berisi...",
        options: {
          A: "Garis vertikal (|) dan diagonal (/)",
          B: "Garis horizontal (−) saja",
          C: "Semua garis (|, −, /)",
          D: "Kotak kosong tanpa garis",
          E: "Garis diagonal ganda (×)",
        },
        correctKey: "A",
        explanation:
          "Pada logika XOR, elemen yang muncul di KEDUA gambar (garis horizontal −) saling menghilangkan. Yang tersisa adalah elemen unik: garis vertikal (|) dan diagonal (/).",
      },
    ],
    faqs: [
      {
        question: "Apa perubahan kisi-kisi TIU Figural di KepmenPANRB 674/2026?",
        answer:
          "Materi lama Ketidaksamaan Gambar resmi diganti dengan Penalaran Matriks (Matrix Reasoning), berdampingan dengan Analogi Gambar dan Serial. Di TembusASN tersedia 180 soal TIU Figural bergambar A–E termasuk Matriks 3×3 XOR siap latih.",
      },
      {
        question: "Berapa target waktu ideal mengerjakan 1 soal Figural?",
        answer:
          "Target idealnya 25–35 detik agar sisa waktunya bisa ditabung untuk soal Penalaran Analitis dan Soal Cerita Numerik yang lebih panjang.",
      },
    ],
    drillHref: "/dashboard/drilling?subtest=TIU&topic=figural&count=15",
    drillLabel: "Drilling 15 Soal TIU Figural Visual Sekarang",
  },
  {
    slug: "trik-silogisme-hots-cpns",
    title: "Trik Silogisme HOTS CPNS: Modus Ponens, Tollens, Ekuivalensi & Kuantor",
    shortTitle: "Trik Silogisme HOTS CPNS",
    description:
      "Anti salah tarik kesimpulan! Pelajari 4 hukum logika matematis yang dipakai BKN untuk merancang soal silogisme 2–3 premis dan jebakan kata 'Sebagian'.",
    category: "TIU",
    readMinutes: 5,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-24",
    keywords: [
      "trik silogisme cpns",
      "modus tollens tiu",
      "penarikan kesimpulan cpns 2027",
      "silogisme sebagian semua",
      "logika verbal tiu",
    ],
    quickFormula: {
      label: "4 Hukum Sakti Silogisme (Anti Terkecoh)",
      formula: "p → q ≡ ~q → ~p ≡ ~p ∨ q  |  Semua + Sebagian = Sebagian",
      tip: "Ingat: p → q TIDAK ekuivalen dengan q → p maupun ~p → ~q! Itu dua jebakan opsi paling sering di soal TIU BKN.",
    },
    sections: [
      {
        heading: "Aturan Mutlak Implikasi (Jika p, Maka q)",
        paragraphs: [
          "Hampir 70% soal silogisme HOTS CPNS dibangun dari pernyataan implikasi 'Jika p maka q' (p → q). Jangan gunakan perasaan sehari-hari; ubah kalimat ke simbol p dan q agar jawabannya 100% pasti.",
        ],
        bullets: [
          "Modus Ponens: (p → q) dan p benar ⟹ Kesimpulan SAH: q.",
          "Modus Tollens: (p → q) dan ~q (ingkaran q) benar ⟹ Kesimpulan SAH: ~p.",
          "Silogisme Berantai: (p → q) dan (q → r) ⟹ Kesimpulan SAH: p → r (atau kontraposisinya ~r → ~p).",
          "Ekuivalensi Disjungsi: (p → q) sama artinya dengan (~p atau q). Contoh: 'Jika hujan maka jalan licin' ≡ 'Tidak hujan atau jalan licin'.",
        ],
      },
      {
        heading: "Jebakan Kuantor: Semua vs Sebagian/Sementara",
        paragraphs: [
          "Ketika soal memakai kata 'Semua' dan 'Sebagian' (atau sinonimnya: sementara, beberapa, ada), ikuti hukum kuantor berikut:",
        ],
        bullets: [
          "Semua + Semua ⟹ Kesimpulan memakai 'Semua'.",
          "Semua + Sebagian ⟹ Kesimpulan WAJIB memakai 'Sebagian' (tidak boleh 'Semua').",
          "Sebagian + Sebagian ⟹ Umumnya TIDAK dapat ditarik kesimpulan pasti antar ujungnya.",
          "Ingkaran dari 'Semua A adalah B' adalah 'Ada/Sebagian A yang BUKAN B' (bukan 'Semua A bukan B'!).",
        ],
        callout:
          "Kata 'Sebagian' dalam logika matematika berarti 'minimal ada satu' — BUKAN berarti 'sisanya tidak'. Hati-hati terhadap opsi yang menambahkan asumsi di luar premis!",
      },
    ],
    quiz: [
      {
        id: "sil-1",
        question:
          "Premis 1: Jika peserta lolos SKD dan masuk 3× formasi, maka peserta berhak mengikuti SKB.\nPremis 2: Raka tidak berhak mengikuti SKB.\nKesimpulan yang paling tepat adalah...",
        options: {
          A: "Raka tidak lolos SKD dan tidak masuk 3× formasi",
          B: "Raka tidak lolos SKD atau tidak masuk 3× formasi",
          C: "Raka lolos SKD tetapi tidak masuk 3× formasi",
          D: "Raka tidak mendaftar formasi umum",
          E: "Tidak dapat ditarik kesimpulan",
        },
        correctKey: "B",
        explanation:
          "Bentuknya (A ∧ B) → C, diketahui ~C. Menurut Modus Tollens + Hukum De Morgan: ~(A ∧ B) ≡ ~A ∨ ~B. Jadi 'Raka tidak lolos SKD ATAU tidak masuk 3× formasi'. Kata 'atau' sangat krusial!",
      },
      {
        id: "sil-2",
        question:
          "Premis 1: Semua ASN wajib menjunjung tinggi netralitas.\nPremis 2: Sebagian warga kompleks Melati adalah ASN.\nKesimpulan yang sah adalah...",
        options: {
          A: "Semua warga kompleks Melati wajib menjunjung tinggi netralitas",
          B: "Sebagian warga kompleks Melati tidak menjunjung tinggi netralitas",
          C: "Sebagian warga kompleks Melati wajib menjunjung tinggi netralitas",
          D: "Semua yang menjunjung netralitas tinggal di kompleks Melati",
          E: "Sebagian ASN tidak tinggal di kompleks Melati",
        },
        correctKey: "C",
        explanation:
          "Premis 'Semua' + 'Sebagian' menghasilkan kesimpulan 'Sebagian'. Kita tidak boleh menyimpulkan tentang warga yang bukan ASN karena premis tidak memberi informasi tentang mereka.",
      },
      {
        id: "sil-3",
        question:
          "Pernyataan yang ekuivalen (bernilai sama) dengan kalimat 'Jika anggaran disetujui, maka proyek jembatan dibangun' adalah...",
        options: {
          A: "Jika proyek jembatan dibangun, maka anggaran disetujui",
          B: "Jika anggaran tidak disetujui, maka proyek jembatan tidak dibangun",
          C: "Anggaran tidak disetujui atau proyek jembatan dibangun",
          D: "Anggaran disetujui dan proyek jembatan tidak dibangun",
          E: "Jika proyek jembatan dibangun, maka anggaran tidak disetujui",
        },
        correctKey: "C",
        explanation:
          "Secara logika matematis, (p → q) ekuivalen dengan (~p ∨ q). Jadi 'Anggaran tidak disetujui ATAU proyek jembatan dibangun'. Opsi A (konvers) dan B (invers) tidak ekuivalen.",
      },
    ],
    faqs: [
      {
        question: "Kenapa ingkaran (A dan B) berubah jadi (~A atau ~B)?",
        answer:
          "Sesuai Hukum De Morgan: agar syarat gabungan 'A dan B' gagal terpenuhi, cukup salah satu saja yang tidak terpenuhi (bisa A gagal, B gagal, atau keduanya gagal). Itulah makna kata 'atau'.",
      },
    ],
    drillHref: "/dashboard/drilling?subtest=TIU&topic=silogisme&count=15",
    drillLabel: "Drilling 15 Soal Silogisme HOTS Sekarang",
  },
  {
    slug: "perbedaan-sila-2-dan-sila-5-pancasila",
    title: "Cara Membedakan Pengamalan Sila ke-2 dan Sila ke-5 Pancasila di TWK CPNS",
    shortTitle: "Bedakan Sila 2 vs Sila 5 Pancasila",
    description:
      "Sering tertukar antara Sila 2 (Kemanusiaan) dan Sila 5 (Keadilan Sosial) saat mengerjakan TWK HOTS? Ini rumus pembeda 3 detik berdasarkan subjek & sifat tindakannya.",
    category: "TWK",
    readMinutes: 5,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-24",
    keywords: [
      "perbedaan sila 2 dan sila 5 cpns",
      "pengamalan pancasila twk hots",
      "butir pancasila cpns 2027",
      "soal twk pilar negara",
      "trik cepat twk pancasila",
    ],
    quickFormula: {
      label: "Jembatan Ingat: Sila 2 = HARKAT (Rasa), Sila 5 = HAK & ADIL (Distribusi)",
      formula: "Sila 2: Empati, HAM, Martabat Individu  |  Sila 5: Keseimbangan Hak-Kewajiban, Ekonomi, Fasilitas Umum",
      tip: "Tanya ke soalnya: apakah fokusnya 'menolong/menghargai manusia tanpa diskriminasi' (Sila 2), atau 'adil membagi sumber daya, tidak boros, & jaga hak publik' (Sila 5)?",
    },
    sections: [
      {
        heading: "Mengapa Sila 2 dan Sila 5 Paling Sering Jadi Jebakan TWK?",
        paragraphs: [
          "Dalam soal TWK Pilar Negara bertipe studi kasus, pembuat soal sengaja mengangkat cerita bantuan sosial, perilaku di kantor, atau ketimpangan di masyarakat. Sekilas keduanya sama-sama terlihat 'peduli sesama', padahal titik tekannya berbeda tegas di 45 Butir Pancasila (TAP MPR No. I/MPR/2003).",
        ],
        bullets: [
          "Sila ke-2 (Kemanusiaan yang Adil dan Beradab): Fokus pada MARTABAT MANUSIA, kesetaraan derajat, empati personal, anti-bullying, anti-perundungan, donor darah, menolong korban bencana karena rasa kemanusiaan, dan berani membela kebenaran.",
          "Sila ke-5 (Keadilan Sosial bagi Seluruh Rakyat Indonesia): Fokus pada KESEIMBANGAN HAK & KEWAJIBAN sosial, distribusi ekonomi/kesejahteraan merata, hemat/tidak bergaya hidup mewah, kerja keras, menghargai karya orang lain (anti plagiarisme/bajakan), serta tidak merusak fasilitas umum.",
        ],
      },
      {
        heading: "Tabel Cepat Uji Kasus: Masuk Sila 2 atau Sila 5?",
        paragraphs: [
          "Gunakan perbandingan kata kunci konkret berikut saat membedah narasi panjang TWK:",
        ],
        bullets: [
          "Menolong lansia menyeberang jalan / menggalang donasi korban gempa ⟹ Sila ke-2 (empati & nilai kemanusiaan).",
          "Pemerintah membagikan subsidi tepat sasaran & membangun jalan desa tertinggal ⟹ Sila ke-5 (pemerataan keadilan sosial).",
          "Tidak membedakan pelayanan berdasarkan suku/status fisik ⟹ Sila ke-2 (persamaan derajat manusia).",
          "Mematuhi antrean loket & tidak menyerobot hak pengguna jalan (parkir di trotoar) ⟹ Sila ke-5 (menghormati hak orang lain di ruang publik).",
          "Menggunakan perangkat lunak orisinal / tidak membajak karya cipta ⟹ Sila ke-5 (menghargai hasil karya orang lain).",
        ],
        callout:
          "Bonus Anti-Tertukar Sila 3 vs Sila 2: Jika kasus menonjolkan 'cinta tanah air, bangga produk lokal, rela berkorban demi keutuhan NKRI, dan merawat persatuan antar-daerah' ⟹ itu pasti SILA KE-3!",
      },
    ],
    quiz: [
      {
        id: "twk-1",
        question:
          "Seorang ASN menolak memarkir kendaraan dinas di atas trotoar meskipun sedang terburu-buru karena menyadari trotoar adalah hak pejalan kaki. Sikap tersebut paling tepat mencerminkan pengamalan Pancasila...",
        options: {
          A: "Sila ke-1",
          B: "Sila ke-2",
          C: "Sila ke-3",
          D: "Sila ke-4",
          E: "Sila ke-5",
        },
        correctKey: "E",
        explanation:
          "Menjaga keseimbangan hak dan kewajiban serta tidak mengganggu hak orang lain di fasilitas umum merupakan butir kunci Sila ke-5 (Keadilan Sosial).",
      },
      {
        id: "twk-2",
        question:
          "Di sebuah kantor pelayanan, Dini tetap bersikap ramah, sabar, dan memperlakukan seorang warga penyandang disabilitas dengan penuh penghormatan setara warga lainnya. Nilai utama yang menonjol pada sikap Dini adalah...",
        options: {
          A: "Sila ke-1",
          B: "Sila ke-2",
          C: "Sila ke-3",
          D: "Sila ke-4",
          E: "Sila ke-5",
        },
        correctKey: "B",
        explanation:
          "Memperlakukan manusia sesuai harkat dan martabatnya serta mengakui persamaan derajat tanpa membedakan kondisi fisik adalah inti Sila ke-2 (Kemanusiaan yang Adil dan Beradab).",
      },
      {
        id: "twk-3",
        question:
          "Manakah di antara perilaku berikut yang termasuk pengamalan Sila ke-5 Pancasila?",
        options: {
          A: "Menghargai keputusan rapat walau usul pribadi ditolak",
          B: "Membeli produk UMKM dalam negeri untuk memperkuat ekonomi nasional",
          C: "Menghindari gaya hidup boros dan menghargai hak cipta karya orang lain",
          D: "Menghormati rekan kerja yang sedang menjalankan ibadah",
          E: "Menjadi relawan medis di daerah terdampak konflik kemanusiaan",
        },
        correctKey: "C",
        explanation:
          "Tidak bergaya hidup mewah/boros serta menghargai hasil karya orang lain tercantum eksplisit pada butir Sila ke-5. (Opsi A = Sila 4, B = Sila 3, D = Sila 1, E = Sila 2).",
      },
    ],
    faqs: [
      {
        question: "Bagaimana kalau di soal ada kasus 'bangga produk lokal' — masuk Sila 3 atau Sila 5?",
        answer:
          "Cek fokus kalimatnya: jika alasan utamanya 'cinta tanah air & rasa bangga sebagai bangsa Indonesia' ⟹ Sila ke-3. Jika fokus utamanya 'melindungi keadilan ekonomi & menghargai hasil karya pengrajin' ⟹ Sila ke-5.",
      },
    ],
    drillHref: "/dashboard/drilling?subtest=TWK&topic=pilar&count=15",
    drillLabel: "Drilling 15 Soal TWK Pilar Negara & Pancasila",
  },
  {
    slug: "rumus-cepat-numerik-deret-tiu",
    title: "Rumus Cepat Numerik & Deret TIU CPNS: Pecahan, Perbandingan & Kecepatan",
    shortTitle: "Rumus Cepat Numerik & Deret TIU",
    description:
      "Kumpulan rumus sakti berhitung cepat, tabel konversi pecahan istimewa, perbandingan senilai vs berbalik nilai, serta trik membongkar pola deret angka bertingkat.",
    category: "TIU",
    readMinutes: 6,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-24",
    keywords: [
      "rumus cepat tiu numerik cpns",
      "trik deret angka cpns 2027",
      "perbandingan berbalik nilai tiu",
      "pecahan istimewa cpns",
      "soal cerita kecepatan tiu",
    ],
    quickFormula: {
      label: "3 Rumus Numerik Wajib Hafal di Luar Kepala",
      formula: "J = K × W  |  Berbalik Nilai: A₁·B₁ = A₂·B₂  |  a² − b² = (a+b)(a−b)",
      tip: "Saat bertemu perkalian desimal aneh seperti 0,375 × 240 atau 33,33% × 96, ubah ke pecahan istimewa (3/8 × 240 = 90; 1/3 × 96 = 32) agar selesai dalam 5 detik!",
    },
    sections: [
      {
        heading: "Tabel Pecahan Istimewa (Wajib Hafal untuk Berhitung Cepat)",
        paragraphs: [
          "Pembuat soal TIU Numerik sengaja memilih angka-angka yang terlihat rumit dalam desimal/persen, padahal sangat cantik jika diubah ke pecahan sederhana:",
        ],
        bullets: [
          "1/8 = 0,125 (12,5%)  |  3/8 = 0,375 (37,5%)  |  5/8 = 0,625 (62,5%)  |  7/8 = 0,875 (87,5%).",
          "1/3 = 33,33%  |  2/3 = 66,67%  |  1/6 = 16,67%  |  5/6 = 83,33%.",
          "1/7 ≈ 14,28%  |  1/9 = 11,11%  |  1/11 = 9,09%  |  1/12 ≈ 8,33%.",
        ],
      },
      {
        heading: "Perbandingan Senilai vs Berbalik Nilai (Proyek & Pekerja)",
        paragraphs: [
          "Soal pekerja-hari hampir selalu muncul di setiap sesi CAT BKN. Gunakan logika sederhana sebelum menghitung:",
        ],
        bullets: [
          "Senilai (Makin banyak A, makin banyak B — misal jarak & bensin): A₁ / B₁ = A₂ / B₂.",
          "Berbalik Nilai (Makin banyak pekerja, makin CEPAT/SEDIKIT hari): Pekerja₁ × Hari₁ = Pekerja₂ × Hari₂.",
          "Kasus Proyek Terhenti: Hitung SISA hari normal dulu! Rumus cepat: Pekerja_awal × Sisa_hari_normal = Pekerja_baru × Sisa_hari_efektif.",
        ],
      },
      {
        heading: "4 Pola Utama Deret Angka TIU CPNS",
        paragraphs: [
          "Jika deret tidak terlihat polanya secara langsung, uji 4 pola ini secara berurutan dalam 15 detik:",
        ],
        bullets: [
          "Larik 1 (Bertingkat): Cek selisih antar suku bersebelahan; jika belum tetap, cek selisih tingkat ke-2.",
          "Larik 2 / Larik 3 (Loncat): Jika angka naik-turun tidak beraturan, hampir pasti itu deret loncat 1 (ganjil-genap) atau loncat 2!",
          "Fibonacci: Suku ke-n adalah penjumlahan 2 suku sebelumnya (misal 2, 3, 5, 8, 13, 21).",
          "Kuadrat/Kubik ± k: Kenali angka dekat kuadrat (1, 4, 9, 16, 25, 36, 49, 64, 81, 100) atau pangkat tiga (1, 8, 27, 64, 125).",
        ],
      },
    ],
    quiz: [
      {
        id: "num-1",
        question: "Hasil cepat dari 37,5% × 160 + 66,67% × 45 adalah...",
        options: {
          A: "75",
          B: "80",
          C: "90",
          D: "95",
          E: "105",
        },
        correctKey: "C",
        explanation:
          "Ubah ke pecahan istimewa: 37,5% = 3/8 dan 66,67% = 2/3. Maka (3/8 × 160) + (2/3 × 45) = 60 + 30 = 90.",
      },
      {
        id: "num-2",
        question:
          "Suatu proyek direncanakan selesai dalam 24 hari oleh 15 pekerja. Setelah dikerjakan 8 hari, proyek terhenti 4 hari. Agar proyek selesai tepat waktu, berapa TAMBAHAN pekerja yang diperlukan?",
        options: {
          A: "3 pekerja",
          B: "4 pekerja",
          C: "5 pekerja",
          D: "6 pekerja",
          E: "20 pekerja",
        },
        correctKey: "C",
        explanation:
          "Sisa hari normal = 24 − 8 = 16 hari. Sisa hari efektif = 16 − 4 = 12 hari. Maka 15 × 16 = P_baru × 12 ⟹ P_baru = 240 ÷ 12 = 20 pekerja. Tambahan pekerja = 20 − 15 = 5 pekerja! (Jangan terjebak opsi E!).",
      },
      {
        id: "num-3",
        question: "Tentukan dua angka selanjutnya dari deret: 4, 9, 8, 18, 12, 27, ..., ...",
        options: {
          A: "16 dan 36",
          B: "15 dan 36",
          C: "16 dan 32",
          D: "20 dan 36",
          E: "14 dan 35",
        },
        correctKey: "A",
        explanation:
          "Ini deret loncat 1 (2 larik). Larik ganjil: 4, 8, 12 (+4) ⟹ 16. Larik genap: 9, 18, 27 (+9) ⟹ 36. Jadi jawabannya 16 dan 36.",
      },
    ],
    faqs: [
      {
        question: "Bagaimana cara agar tidak tertipu pertanyaan 'Tambahan pekerja' vs 'Total pekerja'?",
        answer:
          "Selalu baca kalimat terakhir soal dua kali sebelum klik jawaban. Jika ada kata 'tambahan', WAJIB kurangi total pekerja baru dengan pekerja awal.",
      },
    ],
    drillHref: "/dashboard/drilling?subtest=TIU&topic=deret&count=15",
    drillLabel: "Drilling 15 Soal Deret & Numerik TIU Sekarang",
  },
  {
    slug: "cara-raih-poin-5-tkp-berakhlak",
    title: "Cara Raih Poin 5 di TKP CPNS 2027: Pola Core Values ASN BerAKHLAK",
    shortTitle: "Cara Raih Poin 5 TKP BerAKHLAK",
    description:
      "TKP menyumbang 225 poin (41% total skor SKD). Pelajari rumus membaca peran soal & kata kunci penentu poin 5 vs poin 4 di 6 aspek TKP resmi BKN.",
    category: "TKP",
    readMinutes: 5,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-24",
    keywords: [
      "cara dapat poin 5 tkp cpns",
      "trik tkp cpns 2027",
      "tkp berakhlak asn",
      "tkp anti radikalisme",
      "bedah skor tkp 5 4 3 2 1",
    ],
    quickFormula: {
      label: "Rumus Pilih Poin 5 TKP: SO-PRO-AKTIF",
      formula: "SOlutif nyata + PROsedural (taat SOP) + AKTIF (tanpa melimpahkan/menunda)",
      tip: "Poin 5 selalu punya AKSI KONKRET yang langsung menyelesaikan masalah sesuai aturan. Opsi yang sekadar 'menasihati', 'membiarkan', atau 'melapor tanpa solusi' biasanya hanya bernilai 2 atau 3.",
    },
    sections: [
      {
        heading: "6 Aspek TKP dan Kata Kunci Poin 5 Masing-Masing",
        paragraphs: [
          "Langkah pertama mengerjakan TKP dalam 35 detik adalah mengidentifikasi ASPEK apa yang sedang diuji dari soal cerita tersebut. Begitu aspeknya ketemu, jawaban poin 5 langsung terlihat terang:",
        ],
        bullets: [
          "Pelayanan Publik: Utamakan kepuasan & kemudahan masyarakat/pelanggan, cepat tanggap, ramah, transparan, dan tetap sesuai SOP (bukan pungli/jalan pintas ilegal).",
          "Jejaring Kerja: Terbuka membangun kolaborasi lintas divisi/instansi, menjaga komunikasi aktif, dan berbagi informasi produktif.",
          "Sosial Budaya: Menghormati keragaman adat/agama/bahasa, cepat beradaptasi di lingkungan baru, serta mengedepankan musyawarah & inklusivitas.",
          "Adaptasi & Etika TIK (Penguatan KepmenPANRB 674/2026): Antusias beradaptasi dengan ekosistem pemerintahan digital (SPBE / INA Digital), memanfaatkan AI secara etis & tetap memverifikasi akurasinya, mewaspadai kejahatan siber (phishing/deepfake), melindungi data pribadi warga, serta membantu rekan yang gagap teknologi.",
          "Profesionalisme: Fokus menuntaskan tanggung jawab tugas utama, menjaga integritas, objektif (tidak nepotisme/baper), dan tetap tenang saat krisis.",
          "Anti Radikalisme: Tegas menolak intoleransi/ekstremisme/hoaks pemecah belah, aktif mengedukasi dengan narasi kebangsaan yang sejuk, dan melapor ke jalur resmi bila menyangkut ancaman keamanan.",
        ],
      },
      {
        heading: "Cara Membedakan Opsi Poin 5 vs Poin 4 (Yang Sama-Sama Terlihat Baik)",
        paragraphs: [
          "Di soal TKP HOTS, biasanya ada 2 opsi yang keduanya terdengar sangat positif. Gunakan 3 filter pembeda ini untuk memilih poin 5:",
        ],
        bullets: [
          "Filter 1 — Aksi vs Wacana: Pilih opsi yang mengandung tindakan nyata terukur ('membantu mencarikan solusi / mendampingi langsung') dibanding sekadar 'menyarankan' atau 'mendengarkan saja'.",
          "Filter 2 — Kepentingan Publik/Instansi vs Pribadi: Jika terjadi benturan jadwal pribadi dan tugas mendesak pelayanan publik, poin 5 memprioritaskan tugas tanpa melanggar etika.",
          "Filter 3 — Anti Jalan Pintas: Opsi yang ramah tapi melanggar aturan/SOP (misal meloloskan berkas tak lengkap karena kasihan) nilainya rendah! Poin 5 selalu ramah SEKALIGUS taat aturan.",
        ],
        callout:
          "Target minimal TKP untuk Zona Aman 420 adalah 195 poin (rata-rata 4,33 dari 45 soal). Artinya dari 45 soal, minimal 20–25 soal wajib kena poin 5 dan sisanya poin 4!",
      },
    ],
    quiz: [
      {
        id: "tkp-1",
        question:
          "Instansi Anda baru menerapkan aplikasi pelaporan digital baru. Seorang rekan senior yang akan pensiun 2 tahun lagi mengeluh kesulitan dan berniat kembali memakai cara manual. Sikap Anda yang paling tepat adalah...",
        options: {
          A: "Membiarkannya memakai cara manual karena beliau sudah senior",
          B: "Melaporkannya kepada atasan agar segera diberi teguran resmi",
          C: "Menawarkan bantuan mendampingi beliau secara bertahap dengan bahasa sederhana hingga terbiasa menggunakan aplikasi",
          D: "Mengambil alih seluruh pekerjaan beliau agar laporan cepat selesai",
          E: "Menyarankannya membaca buku panduan aplikasi sendiri di rumah",
        },
        correctKey: "C",
        explanation:
          "Aspek TIK + Jejaring Kerja: Poin 5 adalah sikap aktif, kolaboratif, dan memberdayakan rekan agar sistem digital berjalan lancar tanpa mempermalukan atau mengambil alih tugasnya secara permanen.",
      },
      {
        id: "tkp-2",
        question:
          "Seorang warga marah-marah di loket karena berkas permohonannya ditolak akibat kurang 1 dokumen syarat wajib. Ia memaksa Anda tetap memprosesnya karena rumahnya jauh. Tindakan terbaik Anda adalah...",
        options: {
          A: "Tetap memprosesnya kali ini saja atas dasar kemanusiaan",
          B: "Memintanya pulang dengan nada tegas agar tidak mengganggu antrean lain",
          C: "Menenangkan warga dengan empati, menjelaskan syarat SOP secara sopan, serta memberi informasi cara melengkapi berkas via layanan daring/alternatif resmi yang tersedia",
          D: "Memanggil petugas keamanan agar warga tersebut segera keluar ruangan",
          E: "Menyuruhnya menemui kepala kantor secara langsung jika tidak puas",
        },
        correctKey: "C",
        explanation:
          "Aspek Pelayanan Publik + Profesionalisme: Poin 5 memadukan empati (menenangkan & ramah), kepatuhan SOP (tidak meloloskan berkas ilegal), dan solusi konkret (memberi opsi pelengkapan resmi).",
      },
      {
        id: "tkp-3",
        question:
          "Di grup WhatsApp rekan kerja, seseorang membagikan artikel provokatif yang mendiskreditkan kelompok agama tertentu dengan ajakan boikot. Sikap Anda adalah...",
        options: {
          A: "Diam saja dan keluar dari grup agar tidak ikut campur",
          B: "Ikut mengomentari dengan emosi agar pengirimnya jera",
          C: "Memverifikasi fakta, mengingatkan secara santun pentingnya toleransi serta etika bermedia sosial bagi ASN, dan melaporkan konten berbahaya melalui jalur resmi jika berlanjut",
          D: "Menyimpan tangkapan layar tanpa melakukan tindakan apa pun",
          E: "Meneruskan pesan tersebut ke grup lain untuk menanyakan kebenarannya",
        },
        correctKey: "C",
        explanation:
          "Aspek Anti Radikalisme: Poin 5 tidak pasif (diam) dan tidak reaktif emosional, melainkan tegas meredam provokasi secara sejuk, mengedukasi nilai kebangsaan, dan menggunakan mekanisme resmi.",
      },
    ],
    faqs: [
      {
        question: "Apakah di TKP ada jawaban bernilai 0?",
        answer:
          "Tidak, selama kamu memilih salah satu opsi A–E, nilainya berada di rentang 1 sampai 5. Nilai 0 hanya muncul jika nomor soal dibiarkan kosong tidak dijawab.",
      },
    ],
    drillHref: "/dashboard/drilling?subtest=TKP&count=15",
    drillLabel: "Drilling 15 Soal TKP BerAKHLAK (Bedah Poin 5→1)",
  },

  // 7. TRY OUT CPNS GRATIS ONLINE (HIGH-INTENT SEO)
  {
    slug: "tryout-cpns-gratis-online-cat-bkn",
    title: "Try Out CPNS Gratis Online (CAT SKD BKN 2026–2027): 3 Paket Gratis + 60 Premium",
    shortTitle: "Try Out CPNS Gratis Online CAT BKN",
    description:
      "Cara ikut Try Out CPNS gratis online berstandar CAT BKN (KepmenPANRB 674/2026) di TembusASN: 3 paket gratis (330 soal) + 60 paket Premium Ultra HOTS (total 6.930 soal), timer 100 menit, Passing Grade otomatis, Mode Drilling & Bank Salah.",
    category: "Strategi",
    readMinutes: 5,
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    keywords: [
      "try out cpns gratis",
      "tryout cpns gratis online",
      "try out skd cpns",
      "try out cat bkn gratis",
      "tembus asn",
      "tembusasn",
    ],
    quickFormula: {
      label: "Alur Latihan Try Out CPNS Paling Efektif",
      formula: "Try Out Diagnostik #01 → Cek Radar Waktu → Drilling Topik Lemah → Bank Salah 2× Tuntas",
      tip: "Jangan hanya kejar jumlah paket try out. Bedah 1 paket dengan tuntas hingga tahu penyebab salah di setiap subtes jauh lebih cepat menaikkan skor ke 420+.",
    },
    sections: [
      {
        heading: "Kenapa Latihan Try Out CAT BKN Wajib Sejak Dini?",
        paragraphs: [
          "Banyak peserta CPNS gagal bukan karena tidak paham materi, melainkan belum terbiasa menjawab 110 soal TWK, TIU, dan TKP dalam tekanan waktu 100 menit. Simulasi Try Out CPNS online membantu melatih stamina fokus, manajemen 54 detik per soal, dan ketenangan menghadapi soal pengecoh.",
          "Di TembusASN (Tembus ASN), 3 paket Try Out SKD Super HOTS pembuka lintas edisi 2026 dan 2027 (330 soal) bisa langsung dikerjakan gratis melalui browser HP maupun laptop tanpa perlu instal aplikasi — plus tersedia 60 paket Premium Ultra HOTS terbaru selaras KepmenPANRB 674/2026 (total 63 paket / 6.930 soal).",
        ],
        bullets: [
          "Komposisi standar resmi BKN: 30 TWK (PG 65), 35 TIU termasuk 6 soal Figural visual A–E (PG 80), dan 45 TKP skala 1–5 (PG 166).",
          "Dilengkapi timer sinkron server 100 menit, auto-save anti-hilang, kertas coretan digital (Scratchpad), coret opsi, serta Mode Gelap & Terang.",
          "Bonus kunci jawaban & pembahasan lengkap 5 lapis (konsep dasar, cara cepat, diagram visual, bedah jebakan, video YouTube) gratis di Paket HOTS #01 (2026 & 2027).",
        ],
      },
      {
        heading: "Fitur Pelengkap Try Out yang Membantu Tembus Zona Aman 420+",
        paragraphs: [
          "Lulus Passing Grade minimal (311) baru syarat awal agar tidak gugur langsung. Untuk masuk perankingan 3× formasi menuju SKB, target skor aman berada di kisaran ≥ 420 poin.",
        ],
        bullets: [
          "Mode Drilling 18 Topik: latih khusus topik lemah (Figural, Silogisme, Deret, UUD 1945, TKP) dalam 5–25 soal kilat.",
          "Bank Salah Otomatis (Spaced Repetition): soal yang keliru dikumpulkan otomatis sampai kamu jawab benar 2× berturut-turut.",
          "48 Flashcard Sakti & Roadmap 30 Hari: jadwal belajar harian lengkap dengan Jembatan Ingat 3 detik siap baca di HP.",
        ],
        callout:
          "Mulai dari Paket Pembuka HOTS #01 (Gratis + Pembahasan Penuh) untuk memetakan skor awal dan 3 topik terlemahmu hari ini juga.",
      },
    ],
    quiz: [
      {
        id: "to-1",
        question:
          "Berapa total jumlah soal dan durasi resmi dalam simulasi Try Out CAT SKD CPNS BKN?",
        options: {
          A: "100 soal dalam 90 menit",
          B: "110 soal dalam 100 menit",
          C: "110 soal dalam 120 menit",
          D: "100 soal dalam 100 menit",
          E: "120 soal dalam 100 menit",
        },
        correctKey: "B",
        explanation:
          "Format resmi CAT SKD BKN terdiri dari 110 soal (30 TWK + 35 TIU + 45 TKP) dengan durasi tepat 100 menit (rata-rata ±54 detik per soal).",
      },
      {
        id: "to-2",
        question:
          "Jika dua peserta SKD CPNS memiliki total skor yang persis sama dan keduanya lulus PG, urutan prioritas penentu peringkat (tie-breaker BKN) adalah...",
        options: {
          A: "TWK → TIU → TKP",
          B: "TIU → TKP → TWK",
          C: "TKP → TIU → TWK",
          D: "Waktu submit tercepat lebih dulu",
          E: "Usia pelamar termuda lebih dulu",
        },
        correctKey: "C",
        explanation:
          "Sesuai aturan BKN, saat total skor sama maka pemenang ditentukan dari skor TKP tertinggi terlebih dahulu, lalu TIU, baru terakhir TWK.",
      },
    ],
    faqs: [
      {
        question: "Apakah Try Out CPNS di TembusASN benar-benar bisa dikerjakan gratis?",
        answer:
          "Ya, 3 paket Try Out SKD pembuka (330 soal) bisa dikerjakan gratis, termasuk fitur Mode Drilling, Bank Salah, 48 Flashcard, dan Roadmap 30 Hari, serta pembahasan penuh gratis di Paket HOTS #01 (2026 & 2027). Selain itu tersedia 60 Paket Premium termasuk edisi Eksklusif VIP Ultra HOTS terbaru KepmenPANRB 674/2026 khusus pelanggan Akses Penuh.",
      },
    ],
    drillHref: "/dashboard/packages",
    drillLabel: "Mulai Try Out CPNS Gratis Sekarang (3 Paket)",
  },

  // 8. LATIHAN SOAL TWK UUD 1945 PILAR NEGARA
  {
    slug: "latihan-soal-twk-uud-1945-pilar-negara",
    title: "Latihan Soal TWK CPNS: Trik Hafal UUD 1945 & Kewenangan Lembaga Negara",
    shortTitle: "Trik TWK UUD 1945 & Pilar Negara",
    description:
      "Kumpulan jembatan ingat TWK CPNS Pilar Negara yang paling sering jadi jebakan: alur impeachment Pasal 7B, hak prerogatif Presiden (GR-MA, AM-DPR), uji materi MK vs MA, hingga batas kewenangan DPD & KY.",
    category: "TWK",
    readMinutes: 6,
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    keywords: [
      "latihan soal twk cpns",
      "soal twk uud 1945",
      "pilar negara twk cpns",
      "kewenangan mk dan ma cpns",
      "trik twk cpns",
    ],
    quickFormula: {
      label: "3 Jembatan Ingat Emas TWK Pilar Negara",
      formula: "GR–MA, AM–DPR | UU → MK, Di Bawah UU → MA | Impeachment: 2/3 – 90 – 30 – 3/4 – 2/3",
      tip: "90% soal jebakan Pilar Negara menukar kewenangan MA vs MK atau mengira DPD ikut mengetok pengesahan RUU. Kuasai 3 rumus ini untuk langsung aman di atas PG TWK 65.",
    },
    sections: [
      {
        heading: "1. Hak Prerogatif Presiden (Pasal 14 UUD 1945): GR–MA & AM–DPR",
        paragraphs: [
          "Soal TWK sangat sering menguji lembaga mana yang memberi pertimbangan kepada Presiden saat memberikan Grasi, Rehabilitasi, Amnesti, dan Abolisi.",
        ],
        bullets: [
          "Grasi & Rehabilitasi (ingat huruf R–M): dengan pertimbangan Mahkamah Agung (MA).",
          "Amnesti & Abolisi (ingat huruf A–D): dengan pertimbangan Dewan Perwakilan Rakyat (DPR).",
          "Bedanya: Grasi = ringankan/ubah hukuman terpidana; Rehabilitasi = pulihkan nama baik; Amnesti = hapuskan akibat pidana; Abolisi = hentikan penuntutan.",
        ],
      },
      {
        heading: "2. Uji Materi (Judicial Review): UU ke MK, Di Bawah UU ke MA",
        paragraphs: [
          "Ini jebakan nomor satu di soal studi kasus TWK. Jika soal menyebut Peraturan Presiden (Perpres), Peraturan Pemerintah (PP), atau Peraturan Daerah (Perda) bertentangan dengan Undang-Undang, maka pengujinya adalah Mahkamah Agung (MA), bukan Mahkamah Konstitusi (MK).",
        ],
        bullets: [
          "MK (Pasal 24C): menguji Undang-Undang (UU) terhadap UUD 1945. Putusannya final dan mengikat.",
          "MA (Pasal 24A): menguji peraturan perundang-undangan di bawah UU (PP, Perpres, Permen, Perda) terhadap UU.",
          "Komisi Yudisial (KY): hanya mengawasi etika/perilaku hakim di lingkungan MA, tidak boleh membatalkan isi putusan dan tidak mengawasi hakim MK.",
        ],
      },
      {
        heading: "3. Alur Impeachment Presiden/Wapres (Pasal 7B UUD 1945)",
        paragraphs: [
          "Hafalkan deret angka 2/3 — 90 — 30 — 3/4 — 2/3. DPR mengusulkan (hadir min. 2/3, setuju min. 2/3) → MK memutus paling lama 90 hari → MPR wajib sidang paling lama 30 hari (hadir min. 3/4, setuju min. 2/3).",
        ],
        callout:
          "Jebakan klasik: Putusan MK hanya membuktikan pelanggaran secara hukum, BUKAN otomatis memberhentikan Presiden. Keputusan akhir tetap melalui voting di sidang MPR!",
      },
    ],
    quiz: [
      {
        id: "twk-pilar-1",
        question:
          "Sebuah Peraturan Daerah (Perda) dinilai bertentangan dengan Undang-Undang yang lebih tinggi. Lembaga negara yang berwenang melakukan uji materi terhadap Perda tersebut adalah...",
        options: {
          A: "Mahkamah Konstitusi (MK)",
          B: "Mahkamah Agung (MA)",
          C: "Komisi Yudisial (KY)",
          D: "Dewan Perwakilan Daerah (DPD)",
          E: "Kementerian Dalam Negeri",
        },
        correctKey: "B",
        explanation:
          "Ingat rumus UU → MK, Di Bawah UU → MA. Karena Perda berada di bawah Undang-Undang, uji materinya adalah kewenangan Mahkamah Agung (Pasal 24A UUD 1945).",
      },
      {
        id: "twk-pilar-2",
        question:
          "Dalam memberikan Amnesti dan Abolisi, Presiden wajib memperhatikan pertimbangan dari...",
        options: {
          A: "Mahkamah Agung (MA)",
          B: "Mahkamah Konstitusi (MK)",
          C: "Dewan Perwakilan Rakyat (DPR)",
          D: "Majelis Permusyawaratan Rakyat (MPR)",
          E: "Dewan Pertimbangan Presiden",
        },
        correctKey: "C",
        explanation:
          "Ingat jembatan huruf GR–MA, AM–DPR: Grasi & Rehabilitasi butuh pertimbangan MA, sedangkan Amnesti & Abolisi butuh pertimbangan DPR (Pasal 14 ayat 2 UUD 1945).",
      },
    ],
    faqs: [
      {
        question: "Apakah soal TWK CPNS sekarang masih hafalan pasal mentah?",
        answer:
          "Mayoritas soal TWK modern berbentuk studi kasus penalaran. Namun mengetahui inti kewenangan lembaga negara dan nilai Pancasila membuatmu cepat membedakan opsi benar dan jebakan.",
      },
    ],
    drillHref: "/dashboard/drilling?subtest=TWK&topic=pilar&count=15",
    drillLabel: "Drilling 15 Soal TWK Pilar Negara & UUD 1945",
  },

  // 9. DAFTAR 24 INSTANSI & 154.052 FORMASI CPNS 2026-2027
  {
    slug: "daftar-24-instansi-formasi-cpns-2026-2027",
    title: "Daftar 24 Instansi & 154.052 Formasi CPNS 2026–2027 + Info Pemda 2027",
    shortTitle: "Daftar 24 Instansi & 154.052 Formasi CPNS",
    description:
      "Rekap resmi 15 Kementerian & 9 Lembaga pembuka 154.052 formasi CPNS TA 2026–2027 (Kemenhut 70.000, Kemenkes, Kemenimipas, Kemdiktisaintek, BPS, BGN), peta pemekaran Kabinet Merah Putih, jadwal SKD 2–21 Feb 2027 & rencana Pemda 2027.",
    category: "Strategi",
    readMinutes: 7,
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    keywords: [
      "24 instansi cpns 2026 2027",
      "154.052 formasi cpns",
      "formasi kemenhut kemenimipas bgn",
      "jadwal skd cpns februari 2027",
      "cpns pemda 2027 kapan dibuka",
      "pemekaran kemenkumham kemendikbudristek cpns",
    ],
    quickFormula: {
      label: "Peta Besar CPNS 2026–2027 (154.052 Formasi)",
      formula: "118.208 (PHTC & Prioritas Presiden) + 35.844 (Sektor Prioritas) = 24 Instansi Pusat",
      tip: "Pemda belum dibuka pada siklus TA 2026–2027 ini. Gunakan nomenklatur baru Kabinet Merah Putih (Kemenhut, Kemenimipas, Kemenkum, KemenHAM, Kemendikdasmen, Kemdiktisaintek) saat mencari di SSCASN!",
    },
    sections: [
      {
        heading: "154.052 Formasi CPNS 2026–2027 Fokus di 24 Instansi Pusat",
        paragraphs: [
          "Berdasarkan penetapan Panselnas KemenPANRB dan BKN, seleksi CPNS Tahun Anggaran 2026 yang jadwal ujian SKD–SKB-nya berlangsung hingga Mei 2027 menyediakan total 154.052 formasi di 24 instansi pemerintah pusat (15 Kementerian dan 9 Lembaga/Badan Negara).",
        ],
        bullets: [
          "5 Kuota Terbesar: Kemenhut (70.000 — Polhut & Manggala Agni), Kemenkes (12.612), Kemenimipas (10.629), Kemdiktisaintek (10.456), dan BPS (7.285).",
          "Kementerian Lainnya: Kemenag (5.840 — khusus Dosen 76 PTKN), Kemendikdasmen (3.187), Kementan (2.364), KKP (2.132), Kemenkeu (1.915), Kemenkum (1.297), Kemendukbangga/BKKBN (1.049), KemenHAM (1.000), Kemenkop (986), Kemenpora (346 alokasi pagu), dan Kemenlu (285).",
          "9 Lembaga Negara / LPNK: BPS (7.285), Mahkamah Agung (4.430), BPKP (2.007), Kejaksaan Agung (1.660), Badan Gizi Nasional / BGN (1.618), BPK (952), PNS Polri (750), BIN (300), dan BSSN (200).",
        ],
      },
      {
        heading: "Awas Salah Cari: Pemekaran Kementerian Kabinet Merah Putih",
        paragraphs: [
          "Sejak Perpres Nomor 139 Tahun 2024 tentang Kabinet Merah Putih, sejumlah nama kementerian lama sudah resmi dipecah. Jika kamu mencari nama lama di SSCASN, formasi tidak akan muncul:",
        ],
        bullets: [
          "Kemenkumham → dipecah menjadi Kemenkum (1.297), KemenHAM (1.000), dan Kemenimipas (10.629).",
          "Kemendikbudristek → dipecah menjadi Kemendikdasmen (3.187), Kemdiktisaintek (10.456), dan Kementerian Kebudayaan.",
          "KLHK → dipecah menjadi Kementerian Kehutanan / Kemenhut (70.000) dan Kementerian Lingkungan Hidup.",
          "BKKBN → bertransformasi menjadi Kemendukbangga/BKKBN (1.049); Kemenkop UKM → Kemenkop (986) & Kementerian UMKM.",
        ],
        callout:
          "Buka halaman Direktori Interaktif /formasi di TembusASN untuk memfilter 24 instansi berdasarkan jenjang SMA/SMK, D-III, S-1, hingga S-2 serta langsung menyetel target skor aman SKD di dashboardmu.",
      },
      {
        heading: "Jadwal Resmi SKD Februari 2027 & Update Formasi Pemda 2027",
        paragraphs: [
          "Merujuk Surat Kepala BKN Nomor 9002/B-KS.04.01/SD/K/2026, pendaftaran online SSCASN diperpanjang hingga 27 Desember 2026, pelaksanaan SKD CAT BKN berlangsung 2–21 Februari 2027, SKB CAT pada 30 Maret – 6 April 2027, dan pengumuman kelulusan akhir 29 April – 2 Mei 2027.",
          "Sementara untuk formasi Pemerintah Daerah (Pemda) dan pengadaan ASN tahun anggaran 2027, Menteri PANRB Rini Widyantini menyampaikan rencana rilis pengumuman tahap pertama mulai Maret 2027 dengan prioritas penataan Guru Non-ASN/PPPK, Tenaga Kesehatan/Medis, dan PPPK paruh waktu.",
        ],
      },
    ],
    quiz: [
      {
        id: "frm-1",
        question:
          "Instansi pusat manakah yang mendapat alokasi kuota formasi CPNS terbesar secara nasional (70.000 formasi) pada seleksi CPNS 2026–2027?",
        options: {
          A: "Kementerian Imigrasi dan Pemasyarakatan (Kemenimipas)",
          B: "Kementerian Kehutanan (Kemenhut)",
          C: "Kementerian Kesehatan (Kemenkes)",
          D: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi (Kemdiktisaintek)",
          E: "Kementerian Agama (Kemenag)",
        },
        correctKey: "B",
        explanation:
          "Kementerian Kehutanan (Kemenhut) menyerap 70.000 dari total 154.052 formasi nasional, didominasi Polisi Kehutanan (Polhut) dan Manggala Agni lintas jenjang SMA/SMK hingga S-1.",
      },
      {
        id: "frm-2",
        question:
          "Pelamar lulusan SMA/SMK yang ingin melamar posisi Penjaga Tahanan / Pemeriksa Keimigrasian eks Kemenkumham pada CPNS 2026–2027 harus memilih instansi bernama...",
        options: {
          A: "Kementerian Hukum dan HAM (Kemenkumham)",
          B: "Kementerian Hukum (Kemenkum)",
          C: "Kementerian Imigrasi dan Pemasyarakatan (Kemenimipas)",
          D: "Kementerian Hak Asasi Manusia (KemenHAM)",
          E: "Kementerian Dalam Negeri",
        },
        correctKey: "C",
        explanation:
          "Kemenkumham telah dimekarkan menjadi tiga kementerian terpisah. Formasi Pengaman Pemasyarakatan (Penjaga Tahanan) dan Pemeriksa Keimigrasian kini berada di Kementerian Imigrasi dan Pemasyarakatan (Kemenimipas) dengan 10.629 formasi.",
      },
      {
        id: "frm-3",
        question:
          "Sesuai Surat Kepala BKN No. 9002/B-KS.04.01/SD/K/2026, kapan jadwal resmi pelaksanaan Seleksi Kompetensi Dasar (SKD) CAT BKN CPNS 2026–2027?",
        options: {
          A: "5 – 15 Januari 2027",
          B: "2 – 21 Februari 2027",
          C: "1 – 15 Maret 2027",
          D: "30 Maret – 6 April 2027",
          E: "29 April – 2 Mei 2027",
        },
        correctKey: "B",
        explanation:
          "SKD CAT BKN dijadwalkan pada 2–21 Februari 2027, sedangkan 30 Maret – 6 April 2027 adalah jadwal SKB CAT, dan 29 April – 2 Mei 2027 adalah pengumuman kelulusan akhir pasca sanggah.",
      },
    ],
    faqs: [
      {
        question: "Apakah Pemerintah Daerah (Pemprov/Pemkab/Pemkot) membuka CPNS di siklus 154.052 formasi ini?",
        answer:
          "Tidak. Siklus 154.052 formasi (TA 2026–2027) difokuskan 100% pada 24 Instansi Pusat. Rencana pengumuman tahap pertama pengadaan ASN 2027 (termasuk skema daerah, guru non-ASN/PPPK & nakes) ditargetkan mulai Maret 2027.",
      },
      {
        question: "Instansi mana saja yang membuka formasi untuk lulusan SMA/SMK sederajat?",
        answer:
          "Beberapa di antaranya adalah Kemenhut (Polhut Pemula & Manggala Agni Pemula), Kemenimipas (Pengaman Pemasyarakatan & Pemeriksa Keimigrasian), Kejaksaan RI, Kemenkeu, Kemenkum, KemenHAM, BIN, dan BSSN (syarat nilai rapor/khusus sesuai PDF resmi SSCASN).",
      },
    ],
    drillHref: "/formasi",
    drillLabel: "Buka Direktori Interaktif 24 Instansi & Filter Jenjang",
  },
];

export function getBelajarArticleBySlug(slug: string): BelajarArticle | null {
  return BELAJAR_ARTICLES.find((a) => a.slug === slug) ?? null;
}
