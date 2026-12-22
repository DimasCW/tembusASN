import { redirect } from "next/navigation";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getAuthenticatedSession();
  if (!session) {
    redirect("/login?next=/admin");
  }
  if (session.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <AdminShell adminName={session.fullName} adminEmail={session.email}>
      {children}
    </AdminShell>
  );
}
