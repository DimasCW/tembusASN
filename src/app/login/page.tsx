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
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#FAF9F5] px-4 py-12 dark:bg-[#111110]">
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
