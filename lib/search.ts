import type { Category, Product } from "./types";

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Light plural handling so "bags" finds "bag" and "diaries" finds "diary". */
const stem = (w: string) => w.replace(/ies$/, "y").replace(/(?<!s)s$/, "");

/**
 * Client-side product search. Every word must match somewhere (name, category,
 * description or highlights); name matches rank highest.
 */
export function searchProducts(
  query: string,
  products: Product[],
  categories: Category[],
  limit?: number,
): Product[] {
  const words = normalise(query).split(" ").filter(Boolean).map(stem);
  if (words.length === 0) return [];

  const scored = products
    .map((p) => {
      const name = normalise(p.name);
      const category = normalise(categories.find((c) => c.slug === p.category)?.name ?? "");
      const body = normalise(`${p.description} ${p.highlights.join(" ")}`);
      let score = 0;
      for (const w of words) {
        if (name.includes(w)) score += name.split(" ").some((t) => t.startsWith(w)) ? 6 : 4;
        else if (category.includes(w)) score += 3;
        else if (body.includes(w)) score += 1;
        else return null; // every word has to match
      }
      return { p, score };
    })
    .filter((r): r is { p: Product; score: number } => r !== null)
    .sort((a, b) => b.score - a.score);

  const list = scored.map((r) => r.p);
  return limit ? list.slice(0, limit) : list;
}

/** Shown when the search box is empty or nothing matches. */
export const popularSearches = ["Messenger bag", "Tote", "Sling bag", "Diary", "Duffle"];
