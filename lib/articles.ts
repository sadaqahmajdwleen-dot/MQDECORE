/**
 * Resources & Blog articles (pages: /resources and /resources/[slug]).
 *
 * EDITORIAL NOTE: these are general, non-technical guides. They deliberately
 * avoid specific figures (ratings, lifespans, test results). Before adding any
 * technical claim, cite the manufacturer data sheet or another source.
 */
import type { MaterialPlaceholderKind, ProjectPlaceholderKind } from "./site-data";

export type ArticleSection = {
  heading: string;
  paragraphs: string[];
  list?: string[];
};

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  /** ISO date. */
  published: string;
  cover:
    | { type: "material"; kind: MaterialPlaceholderKind }
    | { type: "scene"; kind: ProjectPlaceholderKind };
  image?: { src: string; alt: string };
  sections: ArticleSection[];
};

export const articles: Article[] = [
  {
    slug: "what-are-acoustic-slat-wall-panels",
    title: "What Are Acoustic Slat Wall Panels?",
    excerpt:
      "How slatted wood-look panels with a felt backing work, where they look best and what to consider before choosing them.",
    topic: "Product Guide",
    published: "2026-10-06",
    cover: { type: "material", kind: "slat" },
    sections: [
      {
        heading: "A closer look at the design",
        paragraphs: [
          "Acoustic slat wall panels combine vertical wood-look slats with a soft felt backing visible in the gaps between them. The result is a linear, rhythmic texture that has become a signature of contemporary interiors.",
          "The felt backing is what gives these panels their 'acoustic' name: soft, porous materials can help absorb some sound reflections in a room. How much difference they make depends on the specific product, how much wall area is covered and the room itself — check the manufacturer's data if acoustic performance is a priority.",
        ],
      },
      {
        heading: "Where slat panels work best",
        paragraphs: ["Slat panels are versatile, but they shine where a wall needs to become a focal point:"],
        list: [
          "Behind a sofa or TV in a living room",
          "As a headboard wall in a bedroom",
          "Behind a reception desk or in a meeting room",
          "In restaurants and lounges, often paired with warm lighting",
        ],
      },
      {
        heading: "Choosing a finish",
        paragraphs: [
          "Darker walnut tones feel rich and enveloping, natural oak tones feel lighter and more Scandinavian, and charcoal finishes create a dramatic, modern backdrop. Consider the room's natural light, flooring and furniture when choosing.",
          "Slat panels also combine well with other textures — a marble-look panel framed by slats is a popular way to create a luxurious feature wall.",
        ],
      },
      {
        heading: "Next steps",
        paragraphs: [
          "If you are considering slat panels, measure the wall, note any sockets or switches, and share photos of the space with our team. We can help you compare finishes and plan the layout.",
        ],
      },
    ],
  },
  {
    slug: "pvc-marble-vs-natural-marble",
    title: "PVC Marble vs Natural Marble: What's the Difference?",
    excerpt:
      "Natural stone or a marble-look sheet? A plain-language comparison of appearance, handling, installation and budget considerations.",
    topic: "Materials",
    published: "2026-09-22",
    cover: { type: "material", kind: "marble" },
    sections: [
      {
        heading: "Two different materials",
        paragraphs: [
          "Natural marble is a stone that is quarried, cut into slabs or tiles and polished. Every piece is unique, and its veining comes from the stone itself.",
          "PVC marble sheets are manufactured panels with a marble pattern printed or laminated onto the surface and finished with a gloss or matte coating. They aim to recreate the look of marble in a lighter, sheet-based format.",
        ],
      },
      {
        heading: "Appearance",
        paragraphs: [
          "Natural marble has depth and variation that many people love — no two slabs are the same. Marble-look sheets offer a consistent, repeatable pattern, which can make it easier to match panels across a large wall.",
        ],
      },
      {
        heading: "Weight and installation",
        paragraphs: [
          "Stone slabs are heavy and usually require specialist fabrication and installation. Sheet panels are generally much lighter and are installed differently, but the right method still depends on the product and the wall it is going on. Always follow the manufacturer's installation instructions.",
        ],
      },
      {
        heading: "Which should you choose?",
        paragraphs: ["The right choice depends on your priorities. Ask yourself:"],
        list: [
          "Is a one-of-a-kind natural material important to you?",
          "What is the budget for both materials and installation?",
          "What kind of wall, room and moisture conditions are involved?",
          "How quickly does the project need to be finished?",
        ],
      },
      {
        heading: "Talk it through",
        paragraphs: [
          "Our team can show you marble-look options and help you weigh them against your project's requirements.",
        ],
      },
    ],
  },
  {
    slug: "best-wall-panels-for-modern-living-rooms",
    title: "Best Wall Panels for Modern Living Rooms",
    excerpt:
      "Slats, marble, fluted or stone? Ideas for creating a living-room feature wall that feels modern, warm and balanced.",
    topic: "Design Ideas",
    published: "2026-09-08",
    cover: { type: "scene", kind: "residential" },
    sections: [
      {
        heading: "Start with the focal point",
        paragraphs: [
          "In most living rooms, the natural focal point is the wall behind the sofa or the TV. Choosing one wall for a panel feature keeps the room balanced and lets the texture take centre stage.",
        ],
      },
      {
        heading: "Four popular directions",
        paragraphs: [],
        list: [
          "Wood slat panels — warm, rhythmic and inviting, especially with hidden LED strips.",
          "Marble-look panels — elegant and luminous, ideal for a statement TV wall.",
          "Fluted panels — a subtle, tactile texture that plays with light and shadow.",
          "Stone-look panels — natural character for fireplace walls and cosy spaces.",
        ],
      },
      {
        heading: "Mixing materials",
        paragraphs: [
          "Many of the most striking living rooms combine two materials: a marble-look centre panel framed by wood slats, for example. Keep the palette tight — two or three tones — so the result feels intentional.",
        ],
      },
      {
        heading: "Lighting makes the difference",
        paragraphs: [
          "Grazing light from above or below brings out texture, while warm backlighting adds depth to marble-look surfaces. Plan lighting alongside your panels rather than afterwards.",
        ],
      },
    ],
  },
  {
    slug: "how-to-choose-wall-panels-for-commercial-spaces",
    title: "How to Choose Wall Panels for Commercial Spaces",
    excerpt:
      "A practical checklist for offices, retail, hospitality and public spaces — from brand fit to compliance questions.",
    topic: "Commercial",
    published: "2026-08-25",
    cover: { type: "scene", kind: "office" },
    sections: [
      {
        heading: "Begin with the brief",
        paragraphs: [
          "Commercial interiors have to look good and work hard. Before choosing a finish, gather the key requirements from the client, designer and contractor.",
        ],
      },
      {
        heading: "A selection checklist",
        paragraphs: [],
        list: [
          "Brand fit: does the material support the look and feel of the business?",
          "Traffic: how much contact and wear will the wall see?",
          "Cleaning: what maintenance routine will the space have?",
          "Compliance: what fire, building-code or accessibility requirements apply? Confirm these with the project's design professional and the product's documentation.",
          "Programme: how do lead times and installation fit the schedule?",
        ],
      },
      {
        heading: "Use features strategically",
        paragraphs: [
          "Concentrating premium finishes in high-impact areas — reception, lobby, meeting rooms — gives the strongest first impression while keeping budgets under control.",
        ],
      },
      {
        heading: "Request samples and documentation",
        paragraphs: [
          "For commercial projects, always review product documentation and physical samples before ordering. Our team can help you gather what you need for your specification.",
        ],
      },
    ],
  },
  {
    slug: "wall-panel-installation-guide",
    title: "Wall Panel Installation: A Complete Guide",
    excerpt:
      "What to prepare before installation day, the typical steps involved and when to call in a professional installer.",
    topic: "Installation",
    published: "2026-08-11",
    cover: { type: "material", kind: "fluted" },
    sections: [
      {
        heading: "Always follow the product instructions",
        paragraphs: [
          "Every panel system has its own installation method, adhesives, fixings and tolerances. This guide gives a general overview — the manufacturer's instructions for your specific product always come first.",
        ],
      },
      {
        heading: "Before you start",
        paragraphs: [],
        list: [
          "Measure the wall and plan the layout, including cut panels at the edges.",
          "Check the wall is sound, clean, dry and reasonably flat.",
          "Locate sockets, switches, pipes and cables before fixing anything.",
          "Let panels acclimatise in the room if the instructions recommend it.",
        ],
      },
      {
        heading: "Typical installation steps",
        paragraphs: [],
        list: [
          "Mark a level or plumb starting line.",
          "Cut the first panel to size with the recommended tools.",
          "Fix using the adhesive, clips or screws specified for the product.",
          "Work across the wall, checking alignment as you go.",
          "Finish edges and corners with the matching trims.",
        ],
      },
      {
        heading: "When to use a professional",
        paragraphs: [
          "For large walls, ceilings, wet areas, exterior cladding or commercial projects, a professional installer is strongly recommended. Contact us and we can discuss installation options for your area.",
        ],
      },
    ],
  },
  {
    slug: "how-to-maintain-pvc-marble-panels",
    title: "How to Maintain PVC Marble Panels",
    excerpt:
      "Simple everyday care to keep marble-look panels looking glossy and fresh — and what to avoid.",
    topic: "Care",
    published: "2026-07-28",
    cover: { type: "material", kind: "pvcMarble" },
    sections: [
      {
        heading: "Everyday cleaning",
        paragraphs: [
          "For routine cleaning, a soft cloth with warm water and a mild, non-abrasive cleaner is usually all that is needed. Wipe gently and dry the surface to avoid streaks on glossy finishes.",
          "Check the manufacturer's care guide for your specific panel, as recommendations can vary.",
        ],
      },
      {
        heading: "What to avoid",
        paragraphs: [],
        list: [
          "Abrasive pads, scouring powders and wire brushes",
          "Harsh solvents unless the manufacturer approves them",
          "Placing strong heat sources directly against the panels",
        ],
      },
      {
        heading: "Spot care",
        paragraphs: [
          "Deal with marks and splashes promptly. Test any new cleaning product on a small, hidden area first.",
        ],
      },
      {
        heading: "Need advice?",
        paragraphs: [
          "If you are unsure how to care for a particular finish, get in touch and our team will point you to the right guidance.",
        ],
      },
    ],
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function formatArticleDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
