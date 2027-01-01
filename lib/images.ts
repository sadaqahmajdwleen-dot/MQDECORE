/**
 * Every website image, in one place.
 *
 * TO ADD A PHOTO
 * 1. Save the file in `public/images/site/`, e.g. `public/images/site/home-hero.jpg`.
 * 2. Add `src: "/images/site/home-hero.jpg"` to the matching key below.
 * 3. Update `alt` to describe what the photo shows. Leave it "" where a comment
 *    says the image is decorative.
 *
 * Until `src` is set, <ImageSlot> shows an empty frame of the same size, so the
 * layout never changes. `width` × `height` is the recommended file size; it also
 * sets the crop. Use `position` (CSS object-position) to choose what stays in view.
 *
 * Product photos (/products/all and product pages) live in lib/catalog*.ts.
 */
export type SiteImage = {
  width: number;
  height: number;
  alt: string;
  src?: string;
  position?: string;
};

export const siteImages = {
  // Home
  homeHero: {
    width: 1672,
    height: 941,
    alt: "", // decorative
    src: "/images/home-hero-mq-decor-living-room.jpg",
    position: "20% 10%", // keeps the wall logo in view and clear of the headline
  },
  // Login and registration: the homepage interior, cropped around the wall logo
  authInterior: { width: 1672, height: 941, alt: "", src: "/images/home-hero-mq-decor-living-room.jpg", position: "53% 50%" }, // decorative
  homeWallPanels: { width: 720, height: 1040, alt: "", src: "/images/site/home-wall-panels.webp" }, // decorative: the card title names it
  homeMirrors: { width: 720, height: 1040, alt: "", src: "/images/site/home-mirrors.webp" },
  homePlants: { width: 720, height: 1040, alt: "", src: "/images/site/home-plants.webp" },
  homeLighting: { width: 720, height: 1040, alt: "", src: "/images/site/home-lighting.webp" },
  homeCtaLeft: { width: 700, height: 640, alt: "", src: "/images/site/cta-left.webp" }, // decorative
  homeCtaRight: { width: 700, height: 640, alt: "", src: "/images/site/cta-right.webp" }, // decorative

  // About
  aboutHero: { width: 1600, height: 900, alt: "", src: "/images/brand/mq-decor-logo-wall.jpg" }, // decorative
  aboutStory: { width: 1130, height: 1000, alt: "Living room with a gold-veined marble wall between dark slatted panels", src: "/images/site/about-story.webp" },
  aboutCta: { width: 1200, height: 640, alt: "", src: "/images/site/about-cta.webp" }, // decorative (also used on detail pages)

  // Catalog
  catalogHero: { width: 1600, height: 900, alt: "", src: "/images/site/catalog-hero.webp" }, // decorative
  catalogProducts: { width: 1284, height: 1200, alt: "", src: "/images/site/catalog-products.webp" }, // decorative: the card title names it
  catalogBrochures: { width: 1284, height: 1200, alt: "", src: "/images/site/catalog-brochures.webp" },
  catalogSpecifications: { width: 1320, height: 800, alt: "", src: "/images/site/catalog-specifications.webp" },
  catalogInstallation: { width: 1320, height: 800, alt: "", src: "/images/site/catalog-installation.webp" },
  catalogCta: { width: 1200, height: 640, alt: "", src: "/images/site/catalog-cta.webp" }, // decorative

  // Collection (/products)
  collectionHero: { width: 1600, height: 1000, alt: "", src: "/images/site/collection-hero.webp" }, // decorative
  collectionWallAccessories: { width: 720, height: 1030, alt: "", src: "/images/site/collection-wall.webp" }, // decorative: the card title names it
  collectionMirrors: { width: 720, height: 1030, alt: "", src: "/images/site/collection-mirrors.webp" },
  collectionPlants: { width: 720, height: 1030, alt: "", src: "/images/site/collection-plants.webp" },
  collectionLighting: { width: 720, height: 1030, alt: "", src: "/images/site/collection-lighting.webp" },
  newArrival1: { width: 900, height: 1000, alt: "", src: "/images/site/arrival-1.webp" }, // decorative: the product name follows it
  newArrival2: { width: 900, height: 1000, alt: "", src: "/images/site/arrival-2.webp" },
  newArrival3: { width: 900, height: 1000, alt: "", src: "/images/site/arrival-3.webp" },
  newArrival4: { width: 900, height: 1000, alt: "", src: "/images/site/arrival-4.webp" },
  toolsSupplies: { width: 1200, height: 640, alt: "", src: "/images/site/tools.webp" }, // decorative
  allProductsHero: { width: 1600, height: 700, alt: "", src: "/images/site/all-products-hero.webp" }, // decorative

  // Solutions
  solutionsHero: { width: 1600, height: 900, alt: "", src: "/images/brand/interior-living-room.jpg" }, // decorative (also used on sector pages)
  solutionsInterior: { width: 1400, height: 800, alt: "TV wall finished in black marble with copper veins", src: "/images/site/solutions-interior.webp" },
  solutionsCtaLeft: { width: 700, height: 640, alt: "", src: "/images/site/solutions-marble-left.webp" }, // decorative
  solutionsCtaRight: { width: 700, height: 640, alt: "", src: "/images/site/solutions-marble-right.webp" }, // decorative
  solutionResidential: { width: 1200, height: 900, alt: "Living room with a marble feature wall and slatted panels", src: "/images/site/solution-residential.webp" },
  solutionCommercial: { width: 1200, height: 900, alt: "Reception desk in front of a grey-veined marble wall", src: "/images/site/solution-commercial.webp" },
  solutionIndustrial: { width: 1200, height: 900, alt: "Office reception with a plain graphite wall", src: "/images/site/solution-industrial.webp" },
  solutionHospitality: { width: 1200, height: 900, alt: "Reception counter clad in black and bronze marble", src: "/images/site/solution-hospitality.webp" },
  solutionInstitutional: { width: 1200, height: 900, alt: "Reception area with a warm walnut wall", src: "/images/site/solution-institutional.webp" },

  // Projects (gallery images are decorative: each has a visible caption)
  projectsHero: { width: 1600, height: 900, alt: "", src: "/images/site/projects-hero.webp" }, // decorative
  projectsGallery1: { width: 1080, height: 1000, alt: "", src: "/images/site/project-1.webp" },
  projectsGallery2: { width: 1080, height: 1000, alt: "", src: "/images/site/project-2.webp" },
  projectsGallery3: { width: 1080, height: 1000, alt: "", src: "/images/site/project-3.webp" },
  projectsGallery4: { width: 1080, height: 1000, alt: "", src: "/images/site/project-4.webp" },
  projectsGallery5: { width: 1080, height: 1000, alt: "", src: "/images/site/project-5.webp" },
  projectsGallery6: { width: 1080, height: 1000, alt: "", src: "/images/site/project-6.webp" },

  // Resources
  resourcesHero: { width: 1600, height: 900, alt: "", src: "/images/site/resources-hero.webp" }, // decorative
  resourcesCatalog: { width: 1056, height: 800, alt: "", src: "/images/site/resource-catalog.webp" }, // decorative: the card title names it
  resourcesInstallation: { width: 1056, height: 800, alt: "", src: "/images/site/resource-installation.webp" },
  resourcesSpecifications: { width: 1056, height: 800, alt: "", src: "/images/site/resource-specifications.webp" },
  resourcesBrochure: { width: 1056, height: 800, alt: "", src: "/images/site/resource-brochure.webp" },
  resourcesNewsletter: { width: 1200, height: 640, alt: "", src: "/images/site/newsletter.webp" }, // decorative
  articleAcousticSlat: { width: 1600, height: 800, alt: "", src: "/images/site/article-acoustic.webp" }, // decorative: the article title names it
  articlePvcMarble: { width: 1600, height: 800, alt: "", src: "/images/site/article-pvc-marble.webp" },
  articleLivingRooms: { width: 1600, height: 800, alt: "", src: "/images/site/article-living-rooms.webp" },
  articleCommercial: { width: 1600, height: 800, alt: "", src: "/images/site/article-commercial.webp" },
  articleInstallation: { width: 1600, height: 800, alt: "", src: "/images/site/article-installation.webp" },
  articleMaintenance: { width: 1600, height: 800, alt: "", src: "/images/site/article-maintenance.webp" },

  // Contact
  contactHero: { width: 1600, height: 900, alt: "", src: "/images/site/contact-lounge.webp" }, // decorative
  contactMap: { width: 1240, height: 600, alt: "Map showing the MQ Decor location" },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof siteImages;
