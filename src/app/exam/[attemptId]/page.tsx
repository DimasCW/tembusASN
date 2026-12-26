import { notFound, redirect } from "next/navigation";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getAttemptById, getPackageBySlug, getQuestionsForPackageId } from "@/lib/exam/attempt-store";
import { stripSensitiveQuestionFields } from "@/lib/exam/seed-packages";
import { ExamWorkspace } from "@/components/exam/exam-workspace";

interface ExamPageProps {
  params: Promise<{ attemptId: string }>;
}

export default async function ExamPage({ params }: ExamPageProps) {
  const { attemptId } = await params;

  const session = await getAuthenticatedSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/exam/${attemptId}`)}`);
  }

  const attempt = await getAttemptById(attemptId, session.userId);
  if (!attempt) {
    notFound();
  }

  if (attempt.status === "submitted") {
    redirect(`/result/${attempt.id}`);
  }

  // KEAMANAN: Pastikan paket Eksklusif VIP (is_free=false) tetap terkunci jika langganan tidak aktif
  const pkgMeta = await getPackageBySlug(attempt.packageSlug);
  if (pkgMeta && !pkgMeta.is_free && !session.isPremium && session.role !== "admin") {
    redirect(`/tryout/${pkgMeta.slug}`);
  }

  const fullQuestions = await getQuestionsForPackageId(attempt.packageId);
  if (fullQuestions.length === 0) {
    notFound();
  }

  // KEAMANAN: Hapus 100% kunci jawaban & pembahasan di server sebelum dikirim ke browser!
  const safeQuestions = fullQuestions.map(stripSensitiveQuestionFields);

  return (
    <ExamWorkspace
      attemptId={attempt.id}
      packageTitle={attempt.packageTitle}
      expiresAt={attempt.expiresAt}
      questions={safeQuestions}
      initialDraft={attempt.draftAnswers}
      participantName={session.fullName}
    />
  );
}
