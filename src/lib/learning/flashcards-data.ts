import type { SubtestType } from "@/lib/types/database";

export interface FlashcardItem {
  id: string;
  subtest: SubtestType;
  topic: string;
  frontTitle: string;
  frontPrompt: string;
  formulaTitle: string;
  backAnswer: string;
  exampleTip: string;
  freePreview?: boolean;
}

export const FLASHCARDS_BANK: FlashcardItem[] = [
  // ===================== TWK (16 KARTU) =====================
  {
    id: "fc-twk-01",
    subtest: "TWK",
    topic: "Pilar Negara • Pasal 7B UUD 1945",
    frontTitle: "Alur Impeachment Presiden/Wapres",
    frontPrompt: "Bagaimana syarat kuorum DPR, batas waktu MK, dan kuorum MPR saat pemberhentian Presiden/Wapres?",
    formulaTitle: "Jembatan Angka: 2/3 — 90 — 30 — 3/4 — 2/3",
    backAnswer:
      "DPR usul (hadir min. 2/3, setuju min. 2/3) → MK wajib memutus maks. 90 hari → MPR wajib sidang maks. 30 hari (hadir min. 3/4, setuju min. 2/3).",
    exampleTip: "Ingat jebakan: MK hanya membuktikan pelanggaran hukum, keputusan politik pemberhentian tetap di tangan MPR lewat voting!",
    freePreview: true,
  },
  {
    id: "fc-twk-02",
    subtest: "TWK",
    topic: "Pilar Negara • Pasal 14 UUD 1945",
    frontTitle: "Hak Prerogatif Presiden (Grasi, Rehabilitasi, Amnesti, Abolisi)",
    frontPrompt: "Mana yang butuh pertimbangan MA dan mana yang butuh pertimbangan DPR?",
    formulaTitle: "Jembatan Huruf: GR–MA, AM–DPR",
    backAnswer:
      "Grasi & Rehabilitasi = pertimbangan Mahkamah Agung (MA) [ingat huruf R–M]. Amnesti & Abolisi = pertimbangan DPR [ingat huruf A–D].",
    exampleTip: "Grasi meringankan/ubah hukuman terpidana; Rehabilitasi pulihkan nama baik; Amnesti hapuskan akibat pidana (massal/politik); Abolisi hentikan penuntutan.",
    freePreview: true,
  },
  {
    id: "fc-twk-03",
    subtest: "TWK",
    topic: "Pilar Negara • Uji Materi Peraturan",
    frontTitle: "Kewenangan MK vs MA dalam Judicial Review",
    frontPrompt: "Jika Perpres, PP, atau Perda bertentangan dengan Undang-Undang, diuji ke MK atau MA?",
    formulaTitle: "Peta 3 Detik: UU→MK, Di Bawah UU→MA",
    backAnswer:
      "Undang-Undang (UU) terhadap UUD 1945 diuji oleh Mahkamah Konstitusi (MK). Peraturan di bawah UU (PP, Perpres, Permen, Perda) terhadap UU diuji oleh Mahkamah Agung (MA).",
    exampleTip: "Perda TIDAK pernah diuji ke MK! Putusan MK bersifat final & mengikat sejak diucapkan.",
  },
  {
    id: "fc-twk-04",
    subtest: "TWK",
    topic: "Pilar Negara • Kewenangan DPD",
    frontTitle: "Batas Kewenangan Legislasi DPD RI (Pasal 22D)",
    frontPrompt: "Apakah DPD ikut mengetok palu pengesahan RUU otonomi daerah?",
    formulaTitle: "4 Kata Kunci: Ikut Bahas, Bukan Memutus",
    backAnswer:
      "Pasca Putusan MK 92/PUU-X/2012, DPD berhak mengajukan & ikut membahas RUU urusan daerah bersama DPR dan Presiden sejak awal, tetapi persetujuan bersama (ketok palu sah) tetap eksklusif DPR + Presiden.",
    exampleTip: "Langsung coret opsi yang menyebut DPD berhak mengesahkan atau memveto RUU!",
  },
  {
    id: "fc-twk-05",
    subtest: "TWK",
    topic: "Pilar Negara • Komisi Yudisial",
    frontTitle: "Batas Pengawasan Komisi Yudisial (KY)",
    frontPrompt: "Apakah KY boleh mengawasi hakim MK atau membatalkan putusan hakim yang dinilai keliru?",
    formulaTitle: "Rumus: Etik Bukan Isi, MA Bukan MK",
    backAnswer:
      "KY hanya menjaga kehormatan & mengawasi kode etik/perilaku hakim di lingkungan MA (bukan isi putusan!). Hakim MK tidak diawasi KY melainkan Majelis Kehormatan MK (MKMK).",
    exampleTip: "Putusan hakim hanya dapat dikoreksi lewat upaya hukum (banding/kasasi/PK), bukan oleh KY.",
  },
  {
    id: "fc-twk-06",
    subtest: "TWK",
    topic: "Pilar Negara • Pasal 22 UUD 1945",
    frontTitle: "Aturan Perpu (Peraturan Pemerintah Pengganti UU)",
    frontPrompt: "Kapan Presiden boleh menerbitkan Perpu dan bagaimana nasibnya jika ditolak DPR?",
    formulaTitle: "Genting → Buat Dulu → Wajib Sidang Berikutnya",
    backAnswer:
      "Presiden berhak menetapkan Perpu dalam hal ihwal kegentingan yang memaksa (3 syarat Putusan MK 138/2009), lalu wajib mendapat persetujuan DPR pada masa sidang berikutnya. Jika ditolak DPR, Perpu harus dicabut.",
    exampleTip: "Perpu tidak perlu izin DPR sebelum terbit, tapi wajib disetujui DPR setelah terbit.",
  },
  {
    id: "fc-twk-07",
    subtest: "TWK",
    topic: "Pilar Negara • Pasal 23E UUD 1945",
    frontTitle: "Kemandirian Audit BPK vs BPKP/Inspektorat",
    frontPrompt: "Bisakah hasil audit Inspektorat/BPKP membatalkan temuan BPK?",
    formulaTitle: "BPK = Eksternal, Bebas & Mandiri",
    backAnswer:
      "BPK adalah satu-satunya pemeriksa keuangan negara eksternal yang bebas dan mandiri. Audit internal (Inspektorat/BPKP) tidak dapat membatalkan LHP BPK; hasil BPK diserahkan ke DPR, DPD, DPRD sesuai kewenangan.",
    exampleTip: "Indikasi pidana korupsi dalam LHP BPK wajib dilaporkan ke aparat penegak hukum.",
  },
  {
    id: "fc-twk-08",
    subtest: "TWK",
    topic: "Pancasila • Sila ke-2 vs Sila ke-5",
    frontTitle: "Membedakan Pengamalan Sila ke-2 dan Sila ke-5",
    frontPrompt: "Soal studi kasus bantuan/keadilan sering membingungkan: kapan masuk Sila ke-2, kapan Sila ke-5?",
    formulaTitle: "Sila 2 = Empati Individu | Sila 5 = Keadilan Sistem",
    backAnswer:
      "Sila ke-2 fokus pada martabat & empati antar-manusia (HAM, anti-perundungan, menolong korban bencana). Sila ke-5 fokus pada keadilan distributif, hak publik merata, keseimbangan hak-kewajiban, tidak boros, dan menghargai karya orang lain.",
    exampleTip: "Kata kunci Sila 5: pemerataan, subsidi tepat sasaran, fasilitas umum, anti-gaya hidup mewah, keadilan ekonomi.",
  },
  {
    id: "fc-twk-09",
    subtest: "TWK",
    topic: "Pancasila • 3 Dimensi Ideologi Terbuka",
    frontTitle: "Nilai Dasar, Nilai Instrumental & Nilai Praksis",
    frontPrompt: "Apa perbedaan ketiganya saat keluar di soal penalaran?",
    formulaTitle: "Dasar (Tetap) → Instrumental (Aturan) → Praksis (Aksi)",
    backAnswer:
      "Nilai Dasar = 5 sila inti (tidak berubah). Nilai Instrumental = penjabaran ke UUD, UU, PP, Perda (fleksibel mengikuti zaman). Nilai Praksis = realisasi nyata dalam perilaku warga & ASN sehari-hari.",
    exampleTip: "Jika soal menyebut UU/PP/kebijakan turunan Pancasila → pasti Nilai Instrumental!",
  },
  {
    id: "fc-twk-10",
    subtest: "TWK",
    topic: "Integritas ASN • Gratifikasi",
    frontTitle: "Batas Lapor Gratifikasi & Zona Abu-Abu",
    frontPrompt: "Berapa hari batas lapor gratifikasi ke KPK jika hadiah tidak bisa ditolak langsung?",
    formulaTitle: "Tolak Dulu — Jika Terpaksa, Lapor Maks. 30 Hari Kerja",
    backAnswer:
      "Hadiah/fasilitas dari pihak terkait jabatan dianggap suap kecuali dilaporkan ke KPK paling lambat 30 hari kerja sejak diterima (atau lewat UPG instansi).",
    exampleTip: "Buang semua opsi yang membenarkan penerimaan kecil dengan alasan 'adat/sopan santun' atau 'dibagi bersama tim'!",
  },
  {
    id: "fc-twk-11",
    subtest: "TWK",
    topic: "Bela Negara • UU PSDN & Komcad",
    frontTitle: "Sifat Komponen Cadangan (Komcad) & Bela Negara ASN",
    frontPrompt: "Apakah Komcad bersifat wajib militer penuh waktu bagi semua warga?",
    formulaTitle: "Komcad = Sukarela & Aktif Hanya Saat Mobilisasi",
    backAnswer:
      "Sesuai UU No. 23/2019 (PSDN), Komcad bersifat SUKARELA, statusnya tetap warga sipil saat damai, dan hanya aktif saat mobilisasi oleh Presiden dengan persetujuan DPR. ASN bela negara lewat pengabdian profesi & ketahanan siber.",
    exampleTip: "Langsung coret opsi yang menyebut Komcad adalah wajib militer permanen.",
  },
  {
    id: "fc-twk-12",
    subtest: "TWK",
    topic: "Nasionalisme • Inklusif vs Chauvinisme",
    frontTitle: "Nasionalisme Sehat vs Chauvinisme & Primordialisme",
    frontPrompt: "Bagaimana membedakan nasionalisme Indonesia dengan chauvinisme dan etnosentrisme?",
    formulaTitle: "Nasionalisme = Cinta Bangsa + Hormati Bangsa Lain",
    backAnswer:
      "Nasionalisme Indonesia berwawasan Pancasila (inklusif & menghargai kemanusiaan universal). Chauvinisme = cinta tanah air sempit yang merendahkan bangsa lain; Etnosentrisme = merasa suku sendiri paling unggul.",
    exampleTip: "Opsi yang menutup diri total dari kerja sama internasional biasanya jebakan chauvinisme!",
  },
  {
    id: "fc-twk-13",
    subtest: "TWK",
    topic: "Bahasa Negara • Kalimat Efektif",
    frontTitle: "Jebakan Kalimat Tanpa Subjek",
    frontPrompt: "Mengapa kalimat 'Bagi seluruh peserta ujian wajib membawa kartu identitas' TIDAK efektif?",
    formulaTitle: "Preposisi di Depan = Subjek Hilang!",
    backAnswer:
      "Kata depan (Bagi, Dalam, Untuk, Kepada, Di, Pada) di awal kalimat mengubah fungsi Subjek menjadi Keterangan! Hilangkan kata depannya → 'Seluruh peserta ujian wajib membawa kartu identitas.'",
    exampleTip: "Juga coret pleonasme (kata boros): 'para hadirin', 'agar supaya', 'sangat penting sekali', 'saling tolong-menolong'.",
  },
  {
    id: "fc-twk-14",
    subtest: "TWK",
    topic: "Bahasa Negara • EYD V Kapitalisasi",
    frontTitle: "Kapitalisasi Suku, Bahasa, Geografi & Jabatan",
    frontPrompt: "Mana yang benar: 'Suku Toraja' atau 'suku Toraja'? 'Bahasa Indonesia' atau 'bahasa Indonesia'?",
    formulaTitle: "Penunjuk Jenis = Kecil, Nama Dirinya = Kapital",
    backAnswer:
      "Kata 'suku' dan 'bahasa' ditulis kecil → 'suku Toraja', 'bahasa Indonesia', 'keindonesiaan' (kata turunan). Unsur geografi + nama diri → kapital ('Teluk Balikpapan'), tanpa nama diri → kecil ('pergi ke teluk').",
    exampleTip: "Nama jabatan + nama orang/wilayah = kapital ('Gubernur Kalimantan Timur'); tanpa nama = kecil ('para gubernur').",
  },
  {
    id: "fc-twk-15",
    subtest: "TWK",
    topic: "Bahasa Negara • Kata Baku KBBI",
    frontTitle: "Top 12 Pasangan Kata Baku Paling Sering Keluar",
    frontPrompt: "Sebutkan bentuk baku dari: resiko, analisa, apotik, ijin, sistim, tehnik, kwitansi, praktek, hakekat, karir, obyek, otentik!",
    formulaTitle: "Hafal 10 Detik Anti-Terkecoh KBBI",
    backAnswer:
      "Baku: risiko, analisis, apotek, izin, sistem, teknik, kuitansi, praktik, hakikat, karier, objek, autentik (plus: asas, hierarki, kuorum, sanksi=hukuman vs sangsi=ragu).",
    exampleTip: "Ingat bedanya: 'sanksi' = hukuman, 'sangsi' = ragu-ragu; 'dilegalisasi' (baku) bukan 'dilegalisir'.",
  },
  {
    id: "fc-twk-16",
    subtest: "TWK",
    topic: "Sejarah Kebangsaan • Deklarasi Djuanda 1957",
    frontTitle: "Dampak Strategis Deklarasi Djuanda (13 Des 1957)",
    frontPrompt: "Apa perubahan paling mendasar Deklarasi Djuanda terhadap TZMKO 1939 kolonial?",
    formulaTitle: "Laut = Pemersatu, Bukan Pemisah!",
    backAnswer:
      "TZMKO 1939 membatasi laut teritorial hanya 3 mil per pulau sehingga laut antar-pulau jadi laut bebas. Deklarasi Djuanda menyatukan perairan antar-pulau sebagai bagian utuh NKRI (Wawasan Nusantara) lalu diakui dunia lewat UNCLOS 1982.",
    exampleTip: "Ingat tanggalnya: 13 Desember 1957 (Hari Nusantara) → dasar negara kepulauan (Archipelagic State).",
  },

  // ===================== TIU (20 KARTU) =====================
  {
    id: "fc-tiu-01",
    subtest: "TIU",
    topic: "TIU Figural • Matriks 3×3 XOR",
    frontTitle: "Jurus Cepat Matriks 9 Kotak Superposisi XOR",
    frontPrompt: "Bagaimana cara menyelesaikan Matriks Mandala 3×3 XOR dalam waktu di bawah 15 detik?",
    formulaTitle: "SAMA = HILANG, BEDA = MUNCUL!",
    backAnswer:
      "Tumpukkan Kolom 1 di atas Kolom 2 pada Baris 3: elemen/kelopak yang muncul di KEDUA kolom langsung DIHAPUS; elemen yang hanya muncul di SALAH SATU kolom TETAP ADA. Berlaku juga untuk isi titik tengah!",
    exampleTip: "Cukup cek 1 kelopak yang bertumpuk di Baris 3 → langsung coret semua opsi yang masih menggambar kelopak itu!",
    freePreview: true,
  },
  {
    id: "fc-tiu-02",
    subtest: "TIU",
    topic: "TIU Figural • Ketidaksamaan Cermin",
    frontTitle: "Bedakan Rotasi 2D Murni vs Pencerminan (Refleksi)",
    frontPrompt: "Bagaimana menemukan 1 gambar yang dicerminkan di antara 5 gambar yang diputar miring?",
    formulaTitle: "Jurus 2 Patokan CW vs CCW (5 Detik!)",
    backAnswer:
      "Pilih 2 titik asimetris (misal: ujung kepala → bola/daun). Amati arah dari titik 1 ke titik 2 apakah searah jarum jam (CW) atau berlawanan (CCW). Rotasi 2D TIDAK PERNAH mengubah arah CW/CCW — hanya gambar cermin yang terbalik!",
    exampleTip: "Jangan putar seluruh gambar di kepala — cukup cek urutan CW/CCW dua bagian mencolok saja.",
  },
  {
    id: "fc-tiu-03",
    subtest: "TIU",
    topic: "TIU Figural • Lipatan Kertas Origami",
    frontTitle: "Trik Anti-Salah Soal Lipatan Kertas",
    frontPrompt: "Apa kesalahan nomor 1 peserta pada soal kertas dilipat lalu dilubangi?",
    formulaTitle: "Buka Mundur + Dekat Garis Tetap Dekat Garis!",
    backAnswer:
      "Selalu buka mundur dari lipatan TERAKHIR. Lubang di dekat sumbu lipatan WAJIB punya bayangan cermin di dekat sumbu lipatan juga (bukan digeser sejajar/translasi!), dan bentuk asimetris (bulan sabit) ikut berbalik arah!",
    exampleTip: "Langsung coret opsi yang lubang-lubangnya hanya di-copy-paste sejajar tanpa bercermin.",
  },
  {
    id: "fc-tiu-04",
    subtest: "TIU",
    topic: "TIU Figural • Deret Multi-Variabel",
    frontTitle: "Menaklukkan Soal Figural 3–4 Variabel Sekaligus",
    frontPrompt: "Gambar punya rotasi, warna, orbit, dan jumlah titik sekaligus — mulai dari mana?",
    formulaTitle: "Kunci 1 Variabel Termudah Dulu → Eliminasi 3 Opsi!",
    backAnswer:
      "Jangan melacak semua variabel bersamaan! Cek dulu variabel paling sederhana (jumlah titik / penuh-kosong / pantulan diagonal) untuk langsung menggugurkan 2–3 opsi, baru hitung sudut rotasi pada 2 opsi tersisa.",
    exampleTip: "Target maksimal 40 detik per soal Figural — eliminasi cepat menghemat 5 menit berharga!",
  },
  {
    id: "fc-tiu-05",
    subtest: "TIU",
    topic: "TIU Silogisme • Kontraposisi & De Morgan",
    frontTitle: "Hukum Kontraposisi + Negasi 'DAN' / 'ATAU'",
    frontPrompt: "Apa kesimpulan sah dari 'Jika A → (B dan C)' jika diketahui 'tidak B'?",
    formulaTitle: "Balik + Negasi (DAN ↔ ATAU)",
    backAnswer:
      "A → (B ∧ C) setara dengan (¬B ∨ ¬C) → ¬A. Artinya, cukup SALAH SATU akibat (B atau C) gagal, maka sebab A PASTI gagal! Sebaliknya untuk (A ∨ B) → C jika ¬C maka ¬A DAN ¬B (keduanya gagal!).",
    exampleTip: "Hati-hati jebakan: jika B gagal, kita TIDAK tahu apakah C benar atau salah — yang pasti hanyalah ¬A!",
    freePreview: true,
  },
  {
    id: "fc-tiu-06",
    subtest: "TIU",
    topic: "TIU Silogisme • Operator Jebakan",
    frontTitle: "Terjemahan Wajib: 'Hanya Jika' & 'Kecuali Jika'",
    frontPrompt: "Banyak peserta membalik arah implikasi pada kata 'hanya jika' dan 'kecuali jika'. Bagaimana aturan pastinya?",
    formulaTitle: "A hanya jika B = A → B | P kecuali jika Q = ¬Q → P",
    backAnswer:
      "'A hanya jika B' artinya B syarat perlu (A → B, JANGAN dibalik jadi B → A!). 'P terjadi kecuali jika Q' artinya jika Q gagal maka P terjadi (¬Q → P), sehingga jika ¬P maka pasti Q!",
    exampleTip: "Contoh: 'Proyek ditunda kecuali jika anggaran cair' + 'Proyek tidak ditunda' → PASTI anggaran cair!",
  },
  {
    id: "fc-tiu-07",
    subtest: "TIU",
    topic: "TIU Silogisme • Kuantor Semua & Sebagian",
    frontTitle: "Aturan Emas Premis 'Semua' + 'Sebagian'",
    frontPrompt: "Jika satu premis memakai 'Semua' dan premis lain memakai 'Sebagian', apa kata pembuka kesimpulannya?",
    formulaTitle: "SEMUA + SEBAGIAN = PASTI SEBAGIAN!",
    backAnswer:
      "Kesimpulan dari gabungan 'Semua' dan 'Sebagian' WAJIB menggunakan 'Sebagian/Ada/Beberapa'. Langsung coret semua opsi yang menyimpulkan 'Semua' atau 'Tidak ada' (jebakan overgeneralisasi)!",
    exampleTip: "Ingat juga: 'Semua A adalah B' TIDAK berarti 'Semua B adalah A' (jangan dibalik!).",
  },
  {
    id: "fc-tiu-08",
    subtest: "TIU",
    topic: "TIU Analitis • Meja Bundar",
    frontTitle: "Arah Kanan-Kiri & Berhadapan di Meja Bundar",
    frontPrompt: "Peserta sering tertukar sebelah kanan dan kiri saat menggambar 6–8 orang menghadap tengah meja!",
    formulaTitle: "Menghadap Tengah: Kanan = CCW, Berhadapan = +N/2",
    backAnswer:
      "Gambar lingkaran jam, taruh orang jangkar di jam 6 (menghadap ke atas/tengah). Sebelah KANAN-nya bergerak berlawanan jarum jam (ke jam 4 → 2 → 12). Posisi BERHADAPAN selalu tepat di seberang diameter (kursi i + N/2).",
    exampleTip: "Selalu pasang 1 orang jangkar + pasangan berhadapannya dulu sebelum meletakkan orang lain.",
  },
  {
    id: "fc-tiu-09",
    subtest: "TIU",
    topic: "TIU Analitis • Urutan / Lantai / Jadwal",
    frontTitle: "Metode 'Jangkar + Blok + Coret Opsi'",
    frontPrompt: "Bagaimana mengerjakan soal urutan 7 lantai atau jadwal rapat tanpa kehabisan waktu?",
    formulaTitle: "Jangkar Pasti → Gabung Blok [A-B] → Coret Opsi",
    backAnswer:
      "1) Gambar slot bernomor 1–7 di buram; 2) Isi syarat posisi mutlak (misal Lantai 4 = A); 3) Satukan syarat 'tepat di bawah/setelah' menjadi 1 blok utuh; 4) Langsung coret opsi A–E yang melanggar syarat.",
    exampleTip: "Sering kali baru memasukkan 2 syarat pertama, 3 dari 5 opsi sudah langsung gugur!",
  },
  {
    id: "fc-tiu-10",
    subtest: "TIU",
    topic: "TIU Deret • Diagnosis Pola 3 Detik",
    frontTitle: "Cara Cepat Membaca 4 Jenis Pola Deret CPNS",
    frontPrompt: "Bagaimana langsung tahu apakah deret memakai larik ganda, bertingkat, atau perkalian?",
    formulaTitle: "Naik-Turun = Loncat | Melesat = Kali | Halus = Selisih",
    backAnswer:
      "1) Angka naik-turun bolak-balik → PASTI larik ganda (pisah posisi ganjil & genap); 2) Naik cepat >2× lipat → cek ×2 ± n atau Fibonacci; 3) Naik halus → tulis selisih lapis 1 lalu selisih lapis 2.",
    exampleTip: "Untuk deret huruf, hafal 5 jangkar alfabet EJOTY: E=5, J=10, O=15, T=20, Y=25!",
  },
  {
    id: "fc-tiu-11",
    subtest: "TIU",
    topic: "TIU Numerik • Kecepatan Berpapasan & Menyusul",
    frontTitle: "Rumus Kilat Berpapasan vs Menyusul (Beda Jam)",
    frontPrompt: "Bagaimana cara paling anti-salah jika kendaraan A berangkat 30 menit lebih dulu dari B?",
    formulaTitle: "Samakan Jam Dulu! PAPASAN TAMBAH, SUSUL KURANG",
    backAnswer:
      "Langkah 1: Hitung jarak yang sudah ditempuh kendaraan pertama hingga jam berangkat kendaraan kedua. Langkah 2: Berpapasan → t = Sisa Jarak ÷ (v₁ + v₂); Menyusul → t = Selisih Jarak ÷ (v₂ − v₁). Tambahkan t ke jam berangkat KEDUA!",
    exampleTip: "Jebakan tersering: menambahkan t ke jam berangkat kendaraan pertama, padahal harus dari jam berangkat kedua!",
  },
  {
    id: "fc-tiu-12",
    subtest: "TIU",
    topic: "TIU Numerik • Perbandingan Berbalik Nilai",
    frontTitle: "Soal Proyek Terhenti & Tambahan Pekerja",
    frontPrompt: "Ada 24 pekerja untuk 36 hari, berjalan 12 hari lalu berhenti 6 hari — berapa tambahan pekerja?",
    formulaTitle: "Rumus O×H: Sisa Beban ÷ Sisa Hari − Pekerja Awal",
    backAnswer:
      "Total Beban = Orang × Hari. Kurangi beban yang sudah selesai (Orang × Hari Jalan), lalu bagi dengan Sisa Hari (Target − Hari Jalan − Hari Berhenti). Terakhir KURANGI pekerja awal jika yang ditanya 'TAMBAHAN'!",
    exampleTip: "Trik super cepat: Tambahan = (Pekerja Awal × Hari Berhenti) ÷ Sisa Hari Aktif!",
  },
  {
    id: "fc-tiu-13",
    subtest: "TIU",
    topic: "TIU Numerik • Pecahan Istimewa",
    frontTitle: "Tabel Persen ↔ Pecahan Wajib Hafal (Hitung 3 Detik)",
    frontPrompt: "Berapa bentuk pecahan dari 12,5%, 16,67%, 37,5%, 62,5%, 66,67%, dan 87,5%?",
    formulaTitle: "Kelipatan 1/8 = 12,5% | Kelipatan 1/6 = 16,67%",
    backAnswer:
      "1/8 = 12,5% | 3/8 = 37,5% | 5/8 = 62,5% | 7/8 = 87,5% | 1/6 = 16,67% | 1/3 = 33,33% | 2/3 = 66,67% | 1/7 ≈ 14,28%.",
    exampleTip: "Contoh: 37,5% × 640 langsung ubah jadi (3/8) × 640 = 3 × 80 = 240 dalam 2 detik!",
  },
  {
    id: "fc-tiu-14",
    subtest: "TIU",
    topic: "TIU Numerik • Persentase Bertahap & Diskon",
    frontTitle: "Jebakan Diskon Beruntun (Misal 20% + 10%)",
    frontPrompt: "Apakah diskon 20% lalu diskon lagi 10% sama dengan diskon total 30%?",
    formulaTitle: "BUKAN 30%! Kalikan Sisa Bayarnya (0,8 × 0,9)",
    backAnswer:
      "TIDAK! Diskon bertahap dihitung dari sisa harga: bayar = 80% × 90% = 72% (diskon efektif = 28%). Begitu juga anggaran bertahap 'dari sisa': selalu konversi ke nilai rupiah/liter di tiap tahap!",
    exampleTip: "Rumus cepat diskon beruntun d₁ + d₂ = d₁ + d₂ − (d₁ × d₂ / 100).",
  },
  {
    id: "fc-tiu-15",
    subtest: "TIU",
    topic: "TIU Numerik • Kerja Gabungan",
    frontTitle: "Waktu Kerja Bersama 2 Tim / 2 Pipa",
    frontPrompt: "Tim A selesai 12 hari, Tim B selesai 20 hari. Kalau bekerja bareng, berapa hari?",
    formulaTitle: "Rumus Cepat 2 Pihak: (A × B) ÷ (A + B)",
    backAnswer:
      "Untuk 2 pihak bekerja bersama: T = (A × B) ÷ (A + B) = (12 × 20) ÷ 32 = 7,5 hari. Jika 1 pipa mengisi (A) dan 1 pipa menguras (B): T = (A × B) ÷ (B − A).",
    exampleTip: "Hasil kerja bersama PASTI lebih cepat dari waktu tercepat (lebih kecil dari 12 hari) — langsung coret opsi rata-rata!",
  },
  {
    id: "fc-tiu-16",
    subtest: "TIU",
    topic: "TIU Numerik • Peluang & Kombinatorika",
    frontTitle: "Permutasi vs Kombinasi & Peluang 'Paling Sedikit 1'",
    frontPrompt: "Kapan pakai Permutasi, kapan Kombinasi, dan bagaimana trik kata 'paling sedikit 1'?",
    formulaTitle: "Jabatan = Permutasi | Tim = Kombinasi | ≥1 = 1 − P(0)",
    backAnswer:
      "Urutan/Jabatan penting (Ketua-Sekretaris, susun PIN) → Permutasi. Urutan tak penting (pilih tim 3 orang, jabat tangan) → Kombinasi. Kata 'paling sedikit 1' → hitung 1 − Peluang Tidak Ada Sama Sekali!",
    exampleTip: "Komplemen '1 − P(0)' memotong waktu hitung peluang hingga 70%.",
  },
  {
    id: "fc-tiu-17",
    subtest: "TIU",
    topic: "TIU Numerik • Identitas Aljabar Kilat",
    frontTitle: "Selisih Kuadrat & Kuadrat Jumlah (P vs Q)",
    frontPrompt: "Bagaimana menghitung 47² − 43² atau x² + y² (dari x+y dan xy) tanpa perkalian panjang?",
    formulaTitle: "a²−b² = (a+b)(a−b) | x²+y² = (x+y)² − 2xy",
    backAnswer:
      "1) 47² − 43² = (47 + 43)(47 − 43) = 90 × 4 = 360; 2) x² + y² = (x + y)² − 2xy; 3) (x − y)² = (x + y)² − 4xy.",
    exampleTip: "Dua identitas ini muncul di hampir setiap paket soal P vs Q!",
  },
  {
    id: "fc-tiu-18",
    subtest: "TIU",
    topic: "TIU Kuantitatif • Jebakan P vs Q",
    frontTitle: "4 Uji Wajib Sebelum Menjawab P vs Q",
    frontPrompt: "Kapan jawaban 'Informasi tidak cukup untuk menentukan hubungan P dan Q' menjadi benar?",
    formulaTitle: "Uji 4 Angka: Positif Besar, Pecahan (0,5), Nol, Negatif!",
    backAnswer:
      "Jika variabel tidak dibatasi positif/bulat (misal hanya 'a² > 4'), wajib uji angka positif (+3) dan negatif (−3). Untuk 0 < m < 1, kuadrat justru LEBIH KECIL (m² < m). Bila arah P vs Q berubah antar-uji → pilih 'Tidak Cukup'!",
    exampleTip: "Jangan pernah mengasumsikan variabel adalah bilangan bulat positif jika soal tidak menyebutkannya!",
  },
  {
    id: "fc-tiu-19",
    subtest: "TIU",
    topic: "TIU Numerik • Statistika Rata-Rata Gabungan",
    frontTitle: "Trik Timbangan Rata-Rata Gabungan",
    frontPrompt: "Kelompok A (18 orang, rata-rata 410) + Kelompok B (12 orang, rata-rata 435). Berapa rata-rata gabungannya?",
    formulaTitle: "Sederhanakan Rasio Jumlah → 3 : 2!",
    backAnswer:
      "Sederhanakan jumlah orang A:B = 18:12 = 3:2 (total 5 bagian). Rata-rata gabungan = 410 + (2/5) × (435 − 410) = 410 + 10 = 420. Tanpa mengali angka ribuan!",
    exampleTip: "Rata-rata gabungan selalu lebih dekat ke kelompok yang jumlah anggotanya lebih banyak.",
  },
  {
    id: "fc-tiu-20",
    subtest: "TIU",
    topic: "TIU Verbal • Analogi Kalimat Jembatan",
    frontTitle: "Anti-Terkecoh Urutan Terbalik di Analogi Verbal",
    frontPrompt: "Dua opsi terasa mirip bidang ilmunya — bagaimana memastikan mana yang tepat?",
    formulaTitle: "Buat 1 Kalimat Jembatan + Cek Arah Kiri → Kanan!",
    backAnswer:
      "Hubungkan KATA 1 → KATA 2 dalam satu kalimat presisi (misal: 'Katalisator mempercepat Reaksi tanpa habis'). Uji kalimat PERSIS itu dengan arah yang sama ke A–E. Jangan tertipu kesamaan tema jika arah sebab-akibatnya terbalik!",
    exampleTip: "Jika dua opsi lolos kalimat jembatan pertama, persempit jembatan menjadi lebih spesifik.",
  },

  // ===================== TKP (12 KARTU) =====================
  {
    id: "fc-tkp-01",
    subtest: "TKP",
    topic: "TKP • Pelayanan Publik",
    frontTitle: "Membedakan Poin 5 vs Poin 4 Pelayanan Publik",
    frontPrompt: "Dua opsi sama-sama ramah dan membantu warga — mana yang Poin 5?",
    formulaTitle: "CEPAT + RAMAH + PATUH SOP + ADIL",
    backAnswer:
      "Poin 5 selalu memberi solusi nyata, empatik, adil bagi semua pemohon, DAN tetap patuh SOP. Opsi yang membantu warga tapi menerobos antrean/melanggar SOP biasanya jebakan Poin 4 atau 3!",
    exampleTip: "Untuk kelompok rentan (lansia/disabilitas/ibu hamil), gunakan jalur prioritas resmi secara transparan.",
    freePreview: true,
  },
  {
    id: "fc-tkp-02",
    subtest: "TKP",
    topic: "TKP • Pelayanan Publik Krisis",
    frontTitle: "Menghadapi Warga Marah / Komplain Viral",
    frontPrompt: "Warga marah-marah dan merekam petugas layanan sambil mengancam memviralkan — langkah Poin 5?",
    formulaTitle: "Tenang → Dengarkan → Klarifikasi Fakta → Solusi Konkret",
    backAnswer:
      "Tetap tenang dan sopan (jangan terpancing emosi atau melarang merekam secara kasar), arahkan ke ruang konsultasi/mediasi bila mengganggu antrean, jelaskan aturan berbasis data, dan tindak lanjuti keluhannya hingga tuntas.",
    exampleTip: "Hindari opsi defensif, menyalahkan sistem/rekan lain, atau menyuruh warga pulang tanpa kepastian.",
  },
  {
    id: "fc-tkp-03",
    subtest: "TKP",
    topic: "TKP • Jejaring Kerja",
    frontTitle: "Pola Pikir Poin 5 Jejaring Kerja",
    frontPrompt: "Rekan dari unit lain kesulitan data atau terjadi salah paham antar-divisi — apa pilihan terbaik?",
    formulaTitle: "PROAKTIF KOLABORASI + TERBUKA + JAGA ETIKA",
    backAnswer:
      "Aktif membangun komunikasi lintas unit, berbagi informasi sesuai kewenangan, menghargai keahlian mitra, dan mengutamakan tujuan bersama organisasi tanpa mengabaikan batas profesionalitas/aturan.",
    exampleTip: "Buang opsi 'fokus urus kerjaan sendiri dulu' (ego sektoral) dan opsi 'bantu teman walau melanggar prosedur' (KKN).",
  },
  {
    id: "fc-tkp-04",
    subtest: "TKP",
    topic: "TKP • Jejaring Kerja (Konflik Tim)",
    frontTitle: "Menghadapi Anggota Tim Pasif / Beda Pendapat Tajam",
    frontPrompt: "Tenggat proyek tinggal 2 hari tapi satu anggota tim belum menyelesaikan bagiannya?",
    formulaTitle: "Dialog Konstruktif → Bagi Ulang Terukur → Evaluasi Bersama",
    backAnswer:
      "Segera ajak bicara secara terbuka untuk mencari akar hambatan, bantu memecahkan kendala atau koordinasikan pembagian tugas secara profesional agar target tim tercapai tanpa mempermalukannya di depan umum.",
    exampleTip: "Mengambil alih semua tugas sendirian diam-diam biasanya hanya Poin 3–4 karena tidak membangun kapasitas tim.",
  },
  {
    id: "fc-tkp-05",
    subtest: "TKP",
    topic: "TKP • Sosial Budaya",
    frontTitle: "Kunci Poin 5 Sosial Budaya & Penempatan 3T",
    frontPrompt: "Ditempatkan di daerah baru dengan adat/bahasa berbeda yang berbenturan dengan program dinas?",
    formulaTitle: "INKLUSIF + HORMATI ADAT + TETAP NETRAL & LEGAL",
    backAnswer:
      "Belajar memahami budaya setempat, melibatkan tokoh adat/masyarakat dalam dialog persuasif, dan mencari titik temu yang menghormati kearifan lokal tanpa mengorbankan netralitas ASN, keselamatan warga, maupun aturan hukum.",
    exampleTip: "Hati-hati: memaksakan aturan secara kaku tanpa pendekatan budaya = Poin 3–4; melanggar aturan demi adat = Poin 2–3.",
  },
  {
    id: "fc-tkp-06",
    subtest: "TKP",
    topic: "TKP • Sosial Budaya (Keberagaman)",
    frontTitle: "Menghadapi Rekan Kerja Beda Agama / Latar Belakang",
    frontPrompt: "Jadwal rapat penting bertepatan dengan waktu ibadah atau hari raya rekan kerja?",
    formulaTitle: "Toleransi Aktif + Kesetaraan Hak + Profesional",
    backAnswer:
      "Secara proaktif mengusulkan penyesuaian jadwal atau memberi jeda waktu ibadah tanpa mengurangi produktivitas rapat — menunjukkan penghormatan tulus terhadap kebebasan beribadah setiap pegawai.",
    exampleTip: "Pilih opsi yang aktif memfasilitasi toleransi, bukan sekadar 'membiarkan asal tidak mengganggu saya'.",
  },
  {
    id: "fc-tkp-07",
    subtest: "TKP",
    topic: "TKP • Teknologi Informasi (TIK)",
    frontTitle: "Adopsi Sistem Digital Baru & Rekan Senior Gagap IT",
    frontPrompt: "Instansi meluncurkan aplikasi baru, sementara pegawai senior kesulitan dan ingin kembali ke cara manual?",
    formulaTitle: "ADAPTIF + AJARI REKAN + BERI MASUKAN KONSTRUKTIF",
    backAnswer:
      "Cepat mempelajari sistem baru, proaktif mendampingi rekan senior secara sabar (membuat panduan ringkas/mentoring), dan melaporkan bug aplikasi ke tim IT secara terstruktur agar sistem makin baik.",
    exampleTip: "Memakai sendiri tanpa membantu rekan = Poin 4; membantu rekan + adaptasi penuh = Poin 5!",
  },
  {
    id: "fc-tkp-08",
    subtest: "TKP",
    topic: "TKP • TIK (Keamanan Data & AI)",
    frontTitle: "Etika Keamanan Informasi & Penggunaan AI di Kantor",
    frontPrompt: "Bolehkah mengunggah dokumen rahasia/NIK warga ke aplikasi AI publik agar kerja cepat selesai?",
    formulaTitle: "AMAN DATA DULU — EFISIENSI TANPA BOCOR PRIVASI!",
    backAnswer:
      "DILARANG keras mengunggah data pribadi warga atau dokumen rahasia negara ke layanan publik tak terverifikasi. Gunakan alat resmi instansi, anonimisasi data bila perlu, dan selalu verifikasi ulang akurasi hasil AI.",
    exampleTip: "Keamanan data & UU PDP selalu mengalahkan sekadar kecepatan kerja!",
  },
  {
    id: "fc-tkp-09",
    subtest: "TKP",
    topic: "TKP • Profesionalisme",
    frontTitle: "Menghadapi Tekanan Atasan yang Melanggar Aturan",
    frontPrompt: "Atasan meminta Anda mempercepat/meloloskan berkas kenalannya yang syaratnya kurang lengkap?",
    formulaTitle: "TOLAK SANTUN + TUNJUKKAN ATURAN + BERI SOLUSI SAH",
    backAnswer:
      "Menolak dengan sopan dan tegas sembari menjelaskan risiko hukum/audit berdasarkan regulasi, serta mengarahkan pemohon untuk melengkapi syarat melalui prosedur resmi yang berlaku.",
    exampleTip: "Menolak dengan marah/menantang atasan biasanya Poin 3–4; menolak santun + solutif berbasis aturan = Poin 5.",
  },
  {
    id: "fc-tkp-10",
    subtest: "TKP",
    topic: "TKP • Profesionalisme (Prioritas & Tenggat)",
    frontTitle: "Konflik Urusan Pribadi vs Tugas Mendesak Kantor",
    frontPrompt: "Ada tugas mendesak berdampak ke layanan publik berbarengan dengan acara keluarga non-darurat?",
    formulaTitle: "TUNTASKAN TANGGUNG JAWAB + KOMUNIKASI BAIK",
    backAnswer:
      "Mengutamakan penyelesaian tanggung jawab dinas secara tuntas dan tepat waktu dengan manajemen kerja efisien, sambil mengomunikasikan kondisi tersebut secara baik kepada keluarga (jika darurat medis/kemanusiaan, koordinasikan delegasi resmi ke atasan).",
    exampleTip: "Jangan tinggalkan tugas tanpa serah terima resmi dan jangan asal lempar beban ke rekan.",
  },
  {
    id: "fc-tkp-11",
    subtest: "TKP",
    topic: "TKP • Anti-Radikalisme (Level 1: Indikasi Awal)",
    frontTitle: "Rekan Menyebarkan Konten Intoleran / Hoaks di Grup",
    frontPrompt: "Rekan kantor membagikan pesan bernada intoleran/anti-Pancasila di grup WhatsApp instansi?",
    formulaTitle: "Indikasi Awal → Klarifikasi Bijak + Edukasi + Ingatkan Etika",
    backAnswer:
      "Lakukan klarifikasi dan edukasi secara santun namun tegas (mengajak cek fakta & mengingatkan netralitas serta nilai Pancasila/BerAKHLAK), dan bila terus berulang laporkan melalui mekanisme pembinaan atasan/kode etik.",
    exampleTip: "Diam saja ('left read') = Poin 1–2; membalas dengan hinaan/keributan = Poin 2–3!",
  },
  {
    id: "fc-tkp-12",
    subtest: "TKP",
    topic: "TKP • Anti-Radikalisme (Level 2: Ancaman Nyata)",
    frontTitle: "Menemukan Aktivitas Perekrutan / Terorisme Nyata",
    frontPrompt: "Mengetahui adanya ajakan kekerasan terorganisir atau jaringan ekstremis yang mengancam NKRI?",
    formulaTitle: "Ancaman Nyata → Kumpulkan Bukti + Lapor Jalur Resmi!",
    backAnswer:
      "JANGAN main hakim sendiri dan jangan membiarkan! Segera dokumentasikan fakta/bukti objektif secara aman lalu laporkan melalui jalur resmi (atasan berwenang, aparat keamanan, atau kanal resmi BNPT/Kepolisian).",
    exampleTip: "Bedakan selalu 2 level Anti-Radikalisme: obrolan/paham awal = edukasi & dialog; ajakan kekerasan/jaringan nyata = lapor jalur resmi!",
  },
];
