import { listAllManagedPackages } from "@/lib/admin/package-store";
import { PackagesManager } from "@/components/admin/packages-manager";

export default async function AdminPackagesPage() {
  const packages = await listAllManagedPackages();
  return <PackagesManager initialPackages={packages} />;
}
