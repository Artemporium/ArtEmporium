"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { categoryHref } from "@/lib/data";
import { useStore } from "@/app/components/StoreContext";
import { popularSearches, searchProducts } from "@/lib/search";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import { SearchIcon } from "@/app/components/Icons";
import ProductCard from "@/app/components/ProductCard";

/** Reads ?q= from the URL. Must be rendered inside <Suspense>. */
export function SearchFromUrl() {
  const q = useSearchParams().get("q") ?? "";
  // key: a new query (incl. back / forward) resets the search box to match the URL.
  return <SearchView key={q} query={q} />;
}

export function SearchView({ query }: { query: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [text, setText] = useState(query);
  const { products, categories } = useStore();
  const q = query.trim();
  const results = q ? searchProducts(q, products, categories) : [];

  const go = (value: string) => {
    const v = value.trim();
    router.replace(v ? `${pathname}?q=${encodeURIComponent(v)}` : pathname, { scroll: false });
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    go(text);
  };

  const chip =
    "inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-medium transition-colors hover:border-forest hover:text-forest";

  return (
    <>
      <div className="border-b border-line bg-sand/60">
        <div className="container-site py-6 lg:py-10">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
          <h1 className="mt-3 font-serif text-h2 font-semibold">
            {q ? <>Results for “{q}”</> : "Search Products"}
          </h1>
          <form role="search" onSubmit={onSubmit} className="mt-5 flex max-w-2xl gap-2">
            <label htmlFor="search-page-q" className="sr-only">
              Search products
            </label>
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
              <input
                id="search-page-q"
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Search bags, totes, diaries…"
                autoComplete="off"
                enterKeyHint="search"
                className="block min-h-12 w-full rounded-md border [&::-webkit-search-cancel-button]:appearance-none border-line bg-white pl-12 pr-4 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/20"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-12 shrink-0 items-center rounded-md bg-forest px-5 font-semibold text-white hover:bg-forest-dark"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="container-site py-6 lg:py-10">
        {q && (
          <p className="text-sm text-muted sm:text-base" aria-live="polite">
            {results.length} {results.length === 1 ? "product" : "products"} found
          </p>
        )}

        {results.length > 0 ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
            {results.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw" />
              </li>
            ))}
          </ul>
        ) : (
          <div className={`${q ? "mt-6 rounded-xl border border-dashed border-line bg-white p-6 sm:p-10" : ""}`}>
            {q && (
              <>
                <p className="font-semibold">No products match “{q}”.</p>
                <p className="mt-1 text-sm text-muted">Check the spelling, try a shorter word, or start from below.</p>
              </>
            )}
            <div className={`grid gap-6 sm:grid-cols-2 ${q ? "mt-6" : ""}`}>
              <div>
                <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">Popular searches</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {popularSearches.map((s) => (
                    <li key={s}>
                      <button type="button" onClick={() => go(s)} className={chip}>
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">Shop by category</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={categoryHref(c.slug)} className={chip}>
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
