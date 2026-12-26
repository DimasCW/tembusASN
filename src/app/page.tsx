import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { InstitutionStrip } from "@/components/landing/institution-strip";
import { PainShiftSection } from "@/components/landing/pain-shift-section";
import { FeaturesBento } from "@/components/landing/features-bento";
import { ProgramsShowcase } from "@/components/landing/programs-showcase";
import { ExplanationShowcase } from "@/components/landing/explanation-showcase";
import { ComparisonSection } from "@/components/landing/comparison-section";
import { ReferralSection } from "@/components/landing/referral-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";

const homepageFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Apa saja yang bisa dicoba gratis di Try Out CPNS TembusASN (Tembus ASN)?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Di TembusASN (Tembus ASN), kamu bisa mengerjakan 30 paket Try Out CPNS gratis (3.300 soal TWK, TIU Figural, TKP untuk edisi 2026 & 2027), Mode Drilling 18 Topik, Bank Salah Otomatis, 48 Flashcard Sakti, Catatan H-3, Roadmap 30 Hari, Radar Waktu, serta bonus kunci & pembahasan penuh gratis di Paket HOTS #01 (2026 & 2027). Tersedia pula 33 paket Eksklusif VIP Ultra HOTS (total 63 paket / 6.930 soal selaras KepmenPANRB 674/2026) bagi akun berlangganan.",
      },
    },
    {
      "@type": "Question",
      name: "Apakah Try Out SKD CPNS di TembusASN sesuai standar CAT BKN?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ya. Setiap paket berisi 110 soal (30 TWK, 35 TIU termasuk Figural visual A-E, dan 45 TKP skala poin 1-5) dengan timer 100 menit serta penilaian Passing Grade otomatis TWK 65, TIU 80, dan TKP 166.",
      },
    },
    {
      "@type": "Question",
      name: "Bagaimana cara kerja Program Referral & Bagi Hasil TembusASN?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Setiap akun termasuk akun gratis mendapat link referral unik. Teman yang upgrade mendapat diskon Rp 2.000-Rp 3.000, sementara pengajak menerima komisi Rp 4.000-Rp 10.000 yang bisa dicairkan tunai (min. Rp 25.000) atau ditukar menjadi Akses Premium gratis.",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageFaqSchema) }}
      />
      <Navbar />
      <main>
        <HeroSection />
        <InstitutionStrip />
        <PainShiftSection />
        <FeaturesBento />
        <ProgramsShowcase />
        <ExplanationShowcase />
        <ComparisonSection />
        <ReferralSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <FaqSection />
      </main>
      <FinalCtaAndFooter />
    </div>
  );
}
