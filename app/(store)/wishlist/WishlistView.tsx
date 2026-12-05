"use client";

import Link from "next/link";
import { useState } from "react";
import { cartKey, defaultColor, stockOf } from "@/lib/cart";
import type { Product } from "@/lib/types";
import { useStore } from "@/app/components/StoreContext";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import { useCart } from "@/app/components/CartContext";
import { CheckIcon, HeartIcon } from "@/app/components/Icons";
import ProductCard from "@/app/components/ProductCard";
import { useWishlist } from "@/app/components/WishlistContext";

export default function WishlistView() {
  const { slugs, ready, clear } = useWishlist();
  const { add } = useCart();
  const [movedAll, setMovedAll] = useState(false);
  const { getProduct } = useStore();
  const items = slugs.map(getProduct).filter((p): p is Product => !!p);

  const addAll = () => {
    items
      .filter((p) => stockOf(p) > 0)
      .forEach((p) => add(cartKey(p.slug, defaultColor(p)?.id)));
    setMovedAll(true);
    setTimeout(() => setMovedAll(false), 1800);
  };

  return (
    <div className="container-site py-6 lg:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]} />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-h2 font-semibold">
          My Wishlist
          {ready && items.length > 0 && (
            <span className="ml-3 align-middle font-sans text-base font-normal text-muted">
              ({items.length} {items.length === 1 ? "item" : "items"})
            </span>
          )}
        </h1>
        {ready && items.length > 0 && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={clear}
              className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-leather underline underline-offset-2 hover:text-ink"
            >
              Clear wishlist
            </button>
            <button
              type="button"
              onClick={addAll}
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-forest px-5 text-sm font-semibold text-white hover:bg-forest-dark"
            >
              {movedAll ? (
                <>
                  <CheckIcon className="size-4" strokeWidth={2.4} />
                  Added to Cart
                </>
              ) : (
                "Add All to Cart"
              )}
            </button>
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {movedAll ? "All wishlist items added to cart" : ""}
      </p>

      {!ready ? (
        <div className="mt-8 h-40 animate-pulse rounded-xl bg-sand" aria-label="Loading wishlist" />
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <HeartIcon className="mx-auto size-12 text-leather" strokeWidth={1.3} />
          <p className="mx-auto mt-4 font-semibold">Your wishlist is empty.</p>
          <p className="mx-auto mt-1 text-sm text-muted">
            Tap the heart on any product to save it here for later.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
          {items.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
