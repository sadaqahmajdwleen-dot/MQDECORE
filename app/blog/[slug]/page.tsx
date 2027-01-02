import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import BlogCard from "@/components/blog/BlogCard";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ArticleCover from "@/components/resources/ArticleCover";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { ArrowLeftIcon } from "@/components/ui/Icons";
import PageSkeleton from "@/components/ui/PageSkeleton";
import { formatArticleDate } from "@/lib/articles";
import { blogEntries, blogPosts, getBlogPost } from "@/lib/blog";
import { siteImages } from "@/lib/images";
import { siteConfig, siteUrl } from "@/lib/site-data";

/** Centered text column. (Container always keeps its full page width.) */
const column = "mx-auto w-full px-5 sm:px-8";

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getBlogPost((await params).slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published,
      images: [siteImages[post.image].src],
    },
  };
}

/** `params` is read inside <Suspense> so client navigations can show the skeleton instantly. */
export default function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="hero" />}>
      <BlogPost params={params} />
    </Suspense>
  );
}

async function BlogPost({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const post = getBlogPost((await params).slug);
  if (!post) notFound();

  const more = blogEntries.filter((entry) => entry.slug !== post.slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published,
    image: new URL(siteImages[post.image].src, siteUrl).toString(),
    author: { "@type": "Organization", name: siteConfig.name },
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: new URL(`/blog/${post.slug}`, siteUrl).toString(),
  };

  return (
    <main id="main-content" className="flex-1">
      <article aria-labelledby="article-title">
        <header className="bg-espresso pt-16 pb-24 lg:pt-20 lg:pb-32">
          <div className={`${column} max-w-[860px]`}>
            <Breadcrumbs tone="gold" items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.topic }]} />
            <h1
              id="article-title"
              className="hero-title-enter mt-5 font-display text-[2.1rem] leading-[1.12] font-medium text-balance text-white sm:text-[3rem]"
            >
              {post.title}
            </h1>
            <p className="hero-enter mt-4 text-base text-gold-light" style={{ "--d": "120ms" } as CSSProperties}>
              <time dateTime={post.published}>{formatArticleDate(post.published)}</time>
            </p>
          </div>
        </header>

        <div className={`${column} max-w-[960px]`}>
          <ImageReveal className="relative -mt-14 aspect-[2] rounded-[14px] shadow-[0_24px_50px_-28px_rgba(33,23,17,0.6)] lg:-mt-20">
            <ArticleCover article={post} sizes="(min-width: 960px) 896px, 100vw" priority />
          </ImageReveal>
        </div>

        <div className={`${column} max-w-[760px] pt-8 pb-8`}>
          <p className="text-lg leading-8 text-espresso">{post.excerpt}</p>
          <div className="prose-article">
            {post.sections.map((section) => (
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

          <div className="mt-12 flex flex-col gap-5 border-t border-[#dfd3bd] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 rounded-sm text-[15px] font-bold text-espresso transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark"
            >
              <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-1" strokeWidth={2} />
              All articles
            </Link>
            <ButtonLink href={post.related.href}>{post.related.label}</ButtonLink>
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </article>

      <section aria-labelledby="more-title" className="pt-8 pb-16 lg:pb-20">
        <Container>
          <h2 id="more-title" className="font-display text-[2rem] font-semibold text-espresso">
            More from the Blog
          </h2>
          <StaggerGroup as="ul" className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {more.map((entry) => (
              <StaggerItem as="li" key={entry.slug}>
                <BlogCard post={entry} headingLevel="h3" />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>
    </main>
  );
}
