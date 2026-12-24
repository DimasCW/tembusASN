import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LoginForm } from "@/components/auth/login-form";

interface LoginPageProps {
  searchParams: Promise<{
    mode?: string;
    plan?: string;
    reason?: string;
    error?: string;
    next?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialMode = params.mode === "register" ? "register" : "login";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0A0A0C] px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.18)_0%,rgba(139,92,246,0.12)_45%,transparent_72%)] blur-3xl"
      />
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <div className="mb-8">
        <BrandLogo />
      </div>
      <LoginForm
        initialMode={initialMode}
        selectedPlan={params.plan}
        reason={params.reason}
        errorCode={params.error}
        nextPath={params.next}
      />
    </div>
  );
}
