"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cartKey, defaultColor, imagesFor, stockOf } from "@/lib/cart";
import { discountPercent, formatINR } from "@/lib/data";
import type { Product } from "@/lib/types";
import { useCart } from "./CartContext";
import WishlistHeart from "./WishlistHeart";
import { CartIcon, CheckIcon } from "./Icons";

type Props = {
  product: Product;
  /** `sizes` for the image; defaults to the 2 → 4 column product grid. */
  sizes?: string;
};

export default function ProductCard({
  product,
  sizes = "(max-width: 1023px) 50vw, 25vw",
}: Props) {
  const { add, items } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const off = discountPercent(product.price, product.mrp);
  const href = `/shop/${product.slug}`;
  const color = defaultColor(product);
  const key = cartKey(product.slug, color?.id);
  const image = product.images[0] ?? imagesFor(product, color?.id)[0];
  const soldOut = stockOf(product) <= 0;
  // With more than one colour the customer picks it on the product page.
  const pickColour = product.colors.length > 1;

  const handleAdd = () => {
    add(key);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  // Buy Now: make sure it's in the cart (without adding a second one), then go to checkout.
  const handleBuy = () => {
    if (!items[key]) add(key);
    router.push("/checkout");
  };

  const btn =
    "relative z-10 inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border-2 border-forest px-2 text-sm font-semibold transition-colors";

  return (
    <article className="@container group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-square w-full overflow-hidden bg-[#f3eee6]">
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes={sizes}
            className={`object-contain transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105 ${
              soldOut ? "opacity-60" : ""
            }`}
          />
        )}
        {soldOut && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-semibold text-white">
            Out of stock
          </span>
        )}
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

        {product.colors.length > 1 && (
          <p className="flex items-center gap-1.5" aria-label={`${product.colors.length} colours`}>
            {product.colors.slice(0, 5).map((c) => (
              <span
                key={c.id}
                title={c.name}
                className="size-3.5 rounded-full border border-ink/20"
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <span className="text-xs text-muted">{product.colors.length} colours</span>
          </p>
        )}

        {/* Price on its own line, then the two buttons in one row. On a narrow (mobile) card
            Add to Cart shrinks to a cart icon so Buy Now has room for its text. */}
        <div className="mt-auto flex flex-col gap-2">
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

          {soldOut ? (
            <span className={`${btn} cursor-not-allowed border-line bg-sand text-muted`}>Out of Stock</span>
          ) : pickColour ? (
            <Link href={href} className={`${btn} bg-forest text-white hover:border-forest-dark hover:bg-forest-dark`}>
              Choose Colour
            </Link>
          ) : (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-1.5 @[15rem]:grid-cols-2 @[15rem]:gap-2">
              <button
                type="button"
                onClick={handleAdd}
                aria-label={`Add ${product.name} to cart`}
                className={`${btn} w-11 @[15rem]:w-auto ${
                  added ? "bg-forest text-white" : "bg-white text-forest hover:bg-forest hover:text-white"
                }`}
              >
                {added ? (
                  <>
                    <CheckIcon className="size-5 @[15rem]:size-4" strokeWidth={2.4} />
                    <span className="hidden @[15rem]:inline">Added</span>
                  </>
                ) : (
                  <>
                    <CartIcon className="size-5 @[15rem]:hidden" />
                    <span className="hidden @[15rem]:inline">Add to Cart</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleBuy}
                aria-label={`Buy ${product.name} now`}
                className={`${btn} bg-forest text-white hover:border-forest-dark hover:bg-forest-dark`}
              >
                Buy Now
              </button>
            </div>
          )}
          <span className="sr-only" aria-live="polite">
            {added ? `${product.name} added to cart` : ""}
          </span>
        </div>
      </div>
    </article>
  );
}
