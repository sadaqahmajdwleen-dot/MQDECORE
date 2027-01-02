"use client";

import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { blogPageHref, parseBlogPage, POSTS_PER_PAGE, type BlogEntry } from "@/lib/blog-list";
import BlogCard from "./BlogCard";
import BlogPagination from "./BlogPagination";

type BlogBrowserProps = { posts: BlogEntry[] };

/** Reads `?page=` from the URL. Must be rendered inside <Suspense>. */
export function BlogBrowser({ posts }: BlogBrowserProps) {
  return <BlogBrowserView posts={posts} pageParam={useSearchParams().get("page")} />;
}

/** `pageParam` null shows the first page (prerendered fallback). */
export function BlogBrowserView({ posts, pageParam }: BlogBrowserProps & { pageParam: string | null }) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const pageCount = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const page = parseBlogPage(pageParam, pageCount);
  const first = (page - 1) * POSTS_PER_PAGE;

  const goTo = (next: number) => {
    if (next !== page) window.history.pushState(null, "", blogPageHref(next));
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      <div ref={resultsRef} tabIndex={-1} role="group" aria-label={`Articles, page ${page} of ${pageCount}`} className="focus:outline-none">
        {/* The key replays the reveal for each page. */}
        <StaggerGroup key={page} as="ul" stagger={0.07} amount={0.05} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-6">
          {posts.slice(first, first + POSTS_PER_PAGE).map((post) => (
            <StaggerItem as="li" key={post.slug}>
              <BlogCard post={post} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
      <BlogPagination page={page} pageCount={pageCount} onChange={goTo} />
    </>
  );
}
