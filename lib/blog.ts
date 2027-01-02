/**
 * Blog articles (pages: /blog and /blog/[slug]).
 *
 * TO ADD AN ARTICLE: add an entry to `blogPosts` and a photo key to lib/images.ts.
 * The card, page, sitemap entry and pagination follow automatically.
 *
 * EDITORIAL NOTE: same rule as lib/articles.ts. These are general guides, so they
 * avoid prices, ratings, lifespans and test results. Cite a source before adding one.
 */
import { articles, type Article } from "./articles";
import { POSTS_PER_PAGE, type BlogEntry } from "./blog-list";

export type BlogPost = Article & {
  /** Last words of the title, kept together on the second line of the card. */
  titleEnd?: string;
  /** Button at the end of the article. */
  related: { label: string; href: string };
};

export const blogPosts: BlogPost[] = [
  {
    slug: "top-5-interior-design-trends-for-2026",
    image: "blogInteriorTrends",
    title: "Top 5 Interior Design Trends for 2026",
    titleEnd: "for 2026",
    excerpt: "Warm neutrals, textured walls and softer shapes: five ideas shaping calm, comfortable homes, and simple ways to try each one.",
    topic: "Trends",
    published: "2026-06-16",
    related: { label: "Explore Products", href: "/products" },
    sections: [
      {
        heading: "1. Warm neutrals instead of cool grey",
        paragraphs: [
          "Cream, sand, oatmeal and soft brown are taking over from cool grey. They make a room feel relaxed in daylight and cozy under lamps, and they sit easily beside wood, stone and brass.",
          "If repainting is too much, start with the largest textiles in the room. A rug, curtains and cushions in related warm tones change the mood without touching the walls.",
        ],
      },
      {
        heading: "2. Walls with texture",
        paragraphs: [
          "Flat painted walls are giving way to surfaces you want to touch. Slatted, fluted and marble-look panels catch the light differently through the day, so even a simple room has depth.",
          "One wall is usually enough. Behind the sofa, the bed or the TV, texture becomes the focal point and the other walls can stay quiet.",
        ],
      },
      {
        heading: "3. Curved, softer furniture",
        paragraphs: [
          "Rounded sofas, oval tables and arched mirrors soften rooms that are full of straight lines. One curved piece is enough to change how a space feels, and it also makes walkways easier to move through.",
        ],
      },
      {
        heading: "4. Lighting in layers",
        paragraphs: [
          "A single ceiling light makes everything look flat. Designers are combining overhead light with floor lamps, table lamps and concealed LED strips, so the room can be bright for cooking and gentle in the evening.",
        ],
      },
      {
        heading: "5. Greenery as part of the design",
        paragraphs: [
          "Plants are being planned like furniture rather than added at the end. A tall olive tree can fill an empty corner, and a trailing plant softens a shelf. Where daylight is limited, a good artificial plant gives the same shape and color.",
        ],
      },
      {
        heading: "How to use trends without regret",
        paragraphs: ["Choose the ideas that suit the way you live, and keep the expensive decisions simple:"],
        list: [
          "Keep large, long-term pieces neutral",
          "Try a trend first in something easy to change, such as a lamp or cushions",
          "Repeat each new color or finish at least twice so it looks intentional",
        ],
      },
    ],
  },
  {
    slug: "how-to-choose-the-perfect-wall-panels",
    image: "blogChooseWallPanels",
    title: "How to Choose the Perfect Wall Panels",
    titleEnd: "Wall Panels",
    excerpt: "Start with the room, then the finish, then the details. A step-by-step way to choose panels you will still love in years to come.",
    topic: "Buying Guide",
    published: "2026-06-12",
    related: { label: "Browse Wall Panels", href: "/products/all?category=wall-panels" },
    sections: [
      {
        heading: "Begin with the room, not the panel",
        paragraphs: [
          "Think about what the wall has to do. A hallway wall gets brushed by bags and coats, a bathroom wall meets moisture, and a living-room wall mostly needs to look beautiful. Those needs narrow the choice before you compare a single color.",
        ],
      },
      {
        heading: "Match the finish to the mood",
        paragraphs: ["Each panel family gives a room a different character:"],
        list: [
          "Marble-look panels feel bright, polished and formal",
          "Slat and acoustic panels feel warm and add vertical rhythm",
          "Fluted panels give a softer, more subtle texture",
          "Stone-look panels bring a natural, grounded feel",
          "Mirror sheets reflect light and make a space feel more open",
        ],
      },
      {
        heading: "Check the light and the scale",
        paragraphs: [
          "Look at a sample on the actual wall in the morning and again in the evening. Glossy finishes reflect windows and lamps, while matte ones stay calmer.",
          "Scale matters too. Large, dramatic veining needs a wide wall and some distance to be appreciated. In a small room, a finer pattern is usually easier to live with.",
        ],
      },
      {
        heading: "Measure before you order",
        paragraphs: [
          "Write down the width and height of the wall, and mark every socket, switch, door and window. Note whether the surface is flat and dry. Photos help, especially of corners and edges, because that is where trims and joints need planning.",
        ],
      },
      {
        heading: "Confirm the technical details",
        paragraphs: [
          "Before using panels in wet areas, near heat or in a commercial building, check the specifications of the exact product and any local requirements. If you are unsure, send us the measurements and a few photos, and our team will help you compare suitable options.",
        ],
      },
    ],
  },
  {
    slug: "modern-decor-ideas-for-small-spaces",
    image: "blogSmallSpaces",
    title: "Modern Decor Ideas for Small Spaces",
    titleEnd: "Small Spaces",
    excerpt: "A small room can still feel open and elegant. Use light, mirrors and vertical lines to make the most of every corner.",
    topic: "Design Ideas",
    published: "2026-06-10",
    related: { label: "Browse Mirrors", href: "/products/all?category=mirrors-frames" },
    sections: [
      {
        heading: "Let the light travel",
        paragraphs: [
          "Keep windows clear and choose light curtains that hang from close to the ceiling. Pale walls and a light rug bounce daylight further into the room, so the edges feel less heavy.",
        ],
      },
      {
        heading: "Put a mirror to work",
        paragraphs: [
          "A mirror opposite or beside a window repeats the view and the daylight. One large mirror usually looks calmer than several small ones, and a full-length mirror adds height as well as depth.",
        ],
      },
      {
        heading: "Draw the eye upward",
        paragraphs: [
          "Vertical lines make a low room feel taller. Slat panels, tall plants and floor-length curtains all do this without using much floor space.",
        ],
      },
      {
        heading: "Choose fewer, better pieces",
        paragraphs: ["Many small items make a room feel busy. Look for furniture that earns its place:"],
        list: [
          "Sofas and tables on legs, so more of the floor is visible",
          "A storage bench or ottoman instead of an extra chair",
          "Wall-mounted lights or clocks that free up surfaces",
          "A round coffee table that is easy to walk around",
        ],
      },
      {
        heading: "Keep one focal point",
        paragraphs: [
          "Give the room a single moment of drama, such as a marble-look wall behind the TV or one striking lamp. When everything else stays quiet, the space reads as considered rather than cramped.",
        ],
      },
    ],
  },
  {
    slug: "the-benefits-of-pvc-panels-in-modern-homes",
    image: "blogPvcPanels",
    title: "The Benefits of PVC Panels in Modern Homes",
    titleEnd: "in Modern Homes",
    excerpt: "Why many homeowners choose PVC panels for feature walls, where they work well and what to check before you buy.",
    topic: "Materials",
    published: "2026-06-05",
    related: { label: "Browse Wall Panels", href: "/products/all?category=wall-panels" },
    sections: [
      {
        heading: "The look of stone or wood, in a sheet",
        paragraphs: [
          "PVC panels are manufactured sheets with a decorative surface. They can recreate the look of marble, wood or textured plaster, and the pattern stays consistent from one sheet to the next, which helps on a wide wall.",
        ],
      },
      {
        heading: "Lighter to handle",
        paragraphs: [
          "Sheets are generally much lighter than natural stone slabs. That makes them easier to carry through a home, and it can simplify the work on an upper floor or in a finished room.",
        ],
      },
      {
        heading: "Simple everyday care",
        paragraphs: [
          "Smooth surfaces have no grout lines to scrub. Regular cleaning is usually a soft damp cloth followed by a dry one. Avoid abrasive pads and harsh solvents, which can dull the finish.",
        ],
      },
      {
        heading: "Where they work well",
        paragraphs: ["PVC panels are often used for:"],
        list: [
          "TV and sofa feature walls",
          "Headboard walls in bedrooms",
          "Entrances and hallways",
          "Refreshing a dated wall without retiling",
        ],
      },
      {
        heading: "What to check first",
        paragraphs: [
          "Panels are not all the same. Ask about the recommended wall surface, adhesive and joint trims, and check the product's own guidance before using it near a stove, a fireplace or in a shower. The wall should be clean, dry and flat, since panels follow the surface behind them.",
        ],
      },
    ],
  },
  {
    slug: "how-to-create-a-luxury-look-on-a-budget",
    image: "blogLuxuryBudget",
    title: "How to Create a Luxury Look on a Budget",
    titleEnd: "on a Budget",
    excerpt: "An expensive-looking room is mostly about restraint. Here is where to spend, where to save and which details matter most.",
    topic: "Design Ideas",
    published: "2026-06-01",
    related: { label: "Explore Products", href: "/products" },
    sections: [
      {
        heading: "Edit before you buy",
        paragraphs: [
          "Clear surfaces look more luxurious than full ones. Remove everything from a shelf or table, then put back only the pieces you really like, leaving space between them. This step costs nothing and often makes the biggest difference.",
        ],
      },
      {
        heading: "Invest in one feature wall",
        paragraphs: [
          "Instead of spreading the budget across the whole room, give one wall a rich finish. A marble-look sheet or slat panel behind the sofa sets the tone, and simple paint is enough everywhere else.",
        ],
      },
      {
        heading: "Limit the palette",
        paragraphs: [
          "Choose two or three main colors and one metal. Cream, walnut and gold is a classic combination. Repeating the same metal on lamps, frames and handles ties together pieces that were bought at different times.",
        ],
      },
      {
        heading: "Improve the lighting",
        paragraphs: [
          "Swap one harsh ceiling light for several warm sources at different heights. A floor lamp beside the sofa and a table lamp on a console create a softer, hotel-like atmosphere.",
        ],
      },
      {
        heading: "Finish with generous details",
        paragraphs: ["Small upgrades feel more expensive when they are generously sized:"],
        list: [
          "Curtains that reach the floor",
          "A rug large enough for the front legs of the sofa",
          "One large artwork or mirror instead of many small ones",
          "A tall plant in a simple pot",
        ],
      },
    ],
  },
  {
    slug: "decorating-tips-for-a-timeless-home",
    image: "blogTimelessHome",
    title: "Decorating Tips for a Timeless Home",
    titleEnd: "Timeless Home",
    excerpt: "Rooms that age well share a few quiet habits: good proportions, natural tones and pieces chosen with patience.",
    topic: "Design Ideas",
    published: "2026-05-18",
    related: { label: "See Our Projects", href: "/projects" },
    sections: [
      {
        heading: "Build on a neutral base",
        paragraphs: [
          "Keep the parts that are hardest to change, such as walls, floors and the main sofa, in natural tones. You can then refresh the room with cushions, art and flowers as your taste changes.",
        ],
      },
      {
        heading: "Respect proportion",
        paragraphs: [
          "Furniture should suit the size of the room and of the pieces around it. A coffee table close to the height of the sofa seat and a lamp that lights the page rather than your eyes will always feel right.",
        ],
      },
      {
        heading: "Mix old and new",
        paragraphs: [
          "A room bought in one day can look like a showroom. Combine modern pieces with something inherited, handmade or collected, and the space starts to tell your story.",
        ],
      },
      {
        heading: "Choose familiar materials",
        paragraphs: ["Some finishes have been used for generations, and they keep working together:"],
        list: [
          "Wood tones with visible grain",
          "Marble and marble-look surfaces with natural veining",
          "Linen, wool and cotton textiles",
          "Brushed gold or black metal details",
        ],
      },
      {
        heading: "Take your time",
        paragraphs: [
          "Live in a room for a few weeks before making the final choices. You will notice where you sit, where the light falls and what is missing. Decisions made slowly tend to last longest.",
        ],
      },
    ],
  },
  {
    slug: "how-to-style-a-statement-mirror",
    image: "blogMirrors",
    title: "How to Style a Statement Mirror",
    excerpt: "Where to hang it, how big it should be and what to place beside it, so a mirror becomes the highlight of the room.",
    topic: "Mirrors",
    published: "2026-04-27",
    related: { label: "Browse Mirrors", href: "/products/all?category=mirrors-frames" },
    sections: [
      {
        heading: "Think about what it reflects",
        paragraphs: [
          "Before you hang a mirror, hold it in place and look at the reflection. A window, a plant or a lamp is worth repeating. A cluttered shelf or an open doorway is not.",
        ],
      },
      {
        heading: "Choose the right size",
        paragraphs: [
          "Above a console or mantel, a mirror narrower than the furniture beneath it usually looks balanced. In a dressing area or hallway, a full-length mirror is more useful and makes the space feel taller.",
        ],
      },
      {
        heading: "Let the shape contrast",
        paragraphs: [
          "Round and arched mirrors soften rooms with many straight edges. Rectangular ones add order to a relaxed space. LED mirrors give an even glow, which is helpful in dressing areas and entrances.",
        ],
      },
      {
        heading: "Keep the styling simple",
        paragraphs: [
          "Place one tall object, such as a vase with branches, to one side and something low on the other. Leave part of the surface empty so the mirror stays the main attraction.",
          "Mirrors can be heavy. Check the weight and use fixings that suit your type of wall, or ask a professional to hang it.",
        ],
      },
    ],
  },
  {
    slug: "decorating-with-artificial-plants",
    image: "blogPlants",
    title: "Decorating with Artificial Plants",
    excerpt: "Greenery without the watering can. Choose, place and care for artificial plants so that they look natural.",
    topic: "Plants",
    published: "2026-04-08",
    related: { label: "Browse Plants", href: "/products/all?category=plants-flowers" },
    sections: [
      {
        heading: "Put them where a real plant could live",
        paragraphs: [
          "An artificial tree looks most convincing near a window or in a bright corner, because that is where we expect to see one. In darker rooms, place it beside a lamp so the leaves catch some light.",
        ],
      },
      {
        heading: "Shape the branches",
        paragraphs: [
          "Plants are packed tightly for shipping. Spend a few minutes bending the stems outward in different directions and turning some leaves. Slight irregularity is what makes them look real.",
        ],
      },
      {
        heading: "Choose a better pot",
        paragraphs: [
          "Set the plant inside a planter that suits the room and cover the base with pebbles or moss. For tall trees, a heavy planter also helps with stability.",
        ],
      },
      {
        heading: "Vary the height",
        paragraphs: [
          "Combine one tall plant with a medium one and something low. An odd number of plants in related greens looks more natural than a matching pair.",
        ],
      },
      {
        heading: "Keep them fresh",
        paragraphs: [
          "Dust is what gives artificial plants away. Wipe large leaves with a soft damp cloth and use a soft brush on fine ones. Long exposure to strong sun can fade some materials, so check the product details before placing them outdoors.",
        ],
      },
    ],
  },
  {
    slug: "layered-lighting-for-a-warm-home",
    image: "blogLighting",
    title: "Layered Lighting for a Warm Home",
    excerpt: "Ambient, task and accent: combine three kinds of light and the same room can suit dinner, reading and quiet evenings.",
    topic: "Lighting",
    published: "2026-03-20",
    related: { label: "Browse Lighting", href: "/products/all?category=lighting" },
    sections: [
      {
        heading: "Ambient light sets the base",
        paragraphs: [
          "This is the general light that lets you move around safely. A chandelier, pendant or ceiling lamp usually provides it. Where possible, put it on a dimmer with compatible bulbs so it can step back in the evening.",
        ],
      },
      {
        heading: "Task light helps you see",
        paragraphs: [
          "Reading, cooking and working need light close to the activity. A floor lamp behind the armchair or a table lamp on the desk puts it where it is needed without brightening the whole room.",
        ],
      },
      {
        heading: "Accent light adds atmosphere",
        paragraphs: [
          "LED strips, wall lights and illuminated wall art draw attention to texture. Light that grazes a slatted or fluted panel from above or from the side brings out its shadows beautifully.",
        ],
      },
      {
        heading: "Keep the color consistent",
        paragraphs: [
          "Mixing warm and cool bulbs in one view looks accidental. Choose a similar color temperature for lamps that are seen together. Warm white is a popular choice for living rooms and bedrooms.",
        ],
      },
      {
        heading: "Plan before you decorate",
        paragraphs: [
          "Decide where lamps and LED strips will go before panels and furniture are installed, so cables can be hidden. Ask a qualified electrician to handle any fixed wiring.",
        ],
      },
    ],
  },
];

/** The first six posts open the blog, the Resources guides follow, and the remaining posts close it. */
const posts = blogPosts.map((post) => ({ ...post, href: `/blog/${post.slug}` }));
const guides = articles.map((article) => ({ ...article, titleEnd: undefined, href: `/resources/${article.slug}` }));

export const blogEntries: BlogEntry[] = [...posts.slice(0, POSTS_PER_PAGE), ...guides, ...posts.slice(POSTS_PER_PAGE)].map(
  ({ slug, title, titleEnd, published, image, href }) => ({ slug, title, titleEnd, published, image, href }),
);

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}
