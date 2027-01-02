import Link from "next/link";
import ImageSlot from "@/components/ui/ImageSlot";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { formatBadgeDate, type BlogEntry } from "@/lib/blog-list";

/** Blog article card: wide photo with a gold date badge, title, hairline and "Read More". */
export default function BlogCard({ post, headingLevel: Heading = "h2" }: { post: BlogEntry; headingLevel?: "h2" | "h3" }) {
  const { day, year } = formatBadgeDate(post.published);
  const titleEnd = post.titleEnd && post.title.endsWith(post.titleEnd) ? post.titleEnd : "";

  return (
    <article className="group hover-lift relative flex h-full flex-col overflow-hidden rounded-[14px] border border-[#e9dcc4] bg-[#fffdf8] shadow-[0_8px_24px_-18px_rgba(33,23,17,0.45)]">
      <div className="relative aspect-[2.5] overflow-hidden lg:aspect-[3.1]">
        <ImageSlot name={post.image} layout="fill" sizes="(min-width: 1320px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
        <time
          dateTime={post.published}
          className="absolute top-3.5 left-3.5 flex size-[74px] flex-col items-center justify-center rounded-[10px] bg-linear-to-b from-[#f0c673] to-[#f8dc9f] text-[17px] leading-[1.45] font-bold text-ink shadow-[0_6px_16px_-8px_rgba(33,23,17,0.6)]"
        >
          <span>{day}</span> <span>{year}</span>
        </time>
      </div>
      <div className="flex flex-1 flex-col px-[18px] pt-4 pb-4">
        <Heading className="flex-1 text-[1.3rem] leading-[1.38] font-bold text-espresso transition-colors duration-300 group-hover:text-gold-dark xl:text-[1.4rem]">
          {/* The stretched link makes the whole card clickable while keeping one tab stop. */}
          <Link
            href={post.href}
            className="after:absolute after:inset-0 after:rounded-[13px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-gold-dark"
          >
            {titleEnd ? post.title.slice(0, -titleEnd.length) : post.title}
            {titleEnd && <span className="inline-block">{titleEnd}</span>}
          </Link>
        </Heading>
        <span
          aria-hidden="true"
          className="mt-3.5 flex items-center gap-2 border-t border-[#dfd3bd] pt-3 text-[15px] text-ink transition-colors duration-300 group-hover:text-gold-dark"
        >
          Read More
          <ArrowRightIcon className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" strokeWidth={2.2} />
        </span>
      </div>
    </article>
  );
}
