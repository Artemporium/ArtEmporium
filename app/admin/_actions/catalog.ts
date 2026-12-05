"use server";

import { updateTag } from "next/cache";
import { TAGS } from "@/lib/server/catalog";
import { imagekitUploadAuth } from "@/lib/server/imagekit";
import { requireAdmin } from "@/lib/server/session";
import { db, must } from "@/lib/server/supabase";
import type { ProductColor } from "@/lib/types";
import { attempt, fail, imageList, int, SLUG_RE, text, type ActionResult } from "./shared";

// ---------- uploads ----------

export async function getUploadAuth() {
  await requireAdmin();
  return imagekitUploadAuth();
}

// ---------- products ----------

export type ProductInput = {
  id?: string;
  name: string;
  slug: string;
  categoryId: string | null;
  images: string[];
  price: number;
  mrp: number;
  stock: number;
  lowStockAt: number;
  colors: ProductColor[];
  description: string;
  highlights: string[];
  featured: boolean;
  isNew: boolean;
  isActive: boolean;
};

export async function saveProduct(input: ProductInput): Promise<ActionResult<{ id: string; slug: string }>> {
  return attempt<{ id: string; slug: string }>(async () => {
    await requireAdmin();
    const name = text(input.name, 150);
    const slug = text(input.slug, 80);
    const price = int(input.price);
    const mrp = int(input.mrp);
    const stock = int(input.stock, 0, 100_000);
    const lowStockAt = int(input.lowStockAt, 0, 1000);
    if (!name) return fail("Please enter the product name.");
    if (!SLUG_RE.test(slug)) return fail("The web address can only use small letters, numbers and dashes.");
    if (price === null) return fail("Please enter a valid price.");
    if (mrp === null || mrp < price) return fail("MRP must be a number and not less than the price.");
    if (stock === null) return fail("Please enter a valid stock number.");

    const colors: ProductColor[] = [];
    for (const c of Array.isArray(input.colors) ? input.colors.slice(0, 20) : []) {
      const cName = text(c.name, 40);
      const id = text(c.id, 40);
      const cStock = int(c.stock, 0, 100_000);
      if (!cName || !SLUG_RE.test(id)) return fail("Every colour needs a name.");
      if (!/^#[0-9a-f]{6}$/i.test(c.hex)) return fail(`Pick a swatch colour for ${cName}.`);
      if (cStock === null) return fail(`Enter a valid stock number for ${cName}.`);
      if (colors.some((x) => x.id === id)) return fail(`Two colours are called ${cName}.`);
      colors.push({ id, name: cName, hex: c.hex.toLowerCase(), images: imageList(c.images, 12), stock: cStock });
    }

    const images = imageList(input.images, 12);
    if (images.length === 0 && colors.every((c) => c.images.length === 0)) {
      return fail("Please add at least one photo.");
    }

    const row = {
      name,
      slug,
      category_id: input.categoryId || null,
      images,
      price,
      mrp,
      stock,
      low_stock_at: lowStockAt ?? 3,
      colors,
      description: text(input.description, 5000),
      highlights: (Array.isArray(input.highlights) ? input.highlights : [])
        .map((h) => text(h, 200))
        .filter(Boolean)
        .slice(0, 12),
      is_featured: !!input.featured,
      is_new: !!input.isNew,
      is_active: !!input.isActive,
    };

    const res = input.id
      ? await db().from("products").update(row).eq("id", input.id).select("id, slug").single()
      : await db().from("products").insert(row).select("id, slug").single();
    const saved = must(res);
    updateTag(TAGS.catalog);
    return { ok: true, data: saved };
  });
}

export async function setProductFlag(
  id: string,
  flag: "is_active" | "is_featured" | "is_new",
  value: boolean,
): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    if (!["is_active", "is_featured", "is_new"].includes(flag)) return fail("Unknown setting.");
    must(await db().from("products").update({ [flag]: !!value }).eq("id", id));
    updateTag(TAGS.catalog);
    return { ok: true };
  });
}

