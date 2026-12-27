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
  "TembusASN — Latihan Try Out CPNS & Simulasi CAT SKD BKN 2026–2027";
const seoDescription =
  "Teman latihan Try Out CPNS online berstandar CAT SKD BKN 2026–2027 sesuai KepmenPANRB 674/2026. Mulai gratis di 30 paket soal (3.300 soal) + 33 paket VIP lanjutan, pembahasan enak dibaca, Arena By-1, Drilling, dan Bank Salah.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: "TembusASN",
  title: {
    default: seoTitle,
    template: `%s | TembusASN`,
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
    siteName: "TembusASN",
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
      name: "TembusASN — Latihan Try Out CPNS & CAT SKD BKN",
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
    var t = localStorage.getItem('tembusasn_theme_v2');
    var root = document.documentElement;
    if (t === 'dark') {
      root.classList.remove('light');
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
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
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} light`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
      </head>
      <body className="min-h-screen bg-[#FAF9F5] text-[#18181B] antialiased transition-colors duration-200 dark:bg-[#111110] dark:text-[#F4F3EE]">
        <Suspense fallback={null}>
          <PageViewTracker />
          <ReferralTracker />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
