"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { categoryHref, formatINR } from "@/lib/data";
import { popularSearches, searchProducts } from "@/lib/search";
import { CloseIcon, SearchIcon } from "./Icons";
import { useStore } from "./StoreContext";

const LIVE_LIMIT = 6;

/** Search overlay opened from the navbar. Uses <dialog> for focus trapping and Esc. */
export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const { products, categories, getCategory } = useStore();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      inputRef.current?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const all = query.trim() ? searchProducts(query, products, categories) : [];
  const results = all.slice(0, LIVE_LIMIT);

  const done = () => {
    setQuery("");
    onClose();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    done();
  };

  const chip =
    "inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-medium transition-colors hover:border-forest hover:text-forest";

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search products"
      onClose={done}
      // A search input clears itself on the first Esc; close the dialog straight away instead.
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          done();
        }
      }}
      onClick={(e) => e.target === e.currentTarget && done()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-black/45"
    >
      <div className="bg-cream shadow-xl">
        <div className="container-site py-4 lg:py-6">
          <form role="search" onSubmit={onSubmit} className="flex items-center gap-2">
            <label htmlFor={`${id}-q`} className="sr-only">
              Search products
            </label>
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted lg:size-6" />
              <input
                ref={inputRef}
                id={`${id}-q`}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bags, totes, diaries…"
                autoComplete="off"
                enterKeyHint="search"
                aria-controls={`${id}-results`}
                className="block min-h-13 w-full rounded-lg [&::-webkit-search-cancel-button]:appearance-none border border-line bg-white pl-12 pr-4 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 lg:min-h-14 lg:pl-14 lg:text-lg"
              />
            </div>
            <button
              type="button"
              onClick={done}
              aria-label="Close search"
              className="grid size-12 shrink-0 place-items-center rounded-full hover:bg-sand"
            >
              <CloseIcon className="size-6" />
            </button>
          </form>

          <div id={`${id}-results`} className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain pb-2">
            <p className="sr-only" aria-live="polite">
              {query.trim() ? `${all.length} ${all.length === 1 ? "result" : "results"}` : ""}
            </p>

            {!query.trim() ? (
              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                <div>
                  <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">Popular searches</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {popularSearches.map((s) => (
                      <li key={s}>
                        <button type="button" onClick={() => setQuery(s)} className={chip}>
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
                        <Link href={categoryHref(c.slug)} onClick={done} className={chip}>
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : results.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-line bg-white p-6 text-center">
                <p className="mx-auto font-semibold">No products found for “{query.trim()}”.</p>
                <p className="mx-auto mt-1 text-sm text-muted">Try a different word, or browse a category:</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-2">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={categoryHref(c.slug)} onClick={done} className={chip}>
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <>
                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {results.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/shop/${p.slug}`}
                        onClick={done}
                        className="flex items-center gap-3 rounded-lg border border-line bg-white p-2 transition-colors hover:border-forest/40 hover:bg-sand/40"
                      >
                        <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-[#f3eee6]">
                          <Image src={p.images[0]} alt="" fill sizes="64px" className="object-contain" />
                        </span>
                        <span className="flex min-w-0 flex-col leading-tight">
                          <span className="text-xs font-semibold tracking-wider text-gold-dark uppercase">
                            {getCategory(p.category)?.name}
                          </span>
                          <span className="mt-0.5 truncate font-semibold">{p.name}</span>
                          <span className="mt-1 text-sm font-bold tabular-nums">{formatINR(p.price)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/search?q=${encodeURIComponent(query.trim())}`}
                  onClick={done}
                  className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-forest underline underline-offset-2 hover:text-leather"
                >
                  View all {all.length} {all.length === 1 ? "result" : "results"}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
