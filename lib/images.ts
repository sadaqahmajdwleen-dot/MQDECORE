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
  homeWallPanels: { width: 720, height: 1040, alt: "" }, // decorative: the card title names it
  homeMirrors: { width: 720, height: 1040, alt: "" },
  homePlants: { width: 720, height: 1040, alt: "" },
  homeLighting: { width: 720, height: 1040, alt: "" },
  homeCtaLeft: { width: 700, height: 640, alt: "" }, // decorative
  homeCtaRight: { width: 700, height: 640, alt: "" }, // decorative

  // About
  aboutHero: { width: 1600, height: 900, alt: "" }, // decorative
  aboutStory: { width: 1130, height: 1000, alt: "An interior by MQ Decor" },
  aboutCta: { width: 1200, height: 640, alt: "" }, // decorative (also used on detail pages)

  // Catalog
  catalogHero: { width: 1600, height: 900, alt: "" }, // decorative
  catalogProducts: { width: 1284, height: 1200, alt: "" }, // decorative: the card title names it
  catalogBrochures: { width: 1284, height: 1200, alt: "" },
  catalogSpecifications: { width: 1320, height: 800, alt: "" },
  catalogInstallation: { width: 1320, height: 800, alt: "" },
  catalogCta: { width: 1200, height: 640, alt: "" }, // decorative

  // Collection (/products)
  collectionHero: { width: 1600, height: 1000, alt: "" }, // decorative
  collectionWallAccessories: { width: 720, height: 1030, alt: "" }, // decorative: the card title names it
  collectionMirrors: { width: 720, height: 1030, alt: "" },
  collectionPlants: { width: 720, height: 1030, alt: "" },
  collectionLighting: { width: 720, height: 1030, alt: "" },
  newArrival1: { width: 900, height: 1000, alt: "" }, // decorative: the product name follows it
  newArrival2: { width: 900, height: 1000, alt: "" },
  newArrival3: { width: 900, height: 1000, alt: "" },
  newArrival4: { width: 900, height: 1000, alt: "" },
  toolsSupplies: { width: 1200, height: 640, alt: "" }, // decorative
  allProductsHero: { width: 1600, height: 700, alt: "" }, // decorative

  // Solutions
  solutionsHero: { width: 1600, height: 900, alt: "" }, // decorative (also used on sector pages)
  solutionsInterior: { width: 1400, height: 800, alt: "A living space designed by MQ Decor" },
  solutionsCtaLeft: { width: 700, height: 640, alt: "" }, // decorative
  solutionsCtaRight: { width: 700, height: 640, alt: "" }, // decorative
  solutionResidential: { width: 1200, height: 900, alt: "Residential interior" },
  solutionCommercial: { width: 1200, height: 900, alt: "Commercial interior" },
  solutionIndustrial: { width: 1200, height: 900, alt: "Industrial interior" },
  solutionHospitality: { width: 1200, height: 900, alt: "Hospitality interior" },
  solutionInstitutional: { width: 1200, height: 900, alt: "Institutional interior" },

  // Projects
  projectsHero: { width: 1600, height: 900, alt: "" }, // decorative
  projectsGallery1: { width: 1080, height: 1000, alt: "MQ Decor project 1" },
  projectsGallery2: { width: 1080, height: 1000, alt: "MQ Decor project 2" },
  projectsGallery3: { width: 1080, height: 1000, alt: "MQ Decor project 3" },
  projectsGallery4: { width: 1080, height: 1000, alt: "MQ Decor project 4" },
  projectsGallery5: { width: 1080, height: 1000, alt: "MQ Decor project 5" },
  projectsGallery6: { width: 1080, height: 1000, alt: "MQ Decor project 6" },

  // Resources
  resourcesHero: { width: 1600, height: 900, alt: "" }, // decorative
  resourcesCatalog: { width: 1056, height: 800, alt: "" }, // decorative: the card title names it
  resourcesInstallation: { width: 1056, height: 800, alt: "" },
  resourcesSpecifications: { width: 1056, height: 800, alt: "" },
  resourcesBrochure: { width: 1056, height: 800, alt: "" },
  resourcesNewsletter: { width: 1200, height: 640, alt: "" }, // decorative
  articleAcousticSlat: { width: 1600, height: 800, alt: "" }, // decorative: the article title names it
  articlePvcMarble: { width: 1600, height: 800, alt: "" },
  articleLivingRooms: { width: 1600, height: 800, alt: "" },
  articleCommercial: { width: 1600, height: 800, alt: "" },
  articleInstallation: { width: 1600, height: 800, alt: "" },
  articleMaintenance: { width: 1600, height: 800, alt: "" },

  // Contact
  contactHero: { width: 1600, height: 900, alt: "" }, // decorative
  contactMap: { width: 1240, height: 600, alt: "Map showing the MQ Decor location" },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof siteImages;
