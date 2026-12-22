import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { InstitutionStrip } from "@/components/landing/institution-strip";
import { FeaturesBento } from "@/components/landing/features-bento";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <Navbar />
      <main>
        <HeroSection />
        <InstitutionStrip />
        <FeaturesBento />
        <HowItWorksSection />
        <TestimonialsSection />
      </main>
      <FinalCtaAndFooter />
    </div>
  );
}
