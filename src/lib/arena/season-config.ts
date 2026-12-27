export interface ArenaSeasonInfo {
  seasonNumber: number;
  title: string;
  subtitle: string;
  endsAtIso: string;
  daysLeft: number;
  prizes: Array<{
    rank: 1 | 2 | 3;
    medal: string;
    reward: string;
    badge: string;
  }>;
}

/**
 * Menghitung Season Arena By-1 bulanan secara otomatis (tidak pernah kedaluwarsa).
 * Season 1 dimulai Desember 2026 — berakhir akhir Januari 2027 (selaras jelang SKD Feb 2027),
 * lalu otomatis bergulir tiap bulan berikutnya.
 */
export function getCurrentArenaSeason(now = new Date()): ArenaSeasonInfo {
  const s1End = new Date("2027-01-31T16:59:59.000Z"); // 31 Jan 2027 23:59 WIB
  let seasonNumber = 1;
  let endDate = s1End;

  if (now.getTime() > s1End.getTime()) {
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth(); // 0-based
    const monthsSinceJan2027 = (year - 2027) * 12 + month;
    seasonNumber = Math.max(2, monthsSinceJan2027 + 1);
    endDate = new Date(Date.UTC(year, month + 1, 0, 16, 59, 59));
  }

  const diffMs = Math.max(0, endDate.getTime() - now.getTime());
  const daysLeft = Math.max(1, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));

  return {
    seasonNumber,
    title: `Season ${seasonNumber} · Liga Garuda ASN`,
    subtitle: "Kejar Top 3 Klasemen sebelum season ditutup untuk raih hadiah VIP gratis!",
    endsAtIso: endDate.toISOString(),
    daysLeft,
    prizes: [
      {
        rank: 1,
        medal: "🥇",
        reward: "Akses Selamanya Gratis (Rp 35rb)",
        badge: `Legenda S${seasonNumber}`,
      },
      {
        rank: 2,
        medal: "🥈",
        reward: "Akses Selamanya Gratis (Rp 35rb)",
        badge: `Runner-Up S${seasonNumber}`,
      },
      {
        rank: 3,
        medal: "🥉",
        reward: "Akses 1 Tahun Gratis (Rp 15rb)",
        badge: `Top 3 S${seasonNumber}`,
      },
    ],
  };
}
