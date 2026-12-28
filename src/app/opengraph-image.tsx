import { ImageResponse } from "next/og";

export const alt =
  "TembusASN — Latihan Try Out CPNS & Simulasi CAT SKD BKN 2026–2027";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: "#FFFFFF",
          color: "#0F172A",
          fontFamily: "system-ui, sans-serif",
          borderTop: "10px solid #1D4ED8",
        }}
      >
        {/* Top Row: Brand & Edition */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "#1D4ED8",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: 5,
                paddingBottom: 10,
              }}
            >
              <div style={{ width: 8, height: 14, borderRadius: 3, background: "rgba(255,255,255,0.82)" }} />
              <div style={{ width: 8, height: 22, borderRadius: 3, background: "rgba(255,255,255,0.92)" }} />
              <div style={{ width: 8, height: 28, borderRadius: 3, background: "#FFFFFF" }} />
            </div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: -0.6 }}>
              <span style={{ color: "#0F172A" }}>Tembus</span>
              <span style={{ color: "#1D4ED8" }}>ASN</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 8,
              border: "1px solid #BFDBFE",
              background: "#EFF6FF",
              color: "#1D4ED8",
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            CPNS 2026 &amp; 2027 · KepmenPANRB 674/2026
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 980 }}>
          <div
            style={{
              fontSize: 56,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: -1.4,
              color: "#0F172A",
            }}
          >
            Belajar SKD CPNS nggak harus ribet, yang penting terukur tiap hari.
          </div>
          <div style={{ fontSize: 25, color: "#475569", lineHeight: 1.45 }}>
            3 paket gratis + 60 paket Premium (6.930 soal TWK, TIU Figural, TKP), pembahasan enak
            dibaca dari nol, Arena By-1, dan Bank Salah otomatis.
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #E2E8F0",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", gap: 30, fontSize: 20, color: "#334155", fontWeight: 600 }}>
            <span>110 Soal · 100 Menit</span>
            <span>378 Figural Gambar A–E</span>
            <span>Passing Grade Otomatis</span>
          </div>
          <div
            style={{
              fontSize: 21,
              fontWeight: 800,
              color: "#0F172A",
              background: "#FEF08A",
              padding: "4px 12px",
              borderRadius: 6,
            }}
          >
            tembusasn.my.id
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
