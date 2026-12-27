import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { hasFreeExplanationAccess } from "@/lib/config";
import { DRILL_TOPICS_BY_SUBTEST, matchesDrillTopic } from "@/lib/drilling/catalog";
import {
  getAttemptById,
  getLeaderboardForPackage,
  getQuestionsForPackageId,
} from "@/lib/exam/attempt-store";
import { calculateSkdScore } from "@/lib/exam/scoring";
import type { OptionKey, SubtestType } from "@/lib/types/database";
import {
  ResultReviewSection,
  type ReviewQuestionItem,
} from "@/components/result/result-review-section";
import { ShareScoreCard } from "@/components/result/share-score-card";
import { PostTryoutUpgradeCard } from "@/components/result/post-tryout-upgrade-card";
import { DuelChallengeButton } from "@/components/result/duel-challenge-button";
import { TargetAgencyCard } from "@/components/learning/target-agency-card";
import { ensureUserReferralCode } from "@/lib/referral/referral-store";
import {
  ResultInsightsPanel,
  type SlowQuestionItem,
  type WeakTopicRecipe,
} from "@/components/result/result-insights-panel";
import { FocusAudioToggle } from "@/components/learning/focus-audio-toggle";

interface ResultPageProps {
  params: Promise<{ attemptId: string }>;
}

