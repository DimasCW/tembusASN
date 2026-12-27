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
          background: "#FAF9F5",
          color: "#18181B",
          fontFamily: "system-ui, sans-serif",
          border: "16px solid #F3F1EA",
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
                background: "#0F766E",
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
              <span style={{ color: "#18181B" }}>Tembus</span>
              <span style={{ color: "#0F766E" }}>ASN</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid rgba(15,118,110,0.25)",
              background: "#ECFDF5",
              color: "#0F766E",
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            CPNS 2026 &amp; 2027 · KepmenPANRB 674/2026
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 960 }}>
          <div
            style={{
              fontSize: 56,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: -1.4,
              color: "#18181B",
            }}
          >
            Latihan SKD CPNS yang tenang, rapi, dan bisa langsung mulai gratis.
          </div>
          <div style={{ fontSize: 25, color: "#52525B", lineHeight: 1.45 }}>
            30 paket gratis + 33 paket VIP (6.930 soal TWK, TIU Figural, TKP), pembahasan enak
            dibaca dari nol, Arena By-1, dan Bank Salah otomatis.
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #E5E1D8",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", gap: 30, fontSize: 20, color: "#3F3F46", fontWeight: 600 }}>
            <span>110 Soal · 100 Menit</span>
            <span>378 Figural Gambar A–E</span>
            <span>Passing Grade Otomatis</span>
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#0F766E" }}>
            tembusasn.my.id
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
