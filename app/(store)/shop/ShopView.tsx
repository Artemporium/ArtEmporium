"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { stockOf } from "@/lib/cart";
import type { Product } from "@/lib/types";
import { useStore } from "@/app/components/StoreContext";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import Dropdown from "@/app/components/Dropdown";
import ProductCard from "@/app/components/ProductCard";

export type ShopFilters = { category: string; price: string; sort: string };

export const DEFAULT_FILTERS: ShopFilters = { category: "all", price: "all", sort: "featured" };

const priceRanges = [
  { value: "all", label: "All prices", test: () => true },
  { value: "under-1000", label: "Under ₹1,000", test: (p: number) => p < 1000 },
  { value: "1000-3000", label: "₹1,000 – ₹3,000", test: (p: number) => p >= 1000 && p <= 3000 },
  { value: "above-3000", label: "Above ₹3,000", test: (p: number) => p > 3000 },
];

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "discount", label: "Biggest Discount" },
];

function applyFilters(products: Product[], f: ShopFilters): Product[] {
  const range = priceRanges.find((r) => r.value === f.price) ?? priceRanges[0];
  const list = products.filter(
    (p) => (f.category === "all" || p.category === f.category) && range.test(p.price),
  );
  const off = (p: Product) => (p.mrp - p.price) / p.mrp;
  switch (f.sort) {
    case "price-asc":
      return [...list].sort((a, b) => a.price - b.price);
    case "price-desc":
      return [...list].sort((a, b) => b.price - a.price);
    case "discount":
      return [...list].sort((a, b) => off(b) - off(a));
    default:
      // Featured first, then the admin's order; sold-out pieces go to the end.
      return [...list].sort(
        (a, b) =>
          Number(stockOf(b) > 0) - Number(stockOf(a) > 0) || Number(b.featured) - Number(a.featured),
      );
  }
}

/** Reads the filters from the URL. Must be rendered inside <Suspense>. */
export function ShopFromUrl() {
  const params = useSearchParams();
  const { getCategory } = useStore();
  const category = params.get("category");
  return (
    <ShopView
      filters={{
        category: category && getCategory(category) ? category : "all",
        price: params.get("price") ?? "all",
        sort: params.get("sort") ?? "featured",
      }}
    />
  );
}

export function ShopView({ filters }: { filters: ShopFilters }) {
  const router = useRouter();
  const pathname = usePathname();
  const { products, categories, getCategory } = useStore();

  const update = (patch: Partial<ShopFilters>) => {
    const next = { ...filters, ...patch };
    const qs = new URLSearchParams();
    (Object.keys(next) as (keyof ShopFilters)[]).forEach((k) => {
      if (next[k] !== DEFAULT_FILTERS[k]) qs.set(k, next[k]);
    });
    const q = qs.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  const list = applyFilters(products, filters);
  const filtered = filters.category !== "all" || filters.price !== "all";
  const category = getCategory(filters.category);
  const title = category ? category.name : "Shop All Products";
  const countFor = (slug: string) =>
    slug === "all" ? products.length : products.filter((p) => p.category === slug).length;
  const clear = () => update({ category: "all", price: "all" });


  return (
    <>
      <div className="border-b border-line bg-sand/60">
        <div className="container-site py-6 lg:py-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: category ? "/shop" : undefined },
              ...(category ? [{ label: category.name }] : []),
            ]}
          />
          <h1 className="mt-3 font-serif text-h2 font-semibold">{title}</h1>
          <p className="mt-2 text-muted">
            Handcrafted leather bags, diaries and travel essentials from Udaipur.
          </p>
        </div>
      </div>

      <div className="container-site py-6 lg:py-10">
        {/* Filter bar: Category, Price and Sort as dropdowns */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div
            role="group"
            aria-label="Filter and sort products"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:order-2 lg:w-[min(100%,46rem)] lg:gap-4"
          >
            <Dropdown
              label="Category"
              value={filters.category}
              onChange={(v) => update({ category: v })}
              highlight={filters.category !== "all"}
              options={[{ slug: "all", name: "All Products" }, ...categories].map((c) => ({
                value: c.slug,
                label: c.name,
                hint: String(countFor(c.slug)),
              }))}
            />
            <Dropdown
              label="Price"
              value={filters.price}
              onChange={(v) => update({ price: v })}
              highlight={filters.price !== "all"}
              options={priceRanges}
            />
            <div className="col-span-2 sm:col-span-1">
              <Dropdown label="Sort by" value={filters.sort} onChange={(v) => update({ sort: v })} options={sorts} />
            </div>
          </div>

          <div className="flex min-h-11 items-center gap-4 lg:order-1">
            <p className="text-sm text-muted sm:text-base" aria-live="polite">
              {list.length} {list.length === 1 ? "product" : "products"}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={clear}
                className="min-h-11 text-sm font-semibold text-leather underline underline-offset-2 hover:text-ink"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Grid: 2 mobile, 3 tablet, 4 from laptop up */}
        {list.length > 0 ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
            {list.map((p) => (
              <li key={p.slug}>
                <ProductCard
                  product={p}
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 rounded-xl border border-dashed border-line bg-white p-10 text-center">
            <p className="mx-auto font-semibold">No products match these filters.</p>
            <button
              type="button"
              onClick={clear}
              className="mt-4 inline-flex min-h-11 items-center rounded-md bg-forest px-5 text-sm font-semibold text-white"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </>
  );
}
