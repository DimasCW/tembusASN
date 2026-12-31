import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { InstitutionStrip } from "@/components/landing/institution-strip";
import { FeaturesBento } from "@/components/landing/features-bento";
import { ExplanationShowcase } from "@/components/landing/explanation-showcase";
import { ComparisonSection } from "@/components/landing/comparison-section";
import { ReferralSection } from "@/components/landing/referral-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";

const homepageFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Apa saja yang bisa langsung dicoba gratis di TembusASN?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Kamu bisa langsung kerjakan 3 paket tryout pembuka (330 soal TWK, TIU Figural, dan TKP edisi 2026–2027) secara gratis, lengkap dengan Mode Drilling, Bank Salah, 48 Flashcard Audio, Roadmap 30 Hari, Arena By-1, serta pembahasan lengkap gratis di Paket #01. Kalau butuh latihan penuh, ada 60 paket Premium sesuai KepmenPANRB 674/2026 (total 63 paket / 6.930 soal).",
      },
    },
    {
      "@type": "Question",
      name: "Apakah tampilan dan penilaiannya sudah sesuai standar CAT BKN?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ya. Setiap paket berisi 110 soal (30 TWK, 35 TIU termasuk Figural gambar A–E, dan 45 TKP skala nilai 1–5) dengan waktu 100 menit serta perhitungan Passing Grade otomatis TWK 65, TIU 80, dan TKP 166.",
      },
    },
    {
      "@type": "Question",
      name: "Bagaimana cara kerja program referral TembusASN?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Semua akun, termasuk akun gratis, otomatis punya link referral sendiri. Setiap teman yang upgrade lewat linkmu, kamu langsung mendapat komisi Rp 15.000 (1 Tahun) atau Rp 25.000 (Selamanya) yang bisa dicairkan (minimal Rp 50.000) atau ditukar jadi akses penuh gratis.",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A] dark:bg-[#0C0F14] dark:text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageFaqSchema) }}
      />
      <Navbar />
      <main>
        <HeroSection />
        <InstitutionStrip />
        <FeaturesBento />
        <ExplanationShowcase />
        <ComparisonSection />
        <ReferralSection />
        <TestimonialsSection />
        <FaqSection />
      </main>
      <FinalCtaAndFooter />
    </div>
  );
}
