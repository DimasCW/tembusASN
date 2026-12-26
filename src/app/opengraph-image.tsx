import { ImageResponse } from "next/og";

export const alt =
  "TembusASN (Tembus ASN) — Try Out CPNS Gratis & Simulasi CAT SKD BKN 2026–2027";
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
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 82% 18%, rgba(0,210,255,0.22), transparent 45%), radial-gradient(circle at 18% 85%, rgba(139,92,246,0.2), transparent 45%), linear-gradient(135deg, #090B12 0%, #0F1422 55%, #120F24 100%)",
          color: "#F8FAFC",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Top Row: Brand & Tag */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "linear-gradient(135deg, #0E2336, #1E1B4B)",
                border: "1px solid rgba(0,210,255,0.45)",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: 5,
                paddingBottom: 10,
              }}
            >
              <div style={{ width: 8, height: 14, borderRadius: 3, background: "#38BDF8" }} />
              <div style={{ width: 8, height: 22, borderRadius: 3, background: "#00D2FF" }} />
              <div style={{ width: 8, height: 28, borderRadius: 3, background: "#67E8F9" }} />
            </div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: -0.5 }}>
              <span style={{ color: "#FFFFFF" }}>Tembus</span>
              <span style={{ color: "#00D2FF" }}>ASN</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid rgba(52,211,153,0.45)",
              background: "rgba(16,185,129,0.14)",
              color: "#6EE7B7",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            Try Out CPNS Gratis • 2026 &amp; 2027
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 980 }}>
          <div
            style={{
              fontSize: 58,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: -1.2,
              color: "#FFFFFF",
            }}
          >
            Try Out CPNS Gratis &amp; Simulasi CAT SKD BKN Super HOTS
          </div>
          <div style={{ fontSize: 26, color: "#B8C4D8", lineHeight: 1.4 }}>
            63 Paket (6.930 Soal: 30 Gratis + 33 Eksklusif VIP 674/2026) • Mode Drilling • Bank Salah
            • 48 Flashcard • Roadmap 30 Hari
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", gap: 28, fontSize: 21, color: "#CBD5E1" }}>
            <span>✓ 110 Soal • 100 Menit</span>
            <span>✓ 378 Figural Visual A–E</span>
            <span>✓ Passing Grade Otomatis</span>
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#7DE2FF" }}>
            tembusasn.my.id
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