export async function setProductStock(id: string, stock: number): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const n = int(stock, 0, 100_000);
    if (n === null) return fail("Please enter a valid stock number.");
    must(await db().from("products").update({ stock: n }).eq("id", id));
    updateTag(TAGS.catalog);
    return { ok: true };
  });
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    // Past orders keep their own copy of the product name, price and photo.
    must(await db().from("products").delete().eq("id", id));
    updateTag(TAGS.catalog);
    return { ok: true };
  });
}

// ---------- categories ----------

export type CategoryInput = { id?: string; name: string; slug: string; image: string; isActive: boolean };

export async function saveCategory(input: CategoryInput): Promise<ActionResult<{ id: string }>> {
  return attempt<{ id: string }>(async () => {
    await requireAdmin();
    const name = text(input.name, 80);
    const slug = text(input.slug, 80);
    if (!name) return fail("Please enter the category name.");
    if (!SLUG_RE.test(slug)) return fail("The web address can only use small letters, numbers and dashes.");
    const [image] = imageList([input.image], 1);
    const row = { name, slug, image: image ?? "", is_active: !!input.isActive };

    let saved;
    if (input.id) {
      saved = must(await db().from("categories").update(row).eq("id", input.id).select("id").single());
    } else {
      const last = must(
        await db().from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1),
      );
      saved = must(
        await db()
          .from("categories")
          .insert({ ...row, sort_order: (last?.[0]?.sort_order ?? -1) + 1 })
          .select("id")
          .single(),
      );
    }
    updateTag(TAGS.catalog);
    return { ok: true, data: saved };
  });
}

export async function reorderCategories(ids: string[]): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    await Promise.all(
      ids.slice(0, 200).map((id, i) => db().from("categories").update({ sort_order: i }).eq("id", id)),
    );
    updateTag(TAGS.catalog);
    return { ok: true };
  });
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    // Its products stay, without a category (the database sets it to empty).
    must(await db().from("categories").delete().eq("id", id));
    updateTag(TAGS.catalog);
    return { ok: true };
  });
}

// ---------- hero slides ----------

export type HeroInput = {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  buttonHref: string;
  imageDesktop: string;
  imageMobile: string;
  imageAlt: string;
  isActive: boolean;
};

export async function saveHeroSlide(input: HeroInput): Promise<ActionResult<{ id: string }>> {
  return attempt<{ id: string }>(async () => {
    await requireAdmin();
    const title = text(input.title, 120);
    const [desktop] = imageList([input.imageDesktop], 1);
    const [mobile] = imageList([input.imageMobile], 1);
    const href = text(input.buttonHref, 300);
    if (!title) return fail("Please enter a heading.");
    if (!desktop) return fail("Please add the wide (desktop) photo.");
    if (href && !href.startsWith("/") && !/^https:\/\//.test(href)) {
      return fail("The button link must start with / (a page on this site) or https://");
    }
    const row = {
      eyebrow: text(input.eyebrow, 60),
      title,
      subtitle: text(input.subtitle, 300),
      button_label: text(input.buttonLabel, 40),
      button_href: href,
      image_desktop: desktop,
      image_mobile: mobile ?? "",
      image_alt: text(input.imageAlt, 200),
      is_active: !!input.isActive,
    };
    let saved;
    if (input.id) {
      saved = must(await db().from("hero_slides").update(row).eq("id", input.id).select("id").single());
    } else {
      const last = must(
        await db().from("hero_slides").select("sort_order").order("sort_order", { ascending: false }).limit(1),
      );
      saved = must(
        await db()
          .from("hero_slides")
          .insert({ ...row, sort_order: (last?.[0]?.sort_order ?? -1) + 1 })
          .select("id")
          .single(),
      );
    }
    updateTag(TAGS.hero);
    return { ok: true, data: saved };
  });
}

export async function reorderHeroSlides(ids: string[]): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    await Promise.all(ids.slice(0, 50).map((id, i) => db().from("hero_slides").update({ sort_order: i }).eq("id", id)));
    updateTag(TAGS.hero);
    return { ok: true };
  });
}

export async function deleteHeroSlide(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    must(await db().from("hero_slides").delete().eq("id", id));
    updateTag(TAGS.hero);
    return { ok: true };
  });
}
