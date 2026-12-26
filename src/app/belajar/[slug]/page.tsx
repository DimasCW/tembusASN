import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Lightbulb,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";
import { InteractiveMiniQuiz } from "@/components/belajar/interactive-mini-quiz";
import { BELAJAR_ARTICLES, getBelajarArticleBySlug } from "@/lib/belajar/articles";
import { siteConfig } from "@/lib/config";

export function generateStaticParams() {
  return BELAJAR_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getBelajarArticleBySlug(slug);
  if (!article) {
    return { title: "Panduan Tidak Ditemukan" };
  }

  return {
    title: article.title,
    description: article.description,
    keywords: article.keywords,
    alternates: {
      canonical: `${siteConfig.url}/belajar/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      url: `${siteConfig.url}/belajar/${article.slug}`,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
  };
}

export default async function BelajarArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getBelajarArticleBySlug(slug);
  if (!article) notFound();

  const relatedArticles = BELAJAR_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: `${siteConfig.url}/belajar/${article.slug}`,
  };

  const faqJsonLd =
    article.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/belajar"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A9AA6] transition-colors hover:text-[#7DE2FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Semua Panduan Belajar
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#7E7E8E]">
            <Clock className="h-3.5 w-3.5" />
            {article.readMinutes} menit baca
          </span>
        </div>

        {/* Article Header */}
        <article className="space-y-8">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-3 py-0.5 text-xs font-bold text-[#7DE2FF]">
                {article.category}
              </span>
              <span className="text-xs text-[#7E7E8E]">
                Diperbarui {article.updatedAt} • Gratis Tanpa Login
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {article.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#A4A4B4] sm:text-base">
              {article.description}
            </p>
          </header>

          {/* Jembatan Ingat / Quick Formula Card */}
          <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-500/12 via-[#151310] to-[#111216] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Lightbulb className="h-4 w-4" />
              {article.quickFormula.label}
            </div>
            <p className="mt-2.5 rounded-xl border border-white/[0.08] bg-black/35 px-4 py-3 font-mono text-sm font-bold text-white sm:text-base">
              {article.quickFormula.formula}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-amber-100/90 sm:text-sm">
              {article.quickFormula.tip}
            </p>
          </div>

          {/* Content Sections */}
          <div className="space-y-7">
            {article.sections.map((sec) => (
              <section
                key={sec.heading}
                className="rounded-2xl border border-white/[0.08] bg-[#121216] p-5 sm:p-7"
              >
                <h2 className="text-lg font-bold text-white sm:text-xl">{sec.heading}</h2>

                <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#C2C2D0]">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5">
                    {sec.bullets.map((b, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#D8D8E4]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D2FF]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.callout && (
                  <div className="mt-5 rounded-xl border border-[#00D2FF]/30 bg-[#00D2FF]/[0.07] p-4 text-xs leading-relaxed text-[#D4F3FF] sm:text-sm">
                    <strong className="font-bold text-[#7DE2FF]">Catatan Penting: </strong>
                    {sec.callout}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Interactive Mini Quiz */}
          <InteractiveMiniQuiz
            questions={article.quiz}
            drillHref={article.drillHref}
            drillLabel={article.drillLabel}
          />

          {/* FAQs */}
          {article.faqs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-white">Pertanyaan yang Sering Diajukan</h2>
              {article.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-white/[0.08] bg-[#121216] p-5"
                >
                  <h3 className="text-sm font-bold text-white">{faq.question}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#9A9AA6] sm:text-sm">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* WA Community & Full Access CTA */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] p-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <MessageCircle className="h-4 w-4" />
                  {siteConfig.community.channelName}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#B4C4BC]">
                  Gabung komunitas WhatsApp untuk diskusi soal harian, update CPNS 2027, dan tips
                  dari pejuang lainnya.
                </p>
              </div>
              <a
                href={siteConfig.community.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#05180E] hover:brightness-110"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Gabung WA Komunitas Gratis
              </a>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#00D2FF]/30 bg-[#00D2FF]/[0.07] p-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7DE2FF]">
                  <Sparkles className="h-4 w-4" />
                  63 Paket Tryout (6.930 Soal • 30 Gratis + 33 VIP)
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#B4C4D4]">
                  Latih kecepatanmu di simulasi CAT BKN 100 menit — Paket HOTS #01 gratis lengkap
                  dengan pembahasan penuh!
                </p>
              </div>
              <Link
                href="/login?mode=register"
                className="btn-glow mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-bold text-[#06090F]"
              >
                Buat Akun Gratis Sekarang
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>

          {/* Related Guides */}
          <section className="border-t border-white/[0.08] pt-8">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <BookOpen className="h-4 w-4 text-[#00D2FF]" />
              Panduan Belajar Lainnya
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/belajar/${rel.slug}`}
                  className="rounded-2xl border border-white/[0.08] bg-[#121216] p-4 transition-colors hover:border-[#00D2FF]/40"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7DE2FF]">
                    {rel.category}
                  </span>
                  <h3 className="mt-1.5 text-sm font-semibold leading-snug text-white">
                    {rel.shortTitle}
                  </h3>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7DE2FF]">
                    Baca panduan <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>

      <FinalCtaAndFooter />
    </div>
  );
}
