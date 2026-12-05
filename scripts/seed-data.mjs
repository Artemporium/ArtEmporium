// Starting catalogue, copied from the old hard-coded lib/data.ts.
// Used once by scripts/seed.mjs to fill an empty database. After that the
// admin panel is the source of truth; editing this file changes nothing.

export const categories = [
  { slug: "leather-bags", name: "Leather Bags", image: "/images/cat-leather-bags.png" },
  { slug: "tote-bags", name: "Tote Bags", image: "/images/cat-tote-bags.png" },
  { slug: "sling-bags", name: "Sling Bags", image: "/images/cat-sling-bags.png" },
  { slug: "leather-diaries", name: "Leather Diaries", image: "/images/cat-leather-diaries.png" },
  { slug: "duffle-bags", name: "Duffle Bags", image: "/images/cat-duffle-bags.png" },
  { slug: "leather-belts", name: "Leather Belts", image: "/images/plain-belt.png" },
  { slug: "leather-caps", name: "Leather Caps", image: "/images/plain-cap.png" },
  { slug: "home-essentials", name: "Home Essentials", image: "/images/plain-chair.png" },
];

export const products = [
  {
    slug: "classic-leather-messenger-bag",
    name: "Classic Leather Messenger Bag",
    category: "leather-bags",
    images: ["/images/prod-messenger.png"],
    price: 3999,
    mrp: 4999,
    rating: 5,
    reviews: 128,
    featured: true,
    description:
      "A classic messenger bag with a full front flap and twin buckle straps. Roomy enough for daily essentials, with an adjustable shoulder strap for all-day carry.",
    highlights: [
      "Front flap with two buckle closures",
      "Adjustable shoulder strap and top grab handle",
      "Hand-stitched in Udaipur",
    ],
  },
  {
    slug: "premium-leather-tote-bag",
    name: "Premium Leather Tote Bag",
    category: "tote-bags",
    images: ["/images/prod-tote.png"],
    price: 2999,
    mrp: 3499,
    rating: 4.5,
    reviews: 94,
    featured: true,
    description:
      "A clean, minimal tote with long riveted handles that sit comfortably on the shoulder. Spacious and easy to carry for work, college or weekend errands.",
    highlights: [
      "Long shoulder handles with brass rivets",
      "Open-top, spacious main compartment",
      "Hand-stitched in Udaipur",
    ],
  },
  {
    slug: "leather-sling-bag",
    name: "Leather Sling Bag",
    category: "sling-bags",
    images: ["/images/prod-sling.png"],
    price: 2499,
    mrp: 2999,
    rating: 5,
    reviews: 76,
    featured: true,
    description:
      "A compact sling bag with a vertical front zip pocket for quick access. Worn across the body, it keeps your phone, wallet and keys close at hand.",
    highlights: [
      "Vertical front zip pocket",
      "Adjustable cross-body strap",
      "Hand-stitched in Udaipur",
    ],
  },
  {
    slug: "leather-diary-a5",
    name: "Leather Diary (A5)",
    category: "leather-diaries",
    images: ["/images/prod-diary.png"],
    price: 999,
    mrp: 1299,
    rating: 5,
    reviews: 210,
    featured: true,
    description:
      "An A5 diary bound in distressed leather, closed with a strap and brass ring. A lovely everyday journal and a thoughtful gift.",
    highlights: [
      "A5 size",
      "Strap closure with brass ring",
      "Distressed leather cover",
    ],
  },
  {
    slug: "classic-leather-handbag",
    isNew: true,
    name: "Classic Leather Handbag",
    category: "leather-bags",
    images: ["/images/cat-leather-bags.png"],
    price: 3499,
    mrp: 3999,
    description:
      "A structured handbag with two rounded top handles and a zip-top opening. Elegant enough for the office, practical enough for every day.",
    highlights: [
      "Two rounded top handles",
      "Zip-top main compartment",
      "Hand-stitched in Udaipur",
    ],
  },
  {
    slug: "everyday-leather-tote",
    isNew: true,
    name: "Everyday Leather Tote",
    category: "tote-bags",
    images: ["/images/cat-tote-bags.png"],
    price: 2799,
    mrp: 3299,
    description:
      "A tall, relaxed tote with riveted shoulder handles and a stitched centre seam. Simple, sturdy and made to soften beautifully with use.",
    highlights: [
      "Riveted shoulder handles",
      "Tall, open-top design",
      "Hand-stitched in Udaipur",
    ],
  },
  {
    slug: "leather-sling-backpack",
    isNew: true,
    name: "Leather Sling Backpack",
    category: "sling-bags",
    images: ["/images/cat-sling-bags.png"],
    price: 2699,
    mrp: 3199,
    description:
      "A single-strap sling backpack with a zip front pocket. Swing it to the front for quick access without taking it off.",
    highlights: [
      "Single diagonal strap",
      "Zip front pocket",
      "Hand-stitched in Udaipur",
    ],
  },
  {
    slug: "wrap-leather-journal",
    isNew: true,
    name: "Wrap Leather Journal",
    category: "leather-diaries",
    images: ["/images/cat-leather-diaries.png"],
    price: 899,
    mrp: 1199,
    description:
      "A rustic journal with a long wrap-around leather tie and stitched edges. Perfect for sketches, travel notes and daily writing.",
    highlights: [
      "Wrap-around leather tie",
      "Stitched cover edges",
      "Distressed leather cover",
    ],
  },
  {
    slug: "leather-travel-duffle",
    isNew: true,
    name: "Leather Travel Duffle",
    category: "duffle-bags",
    images: ["/images/cat-duffle-bags.png"],
    price: 5999,
    mrp: 6999,
    description:
      "A weekender duffle with twin top handles and a detachable shoulder strap. Plenty of room for a short trip, and it only gets better with age.",
    highlights: [
      "Twin top handles",
      "Detachable shoulder strap",
      "Hand-stitched in Udaipur",
    ],
  },
  // Prices of the last three products are placeholders: change them in the admin panel.
  {
    slug: "tan-leather-belt",
    isNew: true,
    name: "Tan Leather Belt",
    category: "leather-belts",
    images: ["/images/plain-belt.png", "/images/lifestyle-belt.png"],
    price: 899,
    mrp: 1199,
    description:
      "A wide leather belt with contrast stitching and a brushed brass buckle. It also comes in dark brown, and softens with wear.",
    highlights: [
      "Brushed brass buckle with keeper loop",
      "Contrast stitching and finished edges",
      "Available in tan and dark brown",
    ],
  },
  {
    slug: "leather-flat-cap",
    isNew: true,
    name: "Leather Flat Cap",
    category: "leather-caps",
    images: ["/images/plain-cap.png", "/images/lifestyle-cap.png"],
    price: 1299,
    mrp: 1699,
    description:
      "A flat cap in rich brown leather with a paneled crown and contrast stitching. A side snap button and a soft lining keep it comfortable all day.",
    highlights: [
      "Paneled crown with contrast stitching",
      "Side snap button",
      "Soft inner lining",
    ],
  },
  {
    slug: "cane-wood-accent-chair",
    isNew: true,
    name: "Cane and Wood Accent Chair",
    category: "home-essentials",
    images: ["/images/plain-chair.png", "/images/lifestyle-chair.png"],
    price: 8999,
    mrp: 10999,
    description:
      "A wooden accent chair with a woven cane seat and back, and wide armrests. A relaxed seat for a reading corner, bedroom or living room.",
    highlights: [
      "Solid wood frame with wide armrests",
      "Woven cane seat and backrest",
      "Cushion and throw shown for styling only",
    ],
  },
];
