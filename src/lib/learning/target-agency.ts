export type AgencyCategory = "kementerian" | "lembaga" | "persiapan_2027";
export type AgencyStatus = "aktif_2026_2027" | "persiapan_2027";
export type EducationLevel = "SMA/SMK" | "D-III" | "D-IV/S-1" | "S-2/Profesi";

export interface TargetAgencyPreset {
  id: string;
  name: string;
  shortName: string;
  category: AgencyCategory;
  status: AgencyStatus;
  /** Jumlah kuota formasi resmi CPNS TA 2026–2027 (null jika persiapan gelombang 2027) */
  quota: number | null;
  quotaLabel: string;
  sector: string;
  educationLevels: readonly EducationLevel[];
  keyPositions: readonly string[];
  targetScore: number;
  note: string;
  /** Nama instansi lama sebelum penataan Kabinet Merah Putih (Perpres 139/2024) */
  replacesOldName?: string;
}

export interface CpnsTimelineItem {
  stage: string;
  date: string;
  highlight?: boolean;
}

export interface CpnsSectorAllocation {
  pillar: "PHTC & Prioritas Presiden" | "Sektor Prioritas Lainnya";
  sector: string;
  quota: number;
  agencies: string;
}

export interface CabinetRenameItem {
  oldName: string;
  newNames: string;
  status2026_2027: string;
}

/** Ringkasan kebijakan resmi CPNS 2026–2027 & rencana gelombang 2027 */
export const CPNS_CYCLE_INFO = {
  regulationPassingGrade: "KepmenPANRB Nomor 674 Tahun 2026 (20 November 2026)",
  regulationSchedule: "Surat Kepala BKN Nomor 9002/B-KS.04.01/SD/K/2026",
  regulationCabinet: "Perpres Nomor 139 Tahun 2024 (Kabinet Merah Putih)",
  totalNationalQuota: 154_052,
  phtcQuota: 118_208,
  otherPriorityQuota: 35_844,
  activeCentralAgenciesCount: 24,
  activeMinistriesCount: 15,
  activeInstitutionsCount: 9,
  skdWindow: "2 – 21 Februari 2027",
  skbCatWindow: "30 Maret – 6 April 2027",
  finalAnnouncementWindow: "29 April – 2 Mei 2027",
  sscasnUrl: "https://sscasn.bkn.go.id",
  wave2027Note:
    "Sesuai keterangan MenPANRB Rini Widyantini bersama Komisi II DPR RI, pengumuman tahap pertama pengadaan ASN Tahun Anggaran 2027 (termasuk skema Pemda, Guru Non-ASN/PPPK, & Tenaga Kesehatan) direncanakan mulai dirilis Maret 2027 dengan prinsip zero growth dan belum dibuka resmi di SSCASN.",
} as const;

export const CPNS_TIMELINE_2026_2027: readonly CpnsTimelineItem[] = [
  {
    stage: "Pendaftaran Online SSCASN (Perpanjangan)",
    date: "27 Nov – 27 Des 2026 (23.59 WIB)",
  },
  {
    stage: "Seleksi Administrasi",
    date: "27 Nov 2026 – 4 Jan 2027",
  },
  {
    stage: "Pengumuman Hasil Seleksi Administrasi",
    date: "5 – 8 Januari 2027",
  },
  {
    stage: "Masa Sanggah & Pengumuman Pasca Sanggah",
    date: "9 – 16 Januari 2027",
  },
  {
    stage: "Pengumuman Jadwal, Waktu & Titik Lokasi SKD",
    date: "27 Jan – 1 Feb 2027",
  },
  {
    stage: "Pelaksanaan SKD CAT BKN (TWK • TIU • TKP)",
    date: "2 – 21 Februari 2027",
    highlight: true,
  },
  {
    stage: "Pengolahan & Pengumuman Hasil SKD",
    date: "1 – 7 Maret 2027",
  },
  {
    stage: "Pelaksanaan SKB CAT & Non-CAT",
    date: "30 Maret – 12 April 2027",
    highlight: true,
  },
  {
    stage: "Pengumuman Kelulusan Akhir (Pasca Sanggah)",
    date: "29 April – 2 Mei 2027",
  },
  {
    stage: "Pengisian DRH & Usul Penetapan NIP CPNS",
    date: "3 – 22 Mei 2027",
  },
];

