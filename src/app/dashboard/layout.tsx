import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { SidebarShell } from "@/components/dashboard/sidebar-shell";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const ctx = await getDashboardContext("/dashboard");
  const editionYears = Array.from(
    new Set(ctx.packages.map((pkg) => pkg.edition_year))
  ).sort((a, b) => b - a);

  return (
    <SidebarShell
      userName={ctx.userName}
      userEmail={ctx.userEmail}
      userRole={ctx.userRole}
      planType={ctx.planType}
      isPremium={ctx.isPremium}
      totalPackages={ctx.packages.length}
      editionYears={editionYears}
    >
      {children}
    </SidebarShell>
  );
}
