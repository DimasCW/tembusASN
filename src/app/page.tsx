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

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0C]">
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
