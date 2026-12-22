import { notFound } from "next/navigation";
import { getManagedPackageById } from "@/lib/admin/package-store";
import { QuestionManager } from "@/components/admin/question-manager";

interface AdminPackageQuestionsPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminPackageQuestionsPage({
  params,
}: AdminPackageQuestionsPageProps) {
  const { id } = await params;
  const pkg = await getManagedPackageById(id);
  if (!pkg) {
    notFound();
  }

  return <QuestionManager pkg={pkg} />;
}
