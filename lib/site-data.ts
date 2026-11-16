/**
 * Central site content.
 *
 * PLACEHOLDER NOTICE: copy, claims, and contact details in this file are
 * temporary placeholders until confirmed by MQ Modern Decor.
 */

export const siteConfig = {
  name: "MQ Modern Decor",
  tagline: "Premium Wall & Ceiling Solutions",
  description:
    "Premium wall panels, ceiling solutions, marble, acoustic, fluted, and stone panels for modern interiors and exteriors.",
} as const;

export type NavLink = {
  label: string;
  href: string;
  /** Shows a dropdown chevron. Submenus will be added in a later phase. */
  hasMenu?: boolean;
};

// Routes for pages that will be built in later phases.
export const navLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products", hasMenu: true },
  { label: "Solutions", href: "/solutions", hasMenu: true },
  { label: "Industries", href: "/industries", hasMenu: true },
  { label: "Projects", href: "/projects" },
  { label: "Resources", href: "/resources", hasMenu: true },
  { label: "About", href: "/about" },
];

export const quoteLink: NavLink = {
  label: "Request a Quote",
  href: "/request-a-quote",
};

export const heroContent = {
  eyebrow: "Wall & Ceiling Solutions",
  /** Headline lines; `titleHighlight` is rendered in gold on its own line. */
  titleLines: ["Premium Wall", "Panels for"],
  titleHighlight: "Modern Spaces",
  description:
    "High-quality wall panels and ceiling systems that combine durability, aesthetics, and easy installation for residential, commercial, and institutional projects.",
  primaryCta: { label: "Explore Products", href: "/products" },
  secondaryCta: { label: "Get a Project Quote", href: quoteLink.href },
  features: ["Premium Quality", "Fast Delivery", "Expert Support"],
};

export type StatisticIcon = "calendar" | "layers" | "mapPin" | "users" | "box";

export type Statistic = {
  icon: StatisticIcon;
  value: string;
  label: string;
};

/**
 * ⚠️ UNVERIFIED PLACEHOLDER DATA — design values copied from the reference mockup.
 * These are NOT confirmed MQ Modern Decor facts. Set `verified: true` only after
 * the business confirms every number; until then the section is hidden in
 * production builds (see components/home/Statistics.tsx).
 */
export const statistics = {
  verified: false,
  items: [
    { icon: "calendar", value: "30+", label: "Years of Experience" },
    { icon: "layers", value: ">10", label: "Product Categories" },
    { icon: "mapPin", value: "40+", label: "U.S. States Delivered" },
    { icon: "users", value: "4,000+", label: "Happy Customers" },
    { icon: "box", value: "10,000+", label: "Products Sold" },
  ] satisfies Statistic[],
};

export type MaterialPlaceholderKind =
  | "slat"
  | "marble"
  | "fluted"
  | "stone"
  | "pvcMarble"
  | "exterior";

export type ProductCategory = {
  slug: string;
  name: string;
  href: string;
  /** Real photo (add later, e.g. `/images/products/marble-panels.jpg`). */
  image?: { src: string; alt: string };
  /** CSS placeholder shown until `image` is provided. */
  placeholder: MaterialPlaceholderKind;
};

export const productCollectionsContent = {
  eyebrow: "Our Products",
  title: "Explore Our Wall Panel Collections",
  viewAll: { label: "View All Products", href: "/products" },
};

// Category pages (/products/[slug]) will be built in a later phase.
export const productCategories: ProductCategory[] = [
  { slug: "acoustic-slat-panels", name: "Acoustic Slat Panels", href: "/products/acoustic-slat-panels", placeholder: "slat" },
  { slug: "marble-panels", name: "Marble Panels", href: "/products/marble-panels", placeholder: "marble" },
  { slug: "fluted-panels", name: "Fluted Panels", href: "/products/fluted-panels", placeholder: "fluted" },
  { slug: "stone-panels", name: "Stone Panels", href: "/products/stone-panels", placeholder: "stone" },
  { slug: "pvc-marble-sheets", name: "PVC Marble Sheets", href: "/products/pvc-marble-sheets", placeholder: "pvcMarble" },
  { slug: "exterior-panels", name: "Exterior Panels", href: "/products/exterior-panels", placeholder: "exterior" },
];

