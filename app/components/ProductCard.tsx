"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { discountPercent, formatINR, type Product } from "@/lib/data";
import { useCart } from "./CartContext";
import WishlistHeart from "./WishlistHeart";
import { CheckIcon } from "./Icons";

type Props = {
  product: Product;
  /** `sizes` for the image; defaults to the 2 → 4 column product grid. */
  sizes?: string;
};

export default function ProductCard({
  product,
  sizes = "(max-width: 1023px) 50vw, 25vw",
}: Props) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const off = discountPercent(product.price, product.mrp);
  const href = `/shop/${product.slug}`;

  const handleAdd = () => {
    add(product.slug);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="@container group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-square w-full overflow-hidden bg-[#f3eee6]">
        <Image
          src={product.images[0]}
          alt=""
          fill
          sizes={sizes}
          className="object-contain transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105"
        />
        {/* Badges: discount and "New". Hidden on phones, where the small card gets crowded;
            the struck-through MRP still shows the discount there. */}
        <div className="pointer-events-none absolute left-2 top-2 hidden flex-col items-start gap-1 sm:flex">
          {off > 0 && (
            <span className="rounded bg-[#dcebd9] px-1.5 py-0.5 text-xs font-semibold text-forest">
              {off}% OFF
            </span>
          )}
          {product.isNew && (
            <span className="rounded bg-sand px-1.5 py-0.5 text-xs font-semibold text-leather">New</span>
          )}
        </div>
      </div>

      <WishlistHeart slug={product.slug} name={product.name} />

      <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:p-3 lg:px-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
          {/* Stretched link: the whole card opens the product page */}
          <Link href={href} className="after:absolute after:inset-0 group-hover:text-leather">
            {product.name}
          </Link>
        </h3>

        {/* Wide card: price and button side by side. Narrow card: button below, full width. */}
        <div className="mt-auto flex flex-col gap-2 @[16.5rem]:flex-row @[16.5rem]:items-center @[16.5rem]:justify-between">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 leading-tight">
            <span className="whitespace-nowrap text-base font-bold tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="whitespace-nowrap text-xs text-muted line-through tabular-nums">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className={`relative z-10 inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border-2 border-forest px-4 text-sm font-semibold transition-colors @[16.5rem]:w-auto ${
              added ? "bg-forest text-white" : "bg-white text-forest hover:bg-forest hover:text-white"
            }`}
          >
            {added ? (
              <>
                <CheckIcon className="size-4" strokeWidth={2.4} />
                Added
              </>
            ) : (
              "Add to Cart"
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {added ? `${product.name} added to cart` : ""}
          </span>
        </div>
      </div>
    </article>
  );
}
