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

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "tryout cpns",
    "simulasi cat bkn",
    "soal skd cpns",
    "twk tiu tkp",
    "passing grade cpns",
    "tembusasn",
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
