import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { PackageBrowser } from "@/components/dashboard/package-browser";

interface PackagesPageProps {
  searchParams: Promise<{ year?: string; access?: string }>;
}

export default async function DashboardPackagesPage({ searchParams }: PackagesPageProps) {
  const params = await searchParams;
  const ctx = await getDashboardContext("/dashboard/packages");

  const parsedYear = params.year ? Number.parseInt(params.year, 10) : NaN;
  const initialYear = Number.isFinite(parsedYear) ? parsedYear : "all";
  const initialAccess =
    params.access === "free" ||
    params.access === "soal_gratis" ||
    params.access === "vip" ||
    params.access === "locked"
      ? params.access
      : "all";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
          Bank Paket Tryout
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Katalog Paket SKD Multi-Edisi
        </h1>
        <p className="mt-1 text-sm text-[#9A9AA6]">
          Seluruh paket Tryout SKD (TWK, TIU, TKP) tersusun berdasarkan tahun CPNS dan kategori
          agar tetap mudah dicari seiring bertambahnya bank soal.
        </p>
      </div>

      <PackageBrowser
        key={`${initialYear}-${initialAccess}`}
        packages={ctx.packages}
        isPremium={ctx.isPremium}
        initialYear={initialYear}
        initialAccess={initialAccess}
        defaultView="list"
        pageSize={10}
      />
    </div>
  );
}
