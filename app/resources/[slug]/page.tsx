import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ArticleCard from "@/components/resources/ArticleCard";
import ArticleCover from "@/components/resources/ArticleCover";
import NewsletterBanner from "@/components/resources/NewsletterBanner";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { ArrowLeftIcon } from "@/components/ui/Icons";
import { articles, formatArticleDate, getArticle } from "@/lib/articles";
import { siteConfig, siteUrl } from "@/lib/site-data";

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/resources/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.published,
    },
  };
}

/** Rough reading time from the article text (≈220 words per minute). */
function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
}

/**
 * `params` is read inside <Suspense> so client navigations between pages of this
 * route can show the skeleton instantly. Slugs from generateStaticParams are
 * still fully prerendered at build time.
 */
export default function ArticlePage({ params }: PageProps<"/resources/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="hero" />}>
      <ArticlePageContent params={params} />
    </Suspense>
  );
}

async function ArticlePageContent({ params }: { params: PageProps<"/resources/[slug]">["params"] }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const fullText = article.sections
    .flatMap((s) => [s.heading, ...s.paragraphs, ...(s.list ?? [])])
    .join(" ");
  const more = articles.filter((a) => a.slug !== article.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.published,
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: new URL(`/resources/${article.slug}`, siteUrl).toString(),
  };

  return (
    <main id="main-content" className="flex-1">
      <article aria-labelledby="article-title">
        {/* Dark header band (the fixed navbar sits on top of it) */}
        <header className="relative isolate overflow-hidden bg-espresso pt-28 pb-24 lg:pt-36 lg:pb-32">
          <div className="absolute top-0 right-[15%] -z-10 size-[26rem] rounded-full bg-gold/15 blur-3xl" />
          <Container className="max-w-[860px]">
            <div className="hero-enter">
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Resources", href: "/resources" },
                  { label: article.title },
                ]}
              />
            </div>
            <p className="hero-enter mt-6 text-[11px] font-semibold tracking-[0.16em] text-gold uppercase" style={{ "--d": "80ms" } as React.CSSProperties}>
              {article.topic}
            </p>
            <h1
              id="article-title"
              className="hero-enter mt-3 font-display text-[2.1rem] leading-[1.12] font-semibold text-white sm:text-[2.8rem]"
              style={{ "--d": "140ms" } as React.CSSProperties}
            >
              {article.title}
            </h1>
            <p className="hero-enter mt-5 text-sm text-white/70" style={{ "--d": "220ms" } as React.CSSProperties}>
              <time dateTime={article.published}>{formatArticleDate(article.published)}</time>
              <span aria-hidden="true" className="mx-2">·</span>
              {readingMinutes(fullText)} min read
            </p>
          </Container>
        </header>

        <Container className="max-w-[960px]">
          <ImageReveal className="relative -mt-14 aspect-[16/8] rounded-2xl shadow-[0_24px_50px_-28px_rgba(33,23,17,0.6)] lg:-mt-20">
            <ArticleCover article={article} sizes="(min-width: 1024px) 900px, 100vw" priority />
          </ImageReveal>
        </Container>

        <Container className="max-w-[760px] pt-6 pb-8">
          <FadeIn>
            <p className="text-lg leading-8 text-espresso">{article.excerpt}</p>
          </FadeIn>
          <div className="prose-article">
            {article.sections.map((section) => (
              <FadeIn key={section.heading} as="section" amount={0.1}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.list && (
                  <ul>
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </FadeIn>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-neutral-200 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/resources"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-espresso transition-colors hover:text-gold-dark"
            >
              <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-1" strokeWidth={2} />
              All articles
            </Link>
            <ButtonLink href="/contact#contact-form">Talk to Our Team</ButtonLink>
          </div>
        </Container>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </article>

      <section aria-labelledby="more-title" className="pt-12">
        <Container>
          <FadeIn>
            <h2 id="more-title" className="font-display text-[1.8rem] font-semibold text-espresso">
              More Articles
            </h2>
          </FadeIn>
          <StaggerGroup as="ul" className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((item) => (
              <StaggerItem as="li" key={item.slug}>
                <ArticleCard article={item} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <NewsletterBanner />
    </main>
  );
}
