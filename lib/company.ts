/**
 * About & Contact page content.
 *
 * ⚠️ Statistics below are UNVERIFIED design values from the mockup (they even
 * contradict the homepage figures). Hidden in production until `verified: true`.
 */
import type { FaqItem } from "./site-data";

export const aboutContent = {
  eyebrow: "Our Story",
  title: "Building a Legacy in Interior Design",
  paragraphs: [
    "MQ Modern Decor supplies premium wall panels and ceiling solutions for residential, commercial, hospitality and institutional spaces.",
    "We bring together marble, wood, fluted, stone and acoustic finishes so homeowners, designers and builders can create interiors that feel modern, warm and enduring — with guidance from first idea to final installation.",
  ],
  cta: { label: "Explore Our Solutions", href: "/solutions" },
};

export const aboutStatistics = {
  verified: false,
  items: [
    { icon: "trophy", value: "10+", label: "Years of Experience" },
    { icon: "layers", value: "500+", label: "Projects Delivered" },
    { icon: "mapPin", value: "50+", label: "States Served" },
    { icon: "smile", value: "98%", label: "Customer Satisfaction" },
  ],
} as const;

export const companyValues = [
  { icon: "gem", title: "Quality First", text: "Every finish is chosen to look refined and age gracefully." },
  { icon: "lightbulb", title: "Innovation Always", text: "New textures, formats and ideas for contemporary interiors." },
  { icon: "users", title: "Customer Focused", text: "Clear advice and responsive support at every step." },
  { icon: "leaf", title: "Sustainable Future", text: "Thoughtful choices that help spaces last longer." },
] as const;

/**
 * Contact FAQ. Answers marked `isPlaceholder` avoid committing to business
 * terms that have not been confirmed — replace them with real policies.
 */
export const contactFaq: FaqItem[] = [
  {
    question: "Do you offer installation?",
    answer:
      "Installation options depend on your location and project. Share your project details through the form and our team will let you know what is available.",
    isPlaceholder: true,
  },
  {
    question: "What is your delivery area?",
    answer:
      "Delivery depends on your location and order size. Contact us with your project address and we will confirm availability.",
    isPlaceholder: true,
  },
  {
    question: "Can I request a custom design?",
    answer:
      "Yes — tell us about your space, preferred materials and finishes, and we will discuss which options and custom requests we can accommodate.",
    isPlaceholder: true,
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Payment methods are confirmed with your quote. Please ask our team when you request pricing.",
    isPlaceholder: true,
  },
];

/**
 * Business hours — `null` until confirmed (nothing is shown in the meantime).
 * Phone, email and address come from `footerContent.contact` (lib/site-data.ts);
 * once `verified` is true there, they become tel:/mailto: links and the map embeds.
 */
export const businessHours: string | null = null; // e.g. "Mon–Fri, 9am–5pm ET" once confirmed

export const projectTypes = [
  "Residential",
  "Commercial",
  "Industrial",
  "Hospitality",
  "Institutional",
  "Other",
] as const;

/** Figures supplied with the approved page designs. */
export const homeStatistics = [
  { value: "30+", label: "Projects" },
  { value: "10", label: "Countries" },
  { value: "40+", label: "Products" },
  { value: "4,000+", label: "Happy Clients" },
  { value: "10,000+", label: "Square Meters" },
];

export const projectStatistics = [
  { value: "100+", label: "Projects Completed" },
  { value: "50+", label: "Happy Clients" },
  { value: "10+", label: "Countries" },
];
