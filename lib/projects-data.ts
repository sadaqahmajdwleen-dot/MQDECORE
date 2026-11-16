/**
 * Project portfolio (page: /projects).
 *
 * ⚠️ SAMPLE PORTFOLIO — NOT REAL PROJECTS.
 * Names and locations are copied from the design mockup to show the layout.
 * They are NOT confirmed MQ Modern Decor projects. Replace them with genuine,
 * approved projects (with real photos via `image`), then set `verified: true`.
 * Until then the grid is hidden in production builds and an empty state shows.
 */
import type { ProjectPlaceholderKind } from "./site-data";

export const projectCategories = [
  { slug: "all", label: "All Projects" },
  { slug: "residential", label: "Residential" },
  { slug: "commercial", label: "Commercial" },
  { slug: "hospitality", label: "Hospitality" },
  { slug: "industrial", label: "Industrial" },
] as const;

export type ProjectCategorySlug = Exclude<(typeof projectCategories)[number]["slug"], "all">;

export type PortfolioProject = {
  slug: string;
  name: string;
  location?: string;
  category: ProjectCategorySlug;
  placeholder: ProjectPlaceholderKind;
  image?: { src: string; alt: string };
};

export const projectPortfolio = {
  verified: false,
  items: [
    { slug: "modern-office", name: "Modern Office", location: "Chicago, IL", category: "commercial", placeholder: "office" },
    { slug: "luxury-hotel", name: "Luxury Hotel", location: "New York, NY", category: "hospitality", placeholder: "hospitality" },
    { slug: "retail-store", name: "Retail Store", location: "Miami, FL", category: "commercial", placeholder: "retail" },
    { slug: "residential-villa", name: "Residential Villa", location: "Dallas, TX", category: "residential", placeholder: "residential" },
    { slug: "commercial-building", name: "Commercial Building", location: "Los Angeles, CA", category: "commercial", placeholder: "office" },
    { slug: "restaurant-design", name: "Restaurant Design", location: "San Francisco, CA", category: "hospitality", placeholder: "hospitality" },
    { slug: "warehouse-offices", name: "Warehouse Offices", category: "industrial", placeholder: "retail" },
  ] satisfies PortfolioProject[] as PortfolioProject[],
};
