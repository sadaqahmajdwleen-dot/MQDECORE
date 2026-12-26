/**
 * Solutions content (pages: /solutions and /solutions/[slug]).
 * Copy describes typical design goals per sector — it makes no claims about
 * completed projects, certifications or performance.
 */
import type { ImageKey } from "./images";

export type SolutionDetail = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  intro: string[];
  /** Typical spaces in this sector. */
  spaces: string[];
  /** Catalog category slugs (lib/catalog.ts) worth exploring for this sector. */
  categories: string[];
  /** Overview photo (key in lib/images.ts). */
  image: ImageKey;
};

export const solutionDetails: SolutionDetail[] = [
  {
    slug: "residential",
    image: "solutionResidential",
    name: "Residential",
    tagline: "Warm, personal interiors",
    summary: "Feature walls, living rooms, bedrooms and entrances that feel considered and calm.",
    intro: [
      "At home, wall panels turn an ordinary wall into the focal point of a room — behind the sofa, around the TV, at the head of the bed or along a hallway.",
      "We help homeowners, designers and builders choose textures and finishes that suit the light, scale and style of each space.",
    ],
    spaces: ["Living rooms & TV walls", "Bedrooms & headboard walls", "Entrances & hallways", "Bathrooms & powder rooms"],
    categories: ["acoustic-panels", "marble-panels", "fluted-panels", "pvc-marble-sheets"],
  },
  {
    slug: "commercial",
    image: "solutionCommercial",
    name: "Commercial",
    tagline: "Spaces that represent your brand",
    summary: "Offices, retail and reception areas with a polished, durable first impression.",
    intro: [
      "In commercial interiors, walls carry the brand: a reception backdrop, a meeting room feature wall or a retail display that draws customers in.",
      "We work with fit-out teams to select panels that balance appearance, practicality and project timelines.",
    ],
    spaces: ["Reception & lobby walls", "Offices & meeting rooms", "Retail stores & showrooms", "Corridors & common areas"],
    categories: ["acoustic-panels", "marble-panels", "fluted-panels", "ceiling-panels"],
  },
  {
    slug: "industrial",
    image: "solutionIndustrial",
    name: "Industrial",
    tagline: "Practical finishes for working spaces",
    summary: "Clean, robust wall finishes for offices, break rooms and customer areas within industrial sites.",
    intro: [
      "Industrial facilities still need welcoming front-of-house areas — visitor reception, offices, training rooms and staff break areas.",
      "Tell us about the environment and requirements, and we will recommend options to review together.",
    ],
    spaces: ["Visitor reception", "Site offices", "Training rooms", "Staff break areas"],
    categories: ["pvc-marble-sheets", "stone-panels", "exterior-panels"],
  },
  {
    slug: "hospitality",
    image: "solutionHospitality",
    name: "Hospitality",
    tagline: "Memorable guest experiences",
    summary: "Hotels, restaurants and lounges with atmosphere, warmth and a sense of luxury.",
    intro: [
      "Hospitality design is about atmosphere: lobbies that impress, rooms that feel restful and restaurants with character.",
      "Combining marble-look surfaces, wood slats and warm lighting creates the layered, luxurious feel guests remember.",
    ],
    spaces: ["Hotel lobbies & lounges", "Guest rooms & suites", "Restaurants & bars", "Spas & wellness areas"],
    categories: ["marble-panels", "acoustic-panels", "fluted-panels", "ceiling-panels"],
  },
  {
    slug: "institutional",
    image: "solutionInstitutional",
    name: "Institutional",
    tagline: "Dignified, lasting public spaces",
    summary: "Schools, healthcare, civic and religious buildings with calm, timeless interiors.",
    intro: [
      "Institutional spaces need interiors that feel welcoming and dignified while standing up to daily use.",
      "Share your project brief and compliance requirements with us so we can recommend suitable options for review.",
    ],
    spaces: ["Entrance halls", "Auditoriums & halls", "Libraries & study areas", "Corridors & waiting areas"],
    categories: ["acoustic-panels", "ceiling-panels", "pvc-marble-sheets"],
  },
];

export function getSolution(slug: string) {
  return solutionDetails.find((s) => s.slug === slug);
}

export const whyChooseUs = [
  {
    icon: "gem",
    title: "Premium Quality",
    text: "Carefully selected panels with refined finishes and textures.",
  },
  {
    icon: "sparkles",
    title: "Modern Designs",
    text: "Contemporary marble, wood, fluted and stone looks for today's interiors.",
  },
  {
    icon: "shield",
    title: "Long-Lasting Performance",
    text: "Product guidance to help you choose the right panel for each space.",
  },
  {
    icon: "support",
    title: "Expert Support",
    text: "Help from selection and quoting through to installation questions.",
  },
] as const;
