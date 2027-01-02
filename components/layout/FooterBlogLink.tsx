"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive } from "./NavLinkList";

/** Footer "Blog" link. Only the blog's own pages show it; the footer is unchanged everywhere else. */
export default function FooterBlogLink({ className }: { className: string }) {
  if (!isActive(usePathname(), "/blog")) return null;
  return (
    <li>
      <Link href="/blog" className={className}>
        Blog
      </Link>
    </li>
  );
}
