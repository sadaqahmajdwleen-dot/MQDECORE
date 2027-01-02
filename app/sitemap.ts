import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { blogPosts } from "@/lib/blog";
import { products } from "@/lib/catalog";
import { siteUrl } from "@/lib/site-data";
import { solutionDetails } from "@/lib/solutions-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, siteUrl).toString();

  const pages = ["/", "/products", "/products/all", "/solutions", "/projects", "/about", "/resources", "/blog", "/contact", "/shipping", "/terms"];

  return [
    ...pages.map((path) => ({ url: url(path), priority: path === "/" ? 1 : 0.8 })),
    ...products.map((p) => ({ url: url(`/products/${p.slug}`), priority: 0.7 })),
    ...solutionDetails.map((s) => ({ url: url(`/solutions/${s.slug}`), priority: 0.6 })),
    ...articles.map((a) => ({ url: url(`/resources/${a.slug}`), lastModified: a.published, priority: 0.6 })),
    ...blogPosts.map((p) => ({ url: url(`/blog/${p.slug}`), lastModified: p.published, priority: 0.6 })),
  ];
}