export default async function ResultPage({ params }: ResultPageProps) {
  const { attemptId } = await params;

  const session = await getAuthenticatedSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/result/${attemptId}`)}`);
  }

  const attempt = await getAttemptById(attemptId, session.userId);
  if (!attempt) {
    notFound();
  }

  if (attempt.status !== "submitted") {
    redirect(`/exam/${attempt.id}`);
  }

  const [questions, pkgLeaderboard, myRefCode] = await Promise.all([
    getQuestionsForPackageId(attempt.packageId),
    getLeaderboardForPackage(attempt.packageSlug),
    ensureUserReferralCode({
      userId: session.userId,
      fullName: session.fullName,
      email: session.email,
    }),
  ]);
  const myRankEntry = pkgLeaderboard.entries.find((e) => e.userId === session.userId);
  const flatAnswers: Record<string, OptionKey | null> = {};
  for (const [qId, entry] of Object.entries(attempt.draftAnswers)) {
    flatAnswers[qId] = entry?.selectedKey ?? null;
  }

  const breakdown = calculateSkdScore(questions, flatAnswers, {
    pg_twk: attempt.pgTwk,
    pg_tiu: attempt.pgTiu,
    pg_tkp: attempt.pgTkp,
  });

  // 1) Hitung jumlah soal salah (TWK/TIU < 5, TKP <= 3) yang otomatis masuk Bank Salah
  let mistakesAddedCount = 0;
  for (const q of questions) {
    const pts = breakdown.perQuestionPoints[q.id] ?? 0;
    if (q.subtest === "TKP" ? pts <= 3 : pts < 5) {
      mistakesAddedCount++;
    }
  }

  // 2) Diagnosa 3 topik terlemah untuk Resep Belajar 1-Klik -> Drilling
  const drillAgg = new Map<
    string,
    { subtest: SubtestType; drillTopicId: string; topicLabel: string; earned: number; max: number; count: number }
  >();
  for (const q of questions) {
    const candidates = (DRILL_TOPICS_BY_SUBTEST[q.subtest] ?? []).filter(
      (opt) => opt.id !== "ALL"
    );
    const matched = candidates.find((opt) => matchesDrillTopic(q.subtest, opt.id, q.topic));
    const drillId = matched?.id ?? "ALL";
    const drillLabel = matched?.label ?? `Semua Topik ${q.subtest}`;
    const key = `${q.subtest}:${drillId}`;
    const entry = drillAgg.get(key) ?? {
      subtest: q.subtest,
      drillTopicId: drillId,
      topicLabel: drillLabel,
      earned: 0,
      max: 0,
      count: 0,
    };
    entry.earned += breakdown.perQuestionPoints[q.id] ?? 0;
    entry.max += 5;
    entry.count += 1;
    drillAgg.set(key, entry);
  }
  const weakRecipes: WeakTopicRecipe[] = Array.from(drillAgg.values())
    .map((e) => ({
      subtest: e.subtest,
      topicLabel: e.topicLabel,
      drillTopicId: e.drillTopicId,
      accuracyPct: e.max > 0 ? Math.round((e.earned / e.max) * 100) : 0,
      lostPoints: Math.max(0, e.max - e.earned),
      questionCount: e.count,
    }))
    .filter((r) => r.accuracyPct < 80 && r.lostPoints > 0)
    .sort((a, b) => b.lostPoints - a.lostPoints || a.accuracyPct - b.accuracyPct)
    .slice(0, 3);

  // 3) Radar Waktu Per Soal (jika draftAnswers menyimpan timeSpentSec)
  const timedQuestions: SlowQuestionItem[] = [];
  let totalTrackedSec = 0;
  for (const q of questions) {
    const sec = Number(attempt.draftAnswers[q.id]?.timeSpentSec ?? 0);
    if (sec > 0) {
      totalTrackedSec += sec;
      timedQuestions.push({
        orderNumber: q.order_number,
        subtest: q.subtest,
        topic: q.topic,
        seconds: sec,
        earnedPoints: breakdown.perQuestionPoints[q.id] ?? 0,
      });
    }
  }
  const avgSecondsPerQuestion =
    timedQuestions.length > 0 ? Math.round(totalTrackedSec / timedQuestions.length) : null;
  const overBudgetCount = timedQuestions.filter((t) => t.seconds > 75).length;
  const slowQuestions = [...timedQuestions]
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, 5);

  const maxTwk = questions.filter((q) => q.subtest === "TWK").length * 5;
  const maxTiu = questions.filter((q) => q.subtest === "TIU").length * 5;
  const maxTkp = questions.filter((q) => q.subtest === "TKP").length * 5;
  const maxTotal = maxTwk + maxTiu + maxTkp;

  // KEAMANAN 100%: Kirim kunci & pembahasan hanya jika akun Akses Penuh/Admin ATAU paket Super HOTS #01 (2026)
  const isFreeExplanationPkg = hasFreeExplanationAccess(attempt.packageSlug);
  const canViewExplanations = session.isPremium || session.role === "admin" || isFreeExplanationPkg;

  const reviewQuestions: ReviewQuestionItem[] | null = canViewExplanations
    ? questions.map((q) => ({
        id: q.id,
        order_number: q.order_number,
        subtest: q.subtest,
        topic: q.topic,
        question_text: q.question_text,
        image_url: q.image_url ?? null,
        options: q.options,
        selectedKey: flatAnswers[q.id] ?? null,
        earnedPoints: breakdown.perQuestionPoints[q.id] ?? 0,
        answerKey: q.answer_key,
        explanation: q.explanation,
      }))
    : null;

  const subtestCards = [
    {
      code: "TWK",
      name: "Tes Wawasan Kebangsaan",
      score: attempt.scoreTwk,
      pg: attempt.pgTwk,
      max: maxTwk || 150,
      passed: breakdown.passedTwk,
      bar: "from-[#00D2FF] to-sky-400",
    },
    {
      code: "TIU",
      name: "Tes Intelegensia Umum",
      score: attempt.scoreTiu,
      pg: attempt.pgTiu,
      max: maxTiu || 175,
      passed: breakdown.passedTiu,
      bar: "from-[#8B5CF6] to-fuchsia-400",
    },
    {
      code: "TKP",
      name: "Tes Karakteristik Pribadi",
      score: attempt.scoreTkp,
      pg: attempt.pgTkp,
      max: maxTkp || 225,
      passed: breakdown.passedTkp,
      bar: "from-emerald-400 to-teal-300",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0A0A0C]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/dashboard" />
          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            <div className="hidden sm:block">
              <FocusAudioToggle compact />
            </div>
            <Link
              href={`/dashboard/leaderboard?pkg=${encodeURIComponent(attempt.packageSlug)}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#D4D4E0] hover:border-white/[0.2] hover:text-white"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              Peringkat
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A9AA6] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero Score Summary Card */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#121215] p-6 sm:p-8">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-24 right-0 h-64 w-96 rounded-full blur-3xl ${
              attempt.passedPg ? "bg-emerald-500/15" : "bg-rose-500/15"
            }`}
          />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                  attempt.passedPg
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-300"
                }`}
              >
                {attempt.passedPg ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    LULUS PASSING GRADE SKD
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    BELUM MEMENUHI PASSING GRADE
                  </>
                )}
              </span>

              <h1 className="mt-3 text-xl font-bold text-white sm:text-2xl">
                {attempt.packageTitle}
              </h1>
              <p className="mt-1 text-xs text-[#9A9AA6]">
                Diselesaikan pada{" "}
                {new Date(attempt.submittedAt ?? attempt.startedAt).toLocaleString("id-ID", {
                  dateStyle: "long",
                  timeStyle: "short",
                })}
              </p>
            </div>

            <div className="flex items-center gap-5">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0E] px-5 py-3.5 text-center">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#8C8C9A]">
                  Total Skor
                </div>
                <div className="mt-1 font-mono text-3xl font-extrabold text-white">
                  {attempt.totalScore}
                  <span className="text-sm font-medium text-[#6C6C7A]">/{maxTotal}</span>
                </div>
              </div>

              <Link
                href={`/tryout/${attempt.packageSlug}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/[0.08]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ulangi
              </Link>
            </div>
          </div>

          {/* 3 Subtest Passing Grade Breakdown Cards */}
          <div className="relative mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            {subtestCards.map((card) => {
              const pct = Math.min(100, Math.round((card.score / card.max) * 100));
              const pgPct = Math.min(100, Math.round((card.pg / card.max) * 100));
              return (
                <div
                  key={card.code}
                  className="rounded-2xl border border-white/[0.08] bg-[#0C0C0F] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{card.code}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        card.passed
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {card.passed ? "Lulus PG" : "Di Bawah PG"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#7A7A88]">{card.name}</p>

                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="font-mono text-2xl font-bold text-white">{card.score}</span>
                    <span className="text-xs text-[#8C8C9A]">
                      PG: <strong className="text-white">{card.pg}</strong> / {card.max}
                    </span>
                  </div>

                  <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${card.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                    <div
                      title={`Ambang batas PG ${card.pg}`}
                      className="absolute inset-y-0 w-0.5 bg-white/80"
                      style={{ left: `${pgPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {/* Shareable Score Card + Duel 1-vs-1 Challenge (Gratis + Auto-Referral!) */}
          <div className="relative mt-6 space-y-3 border-t border-white/[0.08] pt-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <span className="text-xs text-[#9A9AA6]">
                Bagikan pencapaian tryoutmu ke IG Story / Status WA:
              </span>
              <ShareScoreCard
                participantName={session.fullName}
                packageTitle={attempt.packageTitle}
                scoreTwk={attempt.scoreTwk}
                scoreTiu={attempt.scoreTiu}
                scoreTkp={attempt.scoreTkp}
                pgTwk={attempt.pgTwk}
                pgTiu={attempt.pgTiu}
                pgTkp={attempt.pgTkp}
                totalScore={attempt.totalScore}
                maxTotal={maxTotal}
                passedPg={attempt.passedPg}
                rank={myRankEntry?.rank ?? null}
                totalParticipants={pkgLeaderboard.entries.length}
                referralCode={myRefCode}
              />
            </div>

            {myRefCode && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3.5 py-2 text-[11px] text-emerald-200/95">
                🎁 Kode referralmu{" "}
                <strong className="font-mono text-white">{myRefCode}</strong> otomatis tertempel di
                Kartu Skor 9:16 &amp; tautan share — teman dapat diskon Rp 2rb–3rb, kamu dapat
                komisi Rp 4rb–10rb per teman!
              </div>
            )}

            <div className="flex flex-col justify-between gap-3 border-t border-white/[0.06] pt-3 sm:flex-row sm:items-center">
              <span className="text-xs text-purple-200/90">
                ⚔️ Ajak teman adu skor di paket ini (otomatis tempel kode referralmu):
              </span>
              <DuelChallengeButton
                packageSlug={attempt.packageSlug}
                packageTitle={attempt.packageTitle}
                challengerName={session.fullName}
                scoreTwk={attempt.scoreTwk}
                scoreTiu={attempt.scoreTiu}
                scoreTkp={attempt.scoreTkp}
                totalScore={attempt.totalScore}
                referralCode={myRefCode}
              />
            </div>
          </div>
        </section>

        {/* Target Instansi Impian (Personal Goal Tracker) */}
        <TargetAgencyCard currentScore={attempt.totalScore} scoreLabel="Skor Tryout Ini" />

        {/* Zona Aman 3x Formasi + Resep Belajar 1-Klik + Radar Waktu + Komunitas WA */}
        <ResultInsightsPanel
          canShowQuestionPoints={canViewExplanations}
          totalScore={attempt.totalScore}
          passedPg={attempt.passedPg}
          scoreTwk={attempt.scoreTwk}
          scoreTiu={attempt.scoreTiu}
          scoreTkp={attempt.scoreTkp}
          weakRecipes={weakRecipes}
          slowQuestions={slowQuestions}
          avgSecondsPerQuestion={avgSecondsPerQuestion}
          overBudgetCount={overBudgetCount}
          mistakesAddedCount={mistakesAddedCount}
        />

        {/* Trigger Konversi Pasca-Tryout (Non-Intrusive, Jujur 24 Jam dari Waktu Submit) */}
        {!session.isPremium && session.role !== "admin" && (
          <PostTryoutUpgradeCard
            totalScore={attempt.totalScore}
            passedPg={attempt.passedPg}
            submittedAtIso={attempt.submittedAt}
            isFreeExplanationPkg={isFreeExplanationPkg}
          />
        )}

        {/* Topic Mastery Breakdown */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <BarChart3 className="h-4 w-4 text-[#00D2FF]" />
                Analisis Penguasaan per Sub-Materi
              </h2>
              <p className="mt-0.5 text-xs text-[#8C8C9A]">
                Ketahui topik mana yang sudah kuat dan mana yang masih perlu diperdalam.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {breakdown.topicStats.map((stat) => {
              const ratio =
                stat.maxPossible > 0
                  ? Math.round((stat.earned / stat.maxPossible) * 100)
                  : 0;
              return (
                <div
                  key={`${stat.subtest}-${stat.topic}`}
                  className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-[#E0E0EA]">
                      <span className="mr-1.5 font-mono text-[10px] font-bold text-[#00D2FF]">
                        {stat.subtest}
                      </span>
                      {stat.topic}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold text-white">
                      {stat.earned}/{stat.maxPossible} ({ratio}%)
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={`h-full rounded-full ${
                        ratio >= 80
                          ? "bg-emerald-400"
                          : ratio >= 50
                            ? "bg-[#00D2FF]"
                            : "bg-rose-400"
                      }`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Kunci Jawaban & Pembahasan (Gratis penuh di HOTS #01 2026 & 2027; Server-Side Paywall di Paket Lanjutan) */}
        <ResultReviewSection
          totalQuestions={questions.length}
          reviewQuestions={reviewQuestions}
          isFreePreviewBanner={!session.isPremium && session.role !== "admin" && isFreeExplanationPkg}
        />
      </main>
    </div>
  );
}
