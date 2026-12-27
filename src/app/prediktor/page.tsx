import type { Metadata } from "next";
import { Navbar } from "@/components/landing/navbar";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { buildUserPsychometricReport } from "@/lib/learning/psychometric-engine";
import { ensureUserReferralCode } from "@/lib/referral/referral-store";
import { PredictorWrappedWorkspace } from "@/components/learning/predictor-wrapped-workspace";

export const metadata: Metadata = {
  title: "Prediktor Peluang Tembus SKB CPNS 2026–2027 & Rapor Penyakit Ujian",
  description:
    "Simulasi gratis peluang lolos perankingan 3× formasi SKB CPNS 2026–2027 di 24 Instansi resmi (Kemenhut, Kemenkes, Kemenimipas, Kemenkeu, Kejaksaan, BPS) + Kartu Rapor Pejuang 9:16.",
};

export default async function PublicPrediktorPage() {
  const session = await getAuthenticatedSession();
  const [report, referralCode] = session
    ? await Promise.all([
        buildUserPsychometricReport(session.userId),
        ensureUserReferralCode({
          userId: session.userId,
          fullName: session.fullName,
          email: session.email,
        }),
      ])
    : [await buildUserPsychometricReport("00000000-0000-0000-0000-000000000000"), null];

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <PredictorWrappedWorkspace
          report={report}
          userName={session?.fullName ?? "Pejuang CPNS 2027"}
          isLoggedIn={Boolean(session)}
          isPremium={Boolean(session && (session.isPremium || session.role === "admin"))}
          referralCode={referralCode}
        />
      </main>
      <FinalCtaAndFooter />
    </div>
  );
}
