// Small helpers and fixed content used by the storefront.
// Products, categories, contact details and delivery charges now live in the
// database and are edited in the admin panel (see lib/server/catalog.ts).

import type { DeliverySettings, StoreSettings, Testimonial } from "./types";

/** Used until the admin saves store settings for the first time. */
export const DEFAULT_STORE: StoreSettings = {
  address: "Zaria Marg, Chamanpura, Near Raza Hotel, Hathipol Market, Udaipur, Rajasthan",
  email: "hraza1111raza@gmail.com",
  phone: "8290443287",
  whatsapp: "918290443287",
  instagramHandle: "artwemporium",
  instagram: "https://www.instagram.com/artwemporium/",
  facebook: "",
  youtube: "",
  linkedin: "",
};

/** Used until the admin saves delivery settings for the first time. */
export const DEFAULT_DELIVERY: DeliverySettings = {
  flatFee: 0,
  freeAbove: 0,
  estimate: "Delivered across India in 5–7 working days",
};

/** Phone number as an international tel: link. */
export const telHref = (phone: string) => `tel:+91${phone.replace(/\D/g, "").slice(-10)}`;

/** Opens the shop's address in Google Maps. */
export const mapsLink = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Art Emporium, ${address}`)}`;

export const whatsappLink = (
  number: string,
  message = "Hi Art Emporium, I'd like to place an order.",
) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

export type NavLink = { label: string; href: string; hasMenu?: boolean };

export const navLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop", hasMenu: true },
  { label: "About Us", href: "/about" },
  { label: "Our Craft", href: "/about#process" },
  { label: "Contact Us", href: "/contact" },
];

export const categoryHref = (slug: string) => `/shop?category=${slug}`;

// TODO: these are the sample reviews from the design, not real customers.
// They show only until reviews are marked "Show on homepage" in the admin panel.
export const sampleTestimonials: Testimonial[] = [
  {
    name: "Aamir Khan",
    rating: 5,
    quote:
      "Excellent leather quality and craftsmanship. The bag feels premium and very durable!",
  },
  {
    name: "Sana Parveen",
    rating: 5,
    quote: "Loved the tote bag! Spacious, stylish and perfect for daily use.",
  },
  {
    name: "Rohit Mehta",
    rating: 5,
    quote:
      "The leather diary is amazing. Great finish, sturdy, and worth the price.",
  },
  {
    name: "Priya Sharma",
    rating: 5,
    quote:
      "Bought the messenger bag for work. The stitching is neat and it gets better with every use.",
  },
  {
    name: "Vikram Singh",
    rating: 4,
    quote: "Solid sling bag, fits my phone, wallet and keys easily. Delivery was quick too.",
  },
  {
    name: "Neha Joshi",
    rating: 5,
    quote:
      "Gifted the diary to my father and he loved it. The leather smells and feels genuine.",
  },
  {
    name: "Arjun Rathore",
    rating: 5,
    quote: "You can tell it is handmade. Proper finishing on the edges and strong brass buckles.",
  },
  {
    name: "Meera Iyer",
    rating: 4,
    quote: "The tote is roomy and the colour is exactly like the photos. Very happy with it.",
  },
  {
    name: "Kabir Malhotra",
    rating: 5,
    quote: "Second order from Art Emporium. Great quality for the price and well packed.",
  },
];

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const discountPercent = (price: number, mrp: number) =>
  mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;

/** "leather-tote-bag" from "Leather Tote Bag!" */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
