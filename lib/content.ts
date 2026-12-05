// Editable text and photos for the home, about and contact pages.
// Stored in the settings table (keys "home", "about", "contact") and edited
// in the admin panel under Pages. The defaults are the launch content.

export const ICON_NAMES = ["hide", "hands", "shield", "gift", "leaf", "badge", "heart", "star", "pin", "phone", "mail"] as const;
export type IconName = (typeof ICON_NAMES)[number];

export type IconItem = { icon: IconName; title: string; text: string };
export type Photo = { src: string; alt: string };

export const HOME_SECTIONS = ["features", "categories", "featured", "craft", "testimonials", "contact", "instagram", "newsletter"] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

export const HOME_SECTION_LABELS: Record<HomeSection, string> = {
  features: "Highlights strip",
  categories: "Shop by category",
  featured: "Featured products",
  craft: "Our craft",
  testimonials: "Customer reviews",
  contact: "Contact us",
  instagram: "Instagram photos",
  newsletter: "Stay updated",
};

export type HomeContent = {
  /** Section order below the hero banner. */
  order: HomeSection[];
  /** Sections switched off. */
  hidden: HomeSection[];
  features: IconItem[];
  categories: { title: string };
  featured: { title: string; buttonLabel: string };
  craft: { eyebrow: string; title: string; text: string; image: Photo; buttonLabel: string; points: IconItem[] };
  testimonials: { title: string };
  contact: { eyebrow: string; title: string; text: string; showForm: boolean };
  instagram: { title: string; photos: Photo[] };
  newsletter: { title: string; text: string };
};

export type AboutContent = {
  intro: { eyebrow: string; title: string; text: string; image: Photo };
  story: { show: boolean; eyebrow: string; title: string; paragraphs: string[] };
  values: { show: boolean; eyebrow: string; title: string; items: IconItem[] };
  process: { show: boolean; eyebrow: string; title: string; steps: { title: string; text: string }[]; photos: Photo[] };
  visit: { show: boolean; eyebrow: string; title: string };
};

export type ContactContent = { title: string; text: string };

export type PageContent = { home: HomeContent; about: AboutContent; contact: ContactContent };

export const DEFAULT_HOME: HomeContent = {
  order: [...HOME_SECTIONS],
  hidden: [],
  features: [
    { icon: "hide", title: "Premium Leather", text: "Genuine & high quality" },
    { icon: "hands", title: "Handcrafted", text: "By skilled artisans" },
    { icon: "shield", title: "Durable & Long Lasting", text: "Made for everyday use" },
    { icon: "gift", title: "Perfect for Gifting", text: "Elegant & timeless" },
  ],
  categories: { title: "Shop by Category" },
  featured: { title: "Featured Collection", buttonLabel: "View All Products" },
  craft: {
    eyebrow: "OUR CRAFT",
    title: "The Art Behind Art Emporium",
    text:
      "Based in Udaipur, Rajasthan, we create premium leather products with traditional craftsmanship and modern designs, made for people who value quality, style and durability.",
    image: { src: "/images/craft-artisan.png", alt: "An artisan's hands stitching tan leather with waxed thread" },
    buttonLabel: "Know More About Us",
    points: [
      { icon: "hide", title: "Handcrafted in Udaipur", text: "Rooted in traditional craftsmanship" },
      { icon: "leaf", title: "Sustainable Choice", text: "Long-lasting & eco-friendly" },
      { icon: "badge", title: "Made in India", text: "Proudly crafted in Rajasthan" },
    ],
  },
  testimonials: { title: "What Our Customers Say" },
  contact: {
    eyebrow: "GET IN TOUCH",
    title: "We'd Love to Hear From You",
    text: "Questions about a product, an order or a custom piece? Call, WhatsApp or send us a message.",
    showForm: true,
  },
  instagram: {
    title: "Follow Us on Instagram",
    photos: [
      { src: "/images/insta-1.png", alt: "Close-up of hand stitching on brown leather" },
      { src: "/images/insta-2.png", alt: "Leather duffle bag on a wooden bench by a sunny window" },
      { src: "/images/insta-3.png", alt: "Open leather diary with a pen and coffee on a desk" },
      { src: "/images/insta-4.png", alt: "Leather tote bag in a green courtyard" },
      { src: "/images/insta-5.png", alt: "Leather sling bag hanging on a Rajasthani wall" },
    ],
  },
  newsletter: { title: "Stay Updated", text: "Get new arrivals, exclusive offers and leather care tips." },
};

