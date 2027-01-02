import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogBrowser, BlogBrowserView } from "@/components/blog/BlogBrowser";
import Container from "@/components/ui/Container";
import SplitHero from "@/components/ui/SplitHero";
import { blogEntries } from "@/lib/blog";
import { siteConfig, siteUrl } from "@/lib/site-data";

const description = "Interior design ideas, wall panel guides and decorating tips from MQ Modern Decor.";

export const metadata: Metadata = {
  title: "Blog",
  description,
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${siteConfig.name} Blog`,
    description,
    url: new URL("/blog", siteUrl).toString(),
    blogPost: blogEntries.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      datePublished: post.published,
      url: new URL(post.href, siteUrl).toString(),
    })),
  };

  return (
    <main id="main-content" className="flex-1">
      <SplitHero
        size="compact"
        image="blogHero"
        title="Our"
        highlight="Blog"
        subtitle="Inspiration. Ideas. Trends."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
      />
      <section aria-label="Blog articles" className="bg-linear-to-b from-[#fcf5ea] to-cream pt-8 pb-9">
        <Container>
          {/* The prerendered HTML lists the first page; BlogBrowser then applies ?page=. */}
          <Suspense fallback={<BlogBrowserView posts={blogEntries} pageParam={null} />}>
            <BlogBrowser posts={blogEntries} />
          </Suspense>
        </Container>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