export type SolutionIcon = "house" | "building" | "factory" | "bed" | "landmark";

export type Solution = {
  slug: string;
  name: string;
  href: string;
  icon: SolutionIcon;
};

export const solutionsContent = {
  eyebrow: "Solutions & Industry",
  title: "Tailored Solutions for Every Space",
  description:
    "From homes and offices to retail and large commercial projects, our wall and ceiling partners deliver lasting performance and style.",
  /** Real photo of a reception/lobby (add later, e.g. `/images/solutions/reception.jpg`). */
  image: undefined as { src: string; alt: string } | undefined,
};

// Solution pages (/solutions/[slug]) will be built in a later phase.
export const solutions: Solution[] = [
  { slug: "residential", name: "Residential", href: "/solutions/residential", icon: "house" },
  { slug: "commercial", name: "Commercial", href: "/solutions/commercial", icon: "building" },
  { slug: "industrial", name: "Industrial", href: "/solutions/industrial", icon: "factory" },
  { slug: "hospitality", name: "Hospitality", href: "/solutions/hospitality", icon: "bed" },
  { slug: "institutional", name: "Institutional", href: "/solutions/institutional", icon: "landmark" },
];

/**
 * ⚠️ UNVERIFIED PLACEHOLDER CONTENT — copied from the design mockup.
 * Coverage, delivery, and support statements are NOT confirmed MQ Modern Decor
 * facts. Replace with verified wording, then set `verified: true`. Until then the
 * section is hidden in production builds (see components/home/NationwideCoverage.tsx).
 */
export const nationwideCoverage = {
  verified: false,
  eyebrow: "We're Nationwide",
  /** Rendered on two lines on wider screens. */
  titleLines: ["Wall Panel Solutions", "Across the U.S."],
  description:
    "Reliable supply and project support for your space. Contact us to confirm availability in your area.",
  // Service-area page will be built in a later phase.
  cta: { label: "Explore by State", href: "/service-areas" },
  features: [
    "Nationwide Delivery",
    "Project & Bulk Orders",
    "Local Support & Consultation",
  ],
  /**
   * Decorative pin positions in the map's SVG coordinate space (0–91 × 0–48).
   * They do NOT represent real warehouses, showrooms, or service locations.
   */
  mapPins: [
    { x: 10, y: 6 },
    { x: 18, y: 20 },
    { x: 34, y: 31 },
    { x: 48, y: 13 },
    { x: 64, y: 16 },
    { x: 67, y: 26 },
  ],
};

export type ProjectPlaceholderKind = "office" | "retail" | "hospitality" | "residential";

export type ProjectHighlight = {
  slug: string;
  /** Category label shown on the card. */
  name: string;
  /**
   * Destination once the route exists (e.g. `/projects/office-spaces`).
   * Leave undefined until then — the card renders without a link, never a broken one.
   */
  href?: string;
  /** Real project photo (add later). Use only genuine MQ Modern Decor projects. */
  image?: { src: string; alt: string };
  /** CSS placeholder shown until `image` is provided. Not a real project. */
  placeholder: ProjectPlaceholderKind;
};

export const projectsContent = {
  eyebrow: "Our Projects",
  title: "Real Spaces, Real Results",
  viewAll: {
    label: "View All Projects",
    /** Set to "/projects" once that page exists; the link is hidden until then. */
    href: undefined as string | undefined,
  },
};

export const projectHighlights: ProjectHighlight[] = [
  { slug: "office-spaces", name: "Office Spaces", placeholder: "office" },
  { slug: "retail-stores", name: "Retail Stores", placeholder: "retail" },
  { slug: "hospitality", name: "Hospitality", placeholder: "hospitality" },
  { slug: "residential", name: "Residential", placeholder: "residential" },
];

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  /** Real customer photo, only with the customer's permission. */
  avatar?: { src: string; alt: string };
};

/**
 * ⚠️ DEMO CONTENT — NOT REAL REVIEWS.
 * Generic sample text that shows the carousel layout. Replace with genuine,
 * approved customer testimonials, then set `verified: true`. Until then the
 * testimonials column is hidden in production builds.
 */