export const CPNS_SECTOR_ALLOCATIONS: readonly CpnsSectorAllocation[] = [
  {
    pillar: "PHTC & Prioritas Presiden",
    sector: "Kehutanan & Pengendalian Kebakaran Hutan",
    quota: 70_000,
    agencies: "Kemenhut",
  },
  {
    pillar: "PHTC & Prioritas Presiden",
    sector: "Tenaga Dosen & Teknis Pendidikan Tinggi",
    quota: 26_614,
    agencies: "Kemdiktisaintek, Kemenag (PTKN) & PTN/Kedinasan terkait",
  },
  {
    pillar: "PHTC & Prioritas Presiden",
    sector: "Tenaga Kesehatan Nasional",
    quota: 13_362,
    agencies: "Kemenkes (12.612) & PNS Polri (750)",
  },
  {
    pillar: "PHTC & Prioritas Presiden",
    sector: "Guru & Tenaga Kependidikan",
    quota: 3_621,
    agencies: "Kemendikdasmen (3.187) & satuan pendidikan prioritas",
  },
  {
    pillar: "PHTC & Prioritas Presiden",
    sector: "Audit Internal Pemerintah",
    quota: 2_007,
    agencies: "BPKP",
  },
  {
    pillar: "PHTC & Prioritas Presiden",
    sector: "Pelayanan Pemenuhan Gizi Nasional",
    quota: 1_618,
    agencies: "Badan Gizi Nasional (BGN)",
  },
  {
    pillar: "PHTC & Prioritas Presiden",
    sector: "Pengawasan Koperasi",
    quota: 986,
    agencies: "Kementerian Koperasi",
  },
  {
    pillar: "Sektor Prioritas Lainnya",
    sector: "Hukum, HAM, Peradilan & Pemasyarakatan",
    quota: 19_016,
    agencies: "Kemenimipas (10.629), MA (4.430), Kejagung (1.660), Kemenkum (1.297), KemenHAM (1.000)",
  },
  {
    pillar: "Sektor Prioritas Lainnya",
    sector: "Statistik & Data Pembangunan Nasional",
    quota: 7_285,
    agencies: "BPS",
  },
  {
    pillar: "Sektor Prioritas Lainnya",
    sector: "Swasembada Pangan & Ekonomi Biru",
    quota: 4_496,
    agencies: "Kementan (2.364) & KKP (2.132)",
  },
  {
    pillar: "Sektor Prioritas Lainnya",
    sector: "Penerimaan & Pengawasan Keuangan Negara",
    quota: 2_867,
    agencies: "Kemenkeu (1.915) & BPK (952)",
  },
  {
    pillar: "Sektor Prioritas Lainnya",
    sector: "Pembangunan Generasi Unggul Nasional",
    quota: 1_395,
    agencies: "Kemendukbangga/BKKBN (1.049) & Kemenpora (346)",
  },
  {
    pillar: "Sektor Prioritas Lainnya",
    sector: "Keamanan, Siber & Diplomasi",
    quota: 785,
    agencies: "BIN (300), Kemenlu (285) & BSSN (200)",
  },
];

export const CABINET_RENAME_GUIDE: readonly CabinetRenameItem[] = [
  {
    oldName: "Kemenkumham",
    newNames: "Kementerian Hukum (Kemenkum), Kementerian HAM (KemenHAM), & Kementerian Imigrasi dan Pemasyarakatan (Kemenimipas)",
    status2026_2027: "Ketiganya buka formasi (total 12.926 kursi)",
  },
  {
    oldName: "Kemendikbudristek",
    newNames: "Kemendikdasmen, Kemdiktisaintek, & Kementerian Kebudayaan",
    status2026_2027: "Kemendikdasmen (3.187) & Kemdiktisaintek (10.456) buka formasi",
  },
  {
    oldName: "Kementerian LHK (KLHK)",
    newNames: "Kementerian Kehutanan (Kemenhut) & Kementerian Lingkungan Hidup / BPLH",
    status2026_2027: "Kemenhut buka kuota terbesar nasional (70.000 kursi)",
  },
  {
    oldName: "BKKBN",
    newNames: "Kementerian Kependudukan dan Pembangunan Keluarga (Kemendukbangga / BKKBN)",
    status2026_2027: "Buka 1.049 formasi (PKB & PLKB)",
  },
  {
    oldName: "Kemenkop UKM",
    newNames: "Kementerian Koperasi (Kemenkop) & Kementerian UMKM",
    status2026_2027: "Kemenkop buka 986 formasi Pengawas Koperasi & Analis",
  },
  {
    oldName: "PUPR / Kominfo / Kemenparekraf",
    newNames: "KemenPU & KemenPKP • Komdigi • Kemenpar & KemenEkraf",
    status2026_2027: "Belum masuk daftar 24 instansi pusat tahap ini (persiapan 2027)",
  },
];

