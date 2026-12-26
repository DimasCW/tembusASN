import { Suspense } from "react";
import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { ReferralTracker } from "@/components/referral/referral-tracker";
import { siteConfig } from "@/lib/config";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const seoTitle =
  "TembusASN (Tembus ASN) — Try Out CPNS Gratis & Simulasi CAT SKD BKN 2026–2027";
const seoDescription =
  "Tembus ASN (TembusASN): platform Try Out CPNS gratis online berstandar CAT SKD BKN 2026–2027 (KepmenPANRB 674/2026). Gratis kerjakan 30 paket (3.300 soal) + 33 paket Eksklusif VIP Ultra HOTS (total 6.930 soal), Mode Drilling, Bank Salah, 48 Flashcard & Roadmap 30 Hari.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: "TembusASN (Tembus ASN)",
  title: {
    default: seoTitle,
    template: `%s | TembusASN (Tembus ASN)`,
  },
  description: seoDescription,
  keywords: [
    "tembus asn",
    "tembusasn",
    "try out cpns",
    "try out cpns gratis",
    "tryout cpns",
    "tryout cpns gratis",
    "try out skd cpns",
    "try out cat bkn",
    "try out cpns 2026",
    "try out cpns 2027",
    "simulasi cat bkn",
    "soal skd cpns",
    "soal tiu figural",
    "twk tiu tkp",
    "passing grade cpns",
    "latihan soal cpns online",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteConfig.url,
    siteName: "TembusASN — Try Out CPNS Gratis",
    title: seoTitle,
    description: seoDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

const jsonLdSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "TembusASN",
      alternateName: ["Tembus ASN", "TembusASN CPNS", "Try Out CPNS TembusASN"],
      url: siteConfig.url,
      description: seoDescription,
      inLanguage: "id-ID",
    },
    {
      "@type": "EducationalOrganization",
      name: "TembusASN",
      alternateName: "Tembus ASN",
      url: siteConfig.url,
      description: seoDescription,
    },
    {
      "@type": "WebApplication",
      name: "TembusASN — Try Out CPNS Gratis & CAT SKD BKN",
      alternateName: "Tembus ASN",
      url: siteConfig.url,
      applicationCategory: "EducationalApplication",
      operatingSystem: "All",
      inLanguage: "id-ID",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "IDR",
      },
    },
  ],
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('tembusasn_theme');
    var root = document.documentElement;
    if (t === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
      </head>
      <body className="min-h-screen bg-[#0A0A0C] text-[#F4F4F6] antialiased selection:bg-[#00D2FF]/25 selection:text-white">
        <Suspense fallback={null}>
          <PageViewTracker />
          <ReferralTracker />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
