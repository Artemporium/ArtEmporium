"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatINR, type Product } from "@/lib/data";
import { MAX_QTY, useCart } from "../../components/CartContext";
import { CartIcon, CheckIcon, HeartIcon, MinusIcon, PlusIcon } from "../../components/Icons";
import { useWishlist } from "../../components/WishlistContext";

export default function ProductActions({ product }: { product: Product }) {
  const { add } = useCart();
  const wishlist = useWishlist();
  const saved = wishlist.has(product.slug);
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const inlineRef = useRef<HTMLDivElement>(null);
  const total = product.price * qty;
  const savings = Math.max(0, product.mrp - product.price) * qty;

  const handleAdd = () => {
    add(product.slug, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  // Buy Now: put it in the cart and go straight to checkout.
  const handleBuy = () => {
    add(product.slug, qty);
    router.push("/checkout");
  };

  // Mobile: show the sticky bottom bar once the inline buttons scroll out of view,
  // and hide it again over the reviews form and the footer so it never covers them.
  useEffect(() => {
    const inline = inlineRef.current;
    if (!inline) return;
    const hiders = [document.getElementById("reviews"), document.getElementById("contact")].filter(
      (el): el is HTMLElement => !!el,
    );
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      setShowBar(!visible.get(inline) && !hiders.some((el) => visible.get(el)));
    });
    io.observe(inline);
    hiders.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const addLabel = added ? (
    <>
      <CheckIcon className="size-5" strokeWidth={2.2} />
      Added
    </>
  ) : (
    <>
      <CartIcon className="size-5" />
      Add to Cart
    </>
  );

  const addBtn =
    "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md bg-forest px-4 font-semibold text-white transition-colors hover:bg-forest-dark";
  const buyBtn =
    "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md bg-gold px-4 font-semibold text-forest transition-colors hover:bg-[#ecd197]";

  return (
    <>
      <div ref={inlineRef} className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-sm font-semibold">Quantity</span>
          <div className="flex items-center rounded-md border border-line bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="Decrease quantity"
              className="grid size-11 place-items-center disabled:opacity-40"
            >
              <MinusIcon className="size-4" />
            </button>
            <span className="w-10 text-center font-semibold tabular-nums" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
              disabled={qty >= MAX_QTY}
              aria-label="Increase quantity"
              className="grid size-11 place-items-center disabled:opacity-40"
            >
              <PlusIcon className="size-4" />
            </button>
          </div>

          {/* Unit price stays at the top; show the running total once more than one is picked */}
          {qty > 1 && (
            <p className="ml-auto text-right leading-tight" aria-live="polite">
              <span className="block text-sm text-muted">
                Total <span className="font-bold text-ink text-base tabular-nums">{formatINR(total)}</span>
              </span>
              {savings > 0 && (
                <span className="text-xs font-semibold text-forest tabular-nums">
                  You save {formatINR(savings)}
                </span>
              )}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={handleAdd} className={`${addBtn} text-base`}>
            {addLabel}
          </button>
          <button type="button" onClick={handleBuy} className={`${buyBtn} text-base`}>
            Buy Now
          </button>
        </div>
        <button
          type="button"
          onClick={() => wishlist.toggle(product.slug)}
          aria-pressed={saved}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-line bg-white px-4 text-base font-semibold text-ink transition-colors hover:border-leather hover:text-leather"
        >
          <HeartIcon className={`size-5 ${saved ? "fill-leather text-leather" : ""}`} />
          {saved ? "Saved to Wishlist" : "Add to Wishlist"}
        </button>
        <span className="sr-only" aria-live="polite">
          {added ? `${product.name} added to cart` : ""}
        </span>
      </div>

      {/* Mobile sticky buy bar */}
      <div
        aria-hidden={!showBar}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur transition-transform duration-200 lg:hidden ${
          showBar ? "translate-y-0" : "pointer-events-none translate-y-full"
        }`}
      >
        <div className="container-site py-2.5">
          <p className="mb-2 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-muted">{product.name}</span>
            <span className="shrink-0 font-bold tabular-nums">
              {qty > 1 && <span className="font-normal text-muted">Total ({qty}) </span>}
              {formatINR(qty > 1 ? total : product.price)}
            </span>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAdd}
              tabIndex={showBar ? 0 : -1}
              className={`${addBtn} text-sm`}
            >
              {addLabel}
            </button>
            <button
              type="button"
              onClick={handleBuy}
              tabIndex={showBar ? 0 : -1}
              className={`${buyBtn} text-sm`}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