export const DEFAULT_ABOUT: AboutContent = {
  intro: {
    eyebrow: "About Us",
    title: "Handcrafted in the City of Lakes",
    text:
      "Art Emporium is a leather goods studio in Udaipur, Rajasthan. We make bags, totes, sling bags, diaries and travel essentials that blend traditional craftsmanship with clean, modern design.",
    image: { src: "/images/craft-artisan.png", alt: "An artisan's hands stitching tan leather with waxed thread" },
  },
  story: {
    show: true,
    eyebrow: "Our Story",
    title: "Made for people who value things that last",
    paragraphs: [
      "Udaipur has long been home to skilled craftspeople. Art Emporium grew out of that tradition, with a simple idea: make leather goods that look beautiful on day one and even better years later.",
      "We keep our designs simple and useful, choose leather that ages well, and let our artisans take the time each piece needs. The result is a bag or diary that feels personal, carries well and is made to be used every day.",
      "Whether you are buying for yourself or looking for a meaningful gift, every Art Emporium piece carries a little of Udaipur with it.",
    ],
  },
  values: {
    show: true,
    eyebrow: "What We Stand For",
    title: "Our Promise",
    items: [
      { icon: "hide", title: "Genuine Leather", text: "We work only with real leather, chosen for its feel, strength and the way it ages." },
      { icon: "hands", title: "Made by Hand", text: "Each piece is cut, stitched and finished by skilled artisans, not a production line." },
      { icon: "shield", title: "Built to Last", text: "Strong stitching and solid hardware, so your bag is ready for years of daily use." },
      { icon: "badge", title: "Proudly Local", text: "Designed and crafted in Udaipur, supporting the city's leather-working tradition." },
    ],
  },
  process: {
    show: true,
    eyebrow: "Our Craft",
    title: "How every piece is made",
    steps: [
      { title: "Choosing the leather", text: "Every hide is checked by hand for thickness, grain and colour before it is used." },
      { title: "Cutting & shaping", text: "Patterns are traced and cut carefully to make the most of each hide's best areas." },
      { title: "Hand stitching", text: "Panels are joined with strong waxed thread, with extra care at handles and corners." },
      { title: "Finishing & checking", text: "Edges are smoothed and burnished, hardware is fitted, and each piece is inspected." },
    ],
    photos: [
      { src: "/images/insta-1.png", alt: "Close-up of hand stitching on brown leather" },
      { src: "/images/insta-3.png", alt: "A finished leather diary open on a desk" },
      { src: "/images/insta-5.png", alt: "A leather sling bag hanging on a Rajasthani wall" },
    ],
  },
  visit: { show: true, eyebrow: "Visit Us", title: "Find us in the heart of Udaipur" },
};

export const DEFAULT_CONTACT: ContactContent = {
  title: "Contact Us",
  text: "Questions about a product, an order or a custom piece? We're happy to help.",
};

// ---------- cleaning ----------
// Used when reading (to fill gaps with defaults) and when saving (to trim and
// cap everything the form sends). `isImage` decides which photo URLs are kept.

