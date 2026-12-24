import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { NotesWorkspace } from "@/components/learning/notes-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardNotesPage() {
  await getDashboardContext("/dashboard/notes");
  return <NotesWorkspace />;
}
