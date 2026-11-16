import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { formatArticleDate, type Article } from "@/lib/articles";
import ArticleCover from "./ArticleCover";

export default function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group hover-lift relative flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_10px_30px_-18px_rgba(33,23,17,0.45)] ring-1 ring-black/[0.04]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <div className="zoom-media absolute inset-0">
          <ArticleCover article={article} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
        </div>
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-espresso shadow-sm">
          {article.topic}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <time dateTime={article.published} className="text-[11.5px] text-neutral-500">
          {formatArticleDate(article.published)}
        </time>
        <h2 className="mt-1.5 font-display text-[1.15rem] leading-snug font-semibold text-espresso transition-colors group-hover:text-gold-dark">
          {/* The stretched link makes the whole card clickable while keeping one tab stop. */}
          <Link
            href={`/resources/${article.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-gold"
          >
            {article.title}
          </Link>
        </h2>
        <p className="mt-2 flex-1 text-[13px] leading-6 text-neutral-600">{article.excerpt}</p>
        <span aria-hidden="true" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-gold-dark">
          Read More
          <ArrowRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.2} />
        </span>
      </div>
    </article>
  );
}
