import { redirect } from "next/navigation";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { listPublishedPackageSummaries } from "@/lib/admin/package-store";
import { SidebarShell } from "@/components/dashboard/sidebar-shell";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, packages] = await Promise.all([
    getAuthenticatedSession(),
    listPublishedPackageSummaries(),
  ]);

  if (!session) {
    redirect("/login?next=/dashboard");
  }

  const editionYears = Array.from(
    new Set(packages.map((pkg) => pkg.edition_year))
  ).sort((a, b) => b - a);

  return (
    <SidebarShell
      userName={session.fullName}
      userEmail={session.email}
      userRole={session.role}
      planType={session.planType}
      isPremium={session.isPremium}
      totalPackages={packages.length}
      editionYears={editionYears}
    >
      {children}
    </SidebarShell>
  );
}