/**
 * Daftar Lengkap 24 Instansi Pusat Resmi CPNS TA 2026–2027 (15 Kementerian + 9 Lembaga)
 * ditambah 3 Preset Persiapan Gelombang 2027 (Pemda & Kementerian/Lembaga Lainnya).
 */
export const AGENCY_PRESETS: readonly TargetAgencyPreset[] = [
  // === 24 INSTANSI PUSAT AKTIF CPNS 2026–2027 (DIURUTKAN DARI KUOTA TERBESAR) ===
  {
    id: "kemenhut",
    name: "Kementerian Kehutanan (Kemenhut)",
    shortName: "Kemenhut",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 70_000,
    quotaLabel: "70.000 formasi",
    sector: "PHTC • Kehutanan",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Polisi Kehutanan (Pemula/Terampil/Ahli Pertama)",
      "Manggala Agni (Pemula/Terampil)",
      "Pengendali Ekosistem Hutan",
      "Penyuluh Kehutanan & Medik Veteriner",
    ],
    targetScore: 410,
    note: "Kuota terbesar nasional CPNS 2026–2027 — terbuka luas dari SMA/SMK hingga S-1",
    replacesOldName: "KLHK (Kementerian Lingkungan Hidup dan Kehutanan)",
  },
  {
    id: "kemenkes",
    name: "Kementerian Kesehatan (Kemenkes)",
    shortName: "Kemenkes",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 12_612,
    quotaLabel: "12.612 formasi",
    sector: "PHTC • Tenaga Kesehatan",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Dokter Spesialis, Dokter Umum & Dokter Gigi",
      "Perawat & Bidan (Terampil / Ahli Pertama)",
      "Apoteker / Farmasi & Epidemiolog Kesehatan",
      "Perekam Medis & Pranata Lab Kesehatan (TLM)",
    ],
    targetScore: 415,
    note: "Fokus RS vertikal, layanan kesehatan nasional & tenaga medis/nakes",
  },
  {
    id: "kemenimipas",
    name: "Kementerian Imigrasi dan Pemasyarakatan (Kemenimipas)",
    shortName: "Kemenimipas",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 10_629,
    quotaLabel: "10.629 formasi",
    sector: "Hukum, HAM & Pemasyarakatan",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1"],
    keyPositions: [
      "Pengaman Pemasyarakatan / Penjaga Tahanan (2.680)",
      "Pembina Keamanan Pemasyarakatan (1.031)",
      "Pemeriksa Keimigrasian (869)",
      "Analis Keimigrasian & Pembimbing Kemasyarakatan",
    ],
    targetScore: 420,
    note: "64 jabatan dibuka — favorit pelamar SMA/SMK & S-1 eks Kemenkumham",
    replacesOldName: "Kemenkumham (Imigrasi & Pemasyarakatan)",
  },
  {
    id: "kemdiktisaintek",
    name: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi (Kemdiktisaintek)",
    shortName: "Kemdiktisaintek",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 10_456,
    quotaLabel: "10.456 formasi",
    sector: "PHTC • Dosen & Pendidikan Tinggi",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Dosen Asisten Ahli & Lektor PTN",
      "Tenaga Kependidikan & Pranata Laboratorium PTN",
      "Guru SMA Unggul Garuda Baru",
      "Tenaga Kesehatan & Teknis PTN",
    ],
    targetScore: 415,
    note: "Bagian dari pagu nasional 26.614 Dosen & Tendik Dikti",
    replacesOldName: "Kemendikbudristek (Dikti/Ristek)",
  },
  {
    id: "bps",
    name: "Badan Pusat Statistik (BPS)",
    shortName: "BPS",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 7_285,
    quotaLabel: "7.285 formasi",
    sector: "Statistik & Data Pembangunan",
    educationLevels: ["D-IV/S-1"],
    keyPositions: [
      "Statistisi Ahli Pertama (7.002 formasi)",
      "Pranata Komputer Ahli Pertama (283 formasi)",
    ],
    targetScore: 430,
    note: "Persaingan TIU Numerik & Analitis tinggi — incar TIU ≥ 135",
  },
  {
    id: "kemenag",
    name: "Kementerian Agama (Kemenag)",
    shortName: "Kemenag",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 5_840,
    quotaLabel: "5.840 formasi",
    sector: "PHTC • Dosen PTKN",
    educationLevels: ["S-2/Profesi"],
    keyPositions: [
      "Dosen UIN — 41 Universitas (4.823 formasi)",
      "Dosen IAIN — 24 Institut (776 formasi)",
      "Dosen STAIN — 11 Sekolah Tinggi (241 formasi)",
    ],
    targetScore: 410,
    note: "Seluruh 5.840 formasi periode ini difokuskan untuk Dosen di 76 PTKN",
  },
  {
    id: "mahkamah_agung",
    name: "Mahkamah Agung RI (MA)",
    shortName: "Mahkamah Agung",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 4_430,
    quotaLabel: "4.430 formasi",
    sector: "Hukum, HAM & Peradilan",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Analis Perkara Peradilan / Calon Hakim (1.600)",
      "Jurusita & Pengelola Penanganan Perkara",
      "Teknis & Administrasi Peradilan",
    ],
    targetScore: 435,
    note: "Formasi hukum & peradilan super diminati — wajib kuat di TWK UUD 1945 & TKP",
  },
  {
    id: "kemendikdasmen",
    name: "Kementerian Pendidikan Dasar dan Menengah (Kemendikdasmen)",
    shortName: "Kemendikdasmen",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 3_187,
    quotaLabel: "3.187 formasi",
    sector: "PHTC • Guru & Tendik",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Guru Sekolah Nasional Terintegrasi / SNT (1.154)",
      "Tenaga Teknis SNT (306)",
      "Teknis Unit Utama Pusat & UPT Daerah (1.725)",
    ],
    targetScore: 420,
    note: "Ditetapkan lewat KepmenPANRB No. 635/2026 — Guru SNT mensyaratkan Serdik",
    replacesOldName: "Kemendikbudristek (Dikdasmen)",
  },
  {
    id: "kementan",
    name: "Kementerian Pertanian (Kementan)",
    shortName: "Kementan",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 2_364,
    quotaLabel: "2.364 formasi",
    sector: "Swasembada Pangan",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Penyuluh Pertanian Ahli Pertama & Terampil",
      "Analis Ketahanan Pangan & Pengawas Benih",
      "Medik & Paramedik Veteriner",
    ],
    targetScore: 415,
    note: "Mendukung program strategis swasembada pangan nasional",
  },
  {
    id: "kkp",
    name: "Kementerian Kelautan dan Perikanan (KKP)",
    shortName: "KKP",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 2_132,
    quotaLabel: "2.132 formasi",
    sector: "Ekonomi Biru & Kelautan",
    educationLevels: ["D-III", "D-IV/S-1"],
    keyPositions: [
      "Pengawas Perikanan & Awak Kapal Pengawas",
      "Pengelola Ekosistem Laut & Pesisir",
      "Analis Akuakultur & Pengendali Hama Ikan",
    ],
    targetScore: 415,
    note: "Penguatan pengawasan laut & program ekonomi biru nasional",
  },
  {
    id: "bpkp",
    name: "Badan Pengawasan Keuangan dan Pembangunan (BPKP)",
    shortName: "BPKP",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 2_007,
    quotaLabel: "2.007 formasi",
    sector: "PHTC • Audit Internal Pemerintah",
    educationLevels: ["D-III", "D-IV/S-1"],
    keyPositions: [
      "Auditor Ahli Pertama (porsi terbesar)",
      "Auditor Terampil (D-III)",
      "Analis Pengawasan Intern & Pranata Keuangan",
    ],
    targetScore: 440,
    note: "10 jabatan pengawasan intern — persaingan skor SKD sangat ketat",
  },
  {
    id: "kemenkeu",
    name: "Kementerian Keuangan (Kemenkeu)",
    shortName: "Kemenkeu",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 1_915,
    quotaLabel: "1.915 formasi",
    sector: "Penerimaan & Keuangan Negara",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1"],
    keyPositions: [
      "Penelaah Teknis Kebijakan (S-1/D-IV)",
      "Teknis Penerimaan Pajak, Bea Cukai & Perbendaharaan",
      "Tenaga Pelaksana & Administrasi Keuangan (SLTA/D-III)",
    ],
    targetScore: 455,
    note: "Instansi paling kompetitif nasional — wajib TIU ≥ 140 & TKP ≥ 200",
  },
  {
    id: "kejaksaan",
    name: "Kejaksaan Agung RI (Kejaksaan RI)",
    shortName: "Kejaksaan RI",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 1_660,
    quotaLabel: "1.660 formasi",
    sector: "Hukum & Penegakan Hukum",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1"],
    keyPositions: [
      "Jaksa Ahli Pertama — S-1 Hukum (600 formasi)",
      "Pranata Komputer Terampil — D-III IT (520 formasi)",
      "Sandiman Ahli Pertama — S-1 IT/Kriptografi (260 formasi)",
      "Penjaga Tahanan / Pengolah Data & Nakes",
    ],
    targetScore: 430,
    note: "14 jabatan dibuka — Jaksa S-1 Hukum memiliki syarat usia khusus (maks. 24 th)",
  },
  {
    id: "bgn",
    name: "Badan Gizi Nasional (BGN)",
    shortName: "Badan Gizi Nasional",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 1_618,
    quotaLabel: "1.618 formasi",
    sector: "PHTC • Pemenuhan Gizi Nasional",
    educationLevels: ["D-III", "D-IV/S-1"],
    keyPositions: [
      "Nutrisionis / Ahli Gizi Ahli Pertama & Terampil",
      "Analis Kebijakan Pangan & Kesehatan Masyarakat",
      "Auditor, Perencana & Pengelola Logistik Gizi",
    ],
    targetScore: 420,
    note: "Lembaga baru prioritas Presiden (Program Makan Bergizi Gratis)",
  },
  {
    id: "kemenkum",
    name: "Kementerian Hukum (Kemenkum)",
    shortName: "Kemenkum",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 1_297,
    quotaLabel: "1.297 formasi",
    sector: "Hukum, HAM & Peradilan",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1"],
    keyPositions: [
      "Pranata Komputer Ahli Pertama",
      "Perancang Peraturan Perundang-undangan",
      "Pengolah Data & Informasi serta Pengadministrasi",
    ],
    targetScore: 425,
    note: "15 jabatan — hasil pemekaran eks Kemenkumham bidang legislasi & hukum",
    replacesOldName: "Kemenkumham (Bidang Hukum)",
  },
  {
    id: "kemendukbangga",
    name: "Kementerian Kependudukan & Pembangunan Keluarga / BKKBN (Kemendukbangga)",
    shortName: "Kemendukbangga/BKKBN",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 1_049,
    quotaLabel: "1.049 formasi",
    sector: "Pembangunan Generasi Unggul",
    educationLevels: ["D-III", "D-IV/S-1"],
    keyPositions: [
      "Penyuluh Keluarga Berencana (PKB) Ahli Pertama",
      "Petugas Lapangan Keluarga Berencana (PLKB) Terampil",
    ],
    targetScore: 415,
    note: "Didominasi formasi PKB & PLKB di berbagai wilayah Indonesia",
    replacesOldName: "BKKBN",
  },
  {
    id: "kemenham",
    name: "Kementerian Hak Asasi Manusia (KemenHAM)",
    shortName: "KemenHAM",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 1_000,
    quotaLabel: "1.000 formasi",
    sector: "Hukum, HAM & Peradilan",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1"],
    keyPositions: [
      "Analis HAM Ahli Pertama (639 formasi)",
      "Pengadministrasi Perkantoran (267 formasi)",
      "Penelaah Teknis & Analis Hukum/Kebijakan",
    ],
    targetScore: 420,
    note: "8 jabatan dibuka — hasil pemekaran eks Kemenkumham bidang HAM",
    replacesOldName: "Kemenkumham (Bidang HAM)",
  },
  {
    id: "kemenkop",
    name: "Kementerian Koperasi (Kemenkop)",
    shortName: "Kemenkop",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 986,
    quotaLabel: "986 formasi",
    sector: "PHTC • Pengawasan Koperasi",
    educationLevels: ["D-III", "D-IV/S-1"],
    keyPositions: [
      "Pengawas Koperasi Ahli Pertama",
      "Analis Kebijakan Koperasi",
      "Pengolah Data & Informasi",
    ],
    targetScore: 420,
    note: "Fokus penguatan tata kelola & pengawasan koperasi modern",
    replacesOldName: "Kemenkop UKM (Bidang Koperasi)",
  },
  {
    id: "bpk",
    name: "Badan Pemeriksa Keuangan (BPK)",
    shortName: "BPK RI",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 952,
    quotaLabel: "952 formasi",
    sector: "Pengawasan Keuangan Negara",
    educationLevels: ["D-III", "D-IV/S-1"],
    keyPositions: [
      "Jabatan Fungsional Pemeriksa (JFP)",
      "Jabatan Fungsional Selain Pemeriksa (JFSP)",
      "Jabatan Pelaksana (Japel)",
    ],
    targetScore: 450,
    note: "Kuota selektif & kompetitif — incar skor SKD kelas atas ≥ 450",
  },
  {
    id: "polri",
    name: "Kepolisian Negara RI — Jalur PNS Polri",
    shortName: "PNS Polri",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 750,
    quotaLabel: "750 formasi",
    sector: "PHTC • Tenaga Kesehatan & Teknis",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Tenaga Kesehatan (Dokter, Perawat, Bidan, Farmasi)",
      "Pranata Komputer & Teknis Informasi",
      "Instruktur & Tenaga Pendukung Sipil Polri",
    ],
    targetScore: 415,
    note: "Rekrutmen Pegawai Negeri Sipil (PNS) di lingkungan Polri (bukan anggota Polri)",
  },
  {
    id: "kemenpora",
    name: "Kementerian Pemuda dan Olahraga (Kemenpora)",
    shortName: "Kemenpora",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 346,
    quotaLabel: "346 alokasi pagu",
    sector: "Pembangunan Generasi Unggul",
    educationLevels: ["D-III", "D-IV/S-1"],
    keyPositions: [
      "Analis Kebijakan Kepemudaan & Keolahragaan",
      "Tenaga Teknis Olahraga & Olahragawan Berprestasi",
      "Pengelola Program Kepemudaan",
    ],
    targetScore: 425,
    note: "Bagian pagu Generasi Unggul (1.395) — cek rincian final di SSCASN BKN",
  },
  {
    id: "bin",
    name: "Badan Intelijen Negara (BIN)",
    shortName: "BIN",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 300,
    quotaLabel: "300 formasi",
    sector: "Keamanan & Intelijen",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Asisten Agen Intelijen & Penelaah Teknis Intelijen",
      "Analis Intelijen & Keamanan Siber",
      "Ahli Bahasa Asing (Mandarin, Inggris, Arab, dll.)",
    ],
    targetScore: 440,
    note: "13 jabatan lintas SMA/SMK hingga S-2 — seleksi SKB berlapis",
  },
  {
    id: "kemenlu",
    name: "Kementerian Luar Negeri (Kemenlu)",
    shortName: "Kemenlu",
    category: "kementerian",
    status: "aktif_2026_2027",
    quota: 285,
    quotaLabel: "285 formasi",
    sector: "Diplomasi & Hubungan Internasional",
    educationLevels: ["D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Diplomat Ahli Pertama",
      "Penata Kelola Hubungan Luar Negeri",
      "Pranata Informasi Diplomatik",
    ],
    targetScore: 450,
    note: "Rasio keketatan sangat tinggi — wajib kuasai TWK Geopolitik & TIU Verbal/Logika",
  },
  {
    id: "bssn",
    name: "Badan Siber dan Sandi Negara (BSSN)",
    shortName: "BSSN",
    category: "lembaga",
    status: "aktif_2026_2027",
    quota: 200,
    quotaLabel: "200 formasi",
    sector: "Keamanan Siber & Sandi",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1"],
    keyPositions: [
      "Manggala Informatika & Sandiman Ahli Pertama",
      "Analis Keamanan Siber & Kriptografi",
      "Pengadministrasi Perkantoran (SMA/SMK syarat nilai rapor)",
    ],
    targetScore: 435,
    note: "Kuota ramping 200 kursi — butuh akurasi TIU & TKP Adaptasi TIK sangat tinggi",
  },

  // === PRESET PERSIAPAN GELOMBANG 2027 (PEMDA & KEMENTERIAN/LEMBAGA LAIN) ===
  {
    id: "pemda_2027",
    name: "Pemprov / Pemkab / Pemkot (Persiapan Gelombang 2027)",
    shortName: "Pemda (2027)",
    category: "persiapan_2027",
    status: "persiapan_2027",
    quota: null,
    quotaLabel: "Rencana rilis Mar 2027",
    sector: "Persiapan ASN Daerah 2027",
    educationLevels: ["SMA/SMK", "D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Guru Non-ASN / Guru PPPK (kesempatan seleksi PNS)",
      "Tenaga Kesehatan & Medis Daerah",
      "Teknis & Layanan Dasar Pemprov/Pemkab/Pemkot",
    ],
    targetScore: 400,
    note: "Pemda tidak dibuka pada CPNS TA 2026; pengumuman tahap 1 tahun 2027 direncanakan Maret 2027",
  },
  {
    id: "kementerian_lain_2027",
    name: "Kementerian Kabinet Merah Putih Lainnya (PU, PKP, Komdigi, LH, UMKM, dll.)",
    shortName: "Kementerian Lain (2027)",
    category: "persiapan_2027",
    status: "persiapan_2027",
    quota: null,
    quotaLabel: "Persiapan periode 2027",
    sector: "Persiapan Instansi Pusat 2027",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Kementerian PU & Kementerian PKP (eks PUPR)",
      "Kementerian Komdigi (eks Kominfo) & KemenLH (eks KLHK)",
      "Kementerian UMKM, Kemenpar, KemenEkraf, P2MI & Kemenko",
    ],
    targetScore: 425,
    note: "Target latihan dini bagi incaran kementerian yang belum membuka formasi di gelombang 24 instansi",
  },
  {
    id: "lembaga_lain_2027",
    name: "Lembaga Negara Lainnya (BKN, LAN, BRIN, OJK, ANRI, KPK)",
    shortName: "Lembaga Lain (2027)",
    category: "persiapan_2027",
    status: "persiapan_2027",
    quota: null,
    quotaLabel: "Persiapan periode 2027",
    sector: "Persiapan Lembaga Non-Kementerian",
    educationLevels: ["D-III", "D-IV/S-1", "S-2/Profesi"],
    keyPositions: [
      "Analis SDM Aparatur (BKN / LAN)",
      "Peneliti & Perekayasa (BRIN)",
      "Pengawas Sektor Jasa Keuangan / Analis Kebijakan",
    ],
    targetScore: 440,
    note: "Persiapan skor SKD kompetitif untuk lembaga negara & otoritas strategis",
  },
];