export const testimonialsContent = {
  verified: false,
  title: "What Our Customers Say",
  items: [
    {
      id: "sample-1",
      quote:
        "Sample testimonial. A verified customer review about product quality and design will appear here once approved.",
      name: "Customer Name",
      role: "Sample review",
    },
    {
      id: "sample-2",
      quote:
        "Sample testimonial. This space is reserved for real feedback from a residential or commercial client.",
      name: "Customer Name",
      role: "Sample review",
    },
    {
      id: "sample-3",
      quote:
        "Sample testimonial. Approved customer comments about the installation experience will be shown here.",
      name: "Customer Name",
      role: "Sample review",
    },
  ] satisfies Testimonial[],
};

export type FaqItem = {
  question: string;
  answer: string;
  /**
   * `true` while the answer is a temporary, non-committal placeholder.
   * Replace the answer with confirmed business details, then set to `false`.
   */
  isPlaceholder: boolean;
};

export const faqContent = {
  title: "Frequently Asked Questions",
  items: [
    {
      question: "What types of wall panels do you offer?",
      answer:
        "Our collections include acoustic slat panels, marble panels, fluted panels, stone panels, PVC marble sheets, and exterior panels.",
      isPlaceholder: false,
    },
    {
      question: "Do you provide delivery across the U.S.?",
      answer:
        "Delivery options depend on your location and order. Please contact our team with your project details to confirm availability.",
      isPlaceholder: true,
    },
    {
      question: "Can your panels be used in commercial projects?",
      answer:
        "Suitability depends on the product and the project's requirements. Our team can help you review options for your space.",
      isPlaceholder: true,
    },
    {
      question: "Do you offer custom sizes or finishes?",
      answer:
        "Please contact us with your requirements and we will let you know which sizes and finishes are available for your project.",
      isPlaceholder: true,
    },
  ] satisfies FaqItem[],
};

/** A footer/link entry. Without `href` it renders as plain text (no broken links). */
export type FooterLink = {
  label: string;
  /** Add only once the destination page exists. */
  href?: string;
};

export type SocialPlatform = "linkedin" | "instagram" | "facebook" | "youtube" | "pinterest";

export type SocialLink = {
  platform: SocialPlatform;
  label: string;
  /** Verified profile URL. Until set, the icon is a non-interactive placeholder. */
  href?: string;
};

export const footerContent = {
  description: "Premium wall panels for modern spaces.",
  // ⚠️ No verified social profiles yet — icons render as non-interactive placeholders.
  social: [
    { platform: "linkedin", label: "LinkedIn" },
    { platform: "instagram", label: "Instagram" },
    { platform: "facebook", label: "Facebook" },
    { platform: "youtube", label: "YouTube" },
    { platform: "pinterest", label: "Pinterest" },
  ] satisfies SocialLink[],
  // Pages for these links will be built later; add `href` when each one exists.
  columns: [
    {
      title: "Products",
      links: [
        { label: "Wall Panels" },
        { label: "Marble Panels" },
        { label: "Slat Panels" },
        { label: "Stone Panels" },
        { label: "PVC Panels" },
        { label: "Ceiling Panels" },
      ],
    },
    {
      title: "Solutions",
      links: [
        { label: "Residential" },
        { label: "Commercial" },
        { label: "Industrial" },
        { label: "Hospitality" },
        { label: "Institutional" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Blog" },
        { label: "Product Guides" },
        { label: "Installation" },
        { label: "FAQs" },
        { label: "Catalog" },
      ],
    },
  ] satisfies { title: string; links: FooterLink[] }[],
  /**
   * ⚠️ PLACEHOLDER CONTACT DETAILS — not real company information.
   * Replace with verified details, then set `verified: true`
   * (phone/email then become tel:/mailto: links automatically).
   */
  contact: {
    verified: false,
    title: "Contact Us",
    addressLines: ["Business address to be confirmed"],
    phone: "Phone number to be confirmed",
    email: "Email address to be confirmed",
  },
  newsletter: {
    title: "Stay Updated",
    description: "Join our mailing list for design projects and product news.",
    /** No subscription backend yet — the form is rendered disabled. */
    enabled: false,
    disabledNote: "Newsletter sign-up is coming soon.",
  },
  legalLinks: [
    { label: "Privacy Policy" },
    { label: "Terms of Service" },
    { label: "Sitemap" },
  ] satisfies FooterLink[],
};
