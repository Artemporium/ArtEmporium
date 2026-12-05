// Fills an empty database with the starting catalogue, uploading its photos
// from public/images to ImageKit. Run once: npm run db:seed
// It refuses to run if there are already categories (pass --force to add
// whatever is missing; existing rows are left alone).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { categories, products } from "./seed-data.mjs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_Secret_key;
const ikKey = process.env.IMAGEKIT_PRIVATE_KEY;
if (!url || !secret || !ikKey) throw new Error("Supabase and ImageKit keys must be set in .env");

const sb = createClient(url, secret, { auth: { persistSession: false } });
const force = process.argv.includes("--force");
const DEFAULT_STOCK = 10;

const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

// ---------- ImageKit ----------
const uploaded = new Map();
async function upload(localPath, folder) {
  if (uploaded.has(localPath)) return uploaded.get(localPath);
  const file = await readFile(path.join(process.cwd(), "public", localPath));
  const form = new FormData();
  form.append("file", new Blob([file]), path.basename(localPath));
  form.append("fileName", path.basename(localPath));
  form.append("folder", `/art-emporium/${folder}`);
  form.append("useUniqueFileName", "false");
  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${ikKey}:`).toString("base64")}` },
    body: form,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`ImageKit upload failed for ${localPath}: ${json.message ?? res.status}`);
  console.log("  uploaded", localPath);
  uploaded.set(localPath, json.url);
  return json.url;
}

// ---------- page photos ----------
// The home and about pages keep their text in lib/content.ts until they are
// edited in the admin (Pages). Only their photos are stored here, so they come
// from ImageKit too. Runs whenever those settings are missing.
async function seedPages() {
  const have = new Set(must(await sb.from("settings").select("key").in("key", ["home", "about"])).map((r) => r.key));
  const photo = async (src, alt) => ({ src: await upload(src, "pages"), alt });
  if (!have.has("home")) {
    console.log("Home page photos");
    const home = {
      craft: { image: await photo("/images/craft-artisan.png", "An artisan's hands stitching tan leather with waxed thread") },
      instagram: {
        photos: [
          await photo("/images/insta-1.png", "Close-up of hand stitching on brown leather"),
          await photo("/images/insta-2.png", "Leather duffle bag on a wooden bench by a sunny window"),
          await photo("/images/insta-3.png", "Open leather diary with a pen and coffee on a desk"),
          await photo("/images/insta-4.png", "Leather tote bag in a green courtyard"),
          await photo("/images/insta-5.png", "Leather sling bag hanging on a Rajasthani wall"),
        ],
      },
    };
    must(await sb.from("settings").upsert({ key: "home", value: home }, { onConflict: "key", ignoreDuplicates: true }));
  }
  if (!have.has("about")) {
    console.log("About page photos");
    const about = {
      intro: { image: await photo("/images/craft-artisan.png", "An artisan's hands stitching tan leather with waxed thread") },
      process: {
        photos: [
          await photo("/images/insta-1.png", "Close-up of hand stitching on brown leather"),
          await photo("/images/insta-3.png", "A finished leather diary open on a desk"),
          await photo("/images/insta-5.png", "A leather sling bag hanging on a Rajasthani wall"),
        ],
      },
    };
    must(await sb.from("settings").upsert({ key: "about", value: about }, { onConflict: "key", ignoreDuplicates: true }));
  }
}

// ---------- run ----------
await seedPages();
const existing = must(await sb.from("categories").select("slug"));
if (existing.length > 0 && !force) {
  console.log(`The database already has ${existing.length} categories. Nothing done (use --force to add missing rows).`);
  process.exit(0);
}
const haveCat = new Set(existing.map((c) => c.slug));

console.log("Categories");
for (const [i, c] of categories.entries()) {
  if (haveCat.has(c.slug)) continue;
  const image = await upload(c.image, "categories");
  must(await sb.from("categories").insert({ slug: c.slug, name: c.name, image, sort_order: i }));
}
const catIds = new Map(must(await sb.from("categories").select("id, slug")).map((c) => [c.slug, c.id]));

console.log("Products");
const haveProd = new Set(must(await sb.from("products").select("slug")).map((p) => p.slug));
for (const [i, p] of products.entries()) {
  if (haveProd.has(p.slug)) continue;
  const images = [];
  for (const img of p.images) images.push(await upload(img, "products"));
  must(
    await sb.from("products").insert({
      slug: p.slug,
      name: p.name,
      category_id: catIds.get(p.category) ?? null,
      images,
      price: p.price,
      mrp: p.mrp,
      stock: DEFAULT_STOCK,
      description: p.description,
      highlights: p.highlights,
      is_featured: !!p.featured,
      is_new: !!p.isNew,
      sort_order: i,
    }),
  );
}

console.log("Hero");
if (must(await sb.from("hero_slides").select("id")).length === 0) {
  must(
    await sb.from("hero_slides").insert({
      eyebrow: "HANDCRAFTED LEATHER GOODS",
      title: "Timeless Leather For Everyday Life",
      subtitle:
        "Premium leather bags, diaries and travel essentials — handcrafted with care, designed for style, and built to last.",
      button_label: "Shop Collection",
      button_href: "/shop",
      image_desktop: await upload("/images/hero-desktop.png", "hero"),
      image_mobile: await upload("/images/hero-mobile.png", "hero"),
      image_alt: "Handcrafted brown leather duffle bag, tote, sling bag and diary on a marble stand",
    }),
  );
}

console.log("Settings");
must(
  await sb.from("settings").upsert(
    [
      {
        key: "store",
        value: {
          address: "Zaria Marg, Chamanpura, Near Raza Hotel, Hathipol Market, Udaipur, Rajasthan",
          email: "hraza1111raza@gmail.com",
          phone: "8290443287",
          whatsapp: "918290443287",
          instagramHandle: "artwemporium",
          instagram: "https://www.instagram.com/artwemporium/",
          facebook: "",
          youtube: "",
          linkedin: "",
        },
      },
      { key: "delivery", value: { flatFee: 0, freeAbove: 0, estimate: "Delivered across India in 5–7 working days" } },
    ],
    { onConflict: "key", ignoreDuplicates: true },
  ),
);

console.log(`Done. Every product starts with ${DEFAULT_STOCK} in stock: update the real stock in the admin panel.`);