type Clean = { isImage: (v: unknown) => v is string };
const anyImage = (v: unknown): v is string => typeof v === "string" && v.length > 0;

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const str = (v: unknown, fallback: string, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const list = <T>(v: unknown, fallback: T[], max: number, each: (x: unknown, i: number) => T | null): T[] =>
  Array.isArray(v) ? v.slice(0, max).map(each).filter((x): x is T => x !== null) : fallback;

const iconItem = (v: unknown): IconItem | null => {
  const o = obj(v);
  const title = str(o.title, "", 60);
  if (!title) return null;
  return {
    icon: ICON_NAMES.includes(o.icon as IconName) ? (o.icon as IconName) : "hide",
    title,
    text: str(o.text, "", 200),
  };
};

const photo = (c: Clean) => (v: unknown): Photo | null => {
  const o = obj(v);
  return c.isImage(o.src) ? { src: o.src, alt: str(o.alt, "", 200) } : null;
};

const onePhoto = (v: unknown, fallback: Photo, c: Clean): Photo => photo(c)(v) ?? fallback;

export function cleanHome(input: unknown, c: Clean = { isImage: anyImage }): HomeContent {
  const v = obj(input);
  const d = DEFAULT_HOME;
  const isSection = (x: unknown): x is HomeSection => HOME_SECTIONS.includes(x as HomeSection);
  // Keep the saved order, then add any section that is new since it was saved.
  const saved = Array.isArray(v.order) ? [...new Set(v.order.filter(isSection))] : d.order;
  const order = [...saved, ...HOME_SECTIONS.filter((s) => !saved.includes(s))];
  const hidden = Array.isArray(v.hidden) ? [...new Set(v.hidden.filter(isSection))] : d.hidden;

  const craft = obj(v.craft);
  const contact = obj(v.contact);
  const insta = obj(v.instagram);
  const news = obj(v.newsletter);
  const featured = obj(v.featured);
  return {
    order,
    hidden,
    features: list(v.features, d.features, 8, iconItem),
    categories: { title: str(obj(v.categories).title, d.categories.title, 80) },
    featured: {
      title: str(featured.title, d.featured.title, 80),
      buttonLabel: str(featured.buttonLabel, d.featured.buttonLabel, 40),
    },
    craft: {
      eyebrow: str(craft.eyebrow, d.craft.eyebrow, 60),
      title: str(craft.title, d.craft.title, 120),
      text: str(craft.text, d.craft.text, 1000),
      image: onePhoto(craft.image, d.craft.image, c),
      buttonLabel: str(craft.buttonLabel, d.craft.buttonLabel, 40),
      points: list(craft.points, d.craft.points, 6, iconItem),
    },
    testimonials: { title: str(obj(v.testimonials).title, d.testimonials.title, 80) },
    contact: {
      eyebrow: str(contact.eyebrow, d.contact.eyebrow, 60),
      title: str(contact.title, d.contact.title, 120),
      text: str(contact.text, d.contact.text, 500),
      showForm: bool(contact.showForm, d.contact.showForm),
    },
    instagram: {
      title: str(insta.title, d.instagram.title, 80),
      photos: list(insta.photos, d.instagram.photos, 10, photo(c)),
    },
    newsletter: { title: str(news.title, d.newsletter.title, 80), text: str(news.text, d.newsletter.text, 300) },
  };
}

export function cleanAbout(input: unknown, c: Clean = { isImage: anyImage }): AboutContent {
  const v = obj(input);
  const d = DEFAULT_ABOUT;
  const intro = obj(v.intro);
  const story = obj(v.story);
  const values = obj(v.values);
  const proc = obj(v.process);
  const visit = obj(v.visit);
  return {
    intro: {
      eyebrow: str(intro.eyebrow, d.intro.eyebrow, 60),
      title: str(intro.title, d.intro.title, 120),
      text: str(intro.text, d.intro.text, 1000),
      image: onePhoto(intro.image, d.intro.image, c),
    },
    story: {
      show: bool(story.show, d.story.show),
      eyebrow: str(story.eyebrow, d.story.eyebrow, 60),
      title: str(story.title, d.story.title, 120),
      paragraphs: list(story.paragraphs, d.story.paragraphs, 8, (p) => str(p, "", 1500) || null),
    },
    values: {
      show: bool(values.show, d.values.show),
      eyebrow: str(values.eyebrow, d.values.eyebrow, 60),
      title: str(values.title, d.values.title, 120),
      items: list(values.items, d.values.items, 8, iconItem),
    },
    process: {
      show: bool(proc.show, d.process.show),
      eyebrow: str(proc.eyebrow, d.process.eyebrow, 60),
      title: str(proc.title, d.process.title, 120),
      steps: list(proc.steps, d.process.steps, 8, (s) => {
        const o = obj(s);
        const title = str(o.title, "", 80);
        return title ? { title, text: str(o.text, "", 300) } : null;
      }),
      photos: list(proc.photos, d.process.photos, 3, photo(c)),
    },
    visit: {
      show: bool(visit.show, d.visit.show),
      eyebrow: str(visit.eyebrow, d.visit.eyebrow, 60),
      title: str(visit.title, d.visit.title, 120),
    },
  };
}

export function cleanContact(input: unknown): ContactContent {
  const v = obj(input);
  return { title: str(v.title, DEFAULT_CONTACT.title, 80), text: str(v.text, DEFAULT_CONTACT.text, 500) };
}