export interface SavedTargetAgency {
  presetId: string;
  name: string;
  targetScore: number;
}

const STORAGE_KEY = "tembusasn_target_agency_v1";

/** Pemetaan kompatibilitas ID preset lama agar akun existing tetap mulus */
const LEGACY_PRESET_MAP: Record<string, string> = {
  kementerian_pusat: "kemenhut",
  kejaksaan_kumham: "kemenimipas",
  pemda: "pemda_2027",
  teknis_nakes: "kemenkes",
};

export const DEFAULT_TARGET_AGENCY: SavedTargetAgency = {
  presetId: "kemenimipas",
  name: "Kementerian Imigrasi dan Pemasyarakatan (Kemenimipas)",
  targetScore: 420,
};

export function findAgencyPresetById(presetId: string): TargetAgencyPreset | null {
  const normalizedId = LEGACY_PRESET_MAP[presetId] ?? presetId;
  return AGENCY_PRESETS.find((item) => item.id === normalizedId) ?? null;
}

export function loadTargetAgency(): SavedTargetAgency {
  if (typeof window === "undefined") return DEFAULT_TARGET_AGENCY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TARGET_AGENCY;
    const parsed = JSON.parse(raw) as SavedTargetAgency;
    if (parsed && typeof parsed.targetScore === "number" && parsed.name) {
      // Migrasi halus jika pengguna lama masih menyimpan nama lama Kemenkumham
      if (parsed.presetId && LEGACY_PRESET_MAP[parsed.presetId]) {
        const mapped = findAgencyPresetById(parsed.presetId);
        if (mapped) {
          return {
            presetId: mapped.id,
            name: mapped.name,
            targetScore: parsed.targetScore || mapped.targetScore,
          };
        }
      }
      return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_TARGET_AGENCY;
}

export function saveTargetAgency(target: SavedTargetAgency): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
    window.dispatchEvent(new Event("tembusasn-target-agency-updated"));
  } catch {
    // ignore
  }
}
