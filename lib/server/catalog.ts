import "server-only";
import { cleanAbout, cleanContact, cleanHome, type PageContent } from "@/lib/content";
import { cacheLife, cacheTag } from "next/cache";
import { sampleTestimonials } from "../data";
import type { Category, HeroSlide, Product, PublicReview, StoreData, Testimonial } from "../types";
import { PRODUCT_COLUMNS, toCategory, toDelivery, toHeroSlide, toProduct, toStore } from "./mappers";
import { db, must } from "./supabase";

// Cached reads for the storefront. Each is tagged; admin changes call
// updateTag(TAG) so the site shows them on the next request.
export const TAGS = {
  catalog: "catalog",
  settings: "settings",
  hero: "hero",
  reviews: "reviews",
} as const;

/** Active categories and products, with review averages. */
export async function getCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
  "use cache";
  cacheTag(TAGS.catalog, TAGS.reviews);
  cacheLife("hours");

  const [cats, prods, reviews] = await Promise.all([
    db().from("categories").select("*").eq("is_active", true).order("sort_order").order("name"),
    db()
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("is_active", true)
      .order("sort_order")
      .order("created_at", { ascending: false }),
    db().from("reviews").select("product_id, rating").eq("status", "approved"),
  ]);

  const stats = new Map<string, { sum: number; n: number }>();
  for (const r of must(reviews) ?? []) {
    const s = stats.get(r.product_id) ?? { sum: 0, n: 0 };
    s.sum += r.rating;
    s.n += 1;
    stats.set(r.product_id, s);
  }

  const categories = (must(cats) ?? []).map(toCategory);
  const activeIds = new Set(categories.map((c) => c.id));
  const products = (must(prods) ?? [])
    // A product in a hidden category is hidden too.
    .filter((p) => !p.category_id || activeIds.has(p.category_id))
    .map((p) => {
      const s = stats.get(p.id);
      return toProduct(p, s ? { rating: Math.round((s.sum / s.n) * 10) / 10, reviews: s.n } : undefined);
    });

  return { categories, products };
}

export async function getSettings() {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("hours");
  const rows = must(await db().from("settings").select("key, value")) ?? [];
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  return { store: toStore(get("store")), delivery: toDelivery(get("delivery")) };
}

/** Editable text and photos for the home, about and contact pages. */
export async function getPageContent(): Promise<PageContent> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("hours");
  const rows = must(await db().from("settings").select("key, value").in("key", ["home", "about", "contact"])) ?? [];
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  return { home: cleanHome(get("home")), about: cleanAbout(get("about")), contact: cleanContact(get("contact")) };
}

export async function getStoreData(): Promise<StoreData> {
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  return { ...catalog, ...settings };
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  "use cache";
  cacheTag(TAGS.hero);
  cacheLife("hours");
  const rows = must(
    await db().from("hero_slides").select("*").eq("is_active", true).order("sort_order").order("created_at"),
  );
  return (rows ?? []).map(toHeroSlide);
}

/** Approved reviews for one product, newest first. */
export async function getProductReviews(productId: string): Promise<PublicReview[]> {
  "use cache";
  cacheTag(TAGS.reviews);
  cacheLife("hours");
  const rows = must(
    await db()
      .from("reviews")
      .select("id, name, title, body, rating, created_at")
      .eq("product_id", productId)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(50),
  );
  return (rows ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    title: r.title,
    body: r.body,
    rating: r.rating,
    createdAt: r.created_at,
  }));
}

/** Reviews marked "Show on homepage", or the sample ones until there are some. */
export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag(TAGS.reviews);
  cacheLife("hours");
  const rows = must(
    await db()
      .from("reviews")
      .select("name, rating, body")
      .eq("status", "approved")
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .limit(12),
  );
  if (!rows || rows.length === 0) return sampleTestimonials;
  return rows.map((r) => ({ name: r.name, rating: r.rating, quote: r.body }));
}
