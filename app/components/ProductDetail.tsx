"use client";

import Link from "next/link";
import { useState } from "react";
import { defaultColor, imagesFor, stockOf } from "@/lib/cart";
import { categoryHref, discountPercent, formatINR } from "@/lib/data";
import type { Category, Product } from "@/lib/types";
import ProductActions from "@/app/(store)/shop/[slug]/ProductActions";
import ProductGallery from "@/app/(store)/shop/[slug]/ProductGallery";
import { CheckIcon, GiftIcon, HandsIcon, HideIcon } from "./Icons";

const promises = [
  { icon: HandsIcon, label: "Handcrafted in Udaipur" },
  { icon: HideIcon, label: "Genuine leather" },
  { icon: GiftIcon, label: "Perfect for gifting" },
];

/** Gallery and buying details at the top of a product page (also used by the admin preview). */
export default function ProductDetail({ product, category }: { product: Product; category?: Category }) {
  const [colorId, setColorId] = useState(defaultColor(product)?.id ?? null);
  const color = product.colors.find((c) => c.id === colorId) ?? null;
  const images = imagesFor(product, colorId);
  const off = discountPercent(product.price, product.mrp);
  const stock = stockOf(product, colorId);

  return (
    <div className="mt-5 grid items-start gap-8 lg:mt-8 lg:grid-cols-2 lg:gap-[clamp(2rem,4vw,5rem)]">
      {/* key: a new colour starts the gallery from its first photo */}
      <ProductGallery key={colorId ?? "main"} slug={product.slug} images={images} name={product.name} />

      <div className="lg:sticky lg:top-32">
        {category && (
          <Link
            href={categoryHref(category.slug)}
            className="text-xs font-semibold tracking-[0.2em] text-gold-dark uppercase hover:underline sm:text-sm"
          >
            {category.name}
          </Link>
        )}
        <h1 className="mt-2 font-serif text-h2 font-semibold">{product.name}</h1>

        {product.isNew && (
          <span className="mt-3 inline-block rounded bg-sand px-2 py-0.5 text-xs font-semibold text-leather">
            New arrival
          </span>
        )}

        <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[clamp(1.75rem,1.5rem+1vw,2.5rem)] font-bold tabular-nums">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <>
              <span className="text-lg text-muted line-through tabular-nums">{formatINR(product.mrp)}</span>
              <span className="rounded bg-[#dcebd9] px-2 py-0.5 text-sm font-semibold text-forest">{off}% OFF</span>
            </>
          )}
        </div>

        {product.colors.length > 0 && (
          <fieldset className="mt-6">
            <legend className="text-sm font-semibold">
              Colour: <span className="font-normal text-muted">{color?.name}</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colors.map((c) => {
                const selected = c.id === colorId;
                const out = c.stock <= 0;
                return (
                  <label
                    key={c.id}
                    className={`relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 bg-white py-1 pl-1 pr-3.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-forest ${
                      selected ? "border-forest" : "border-line hover:border-ink/40"
                    } ${out ? "text-muted" : ""}`}
                  >
                    <input
                      type="radio"
                      name="color"
                      value={c.id}
                      checked={selected}
                      onChange={() => setColorId(c.id)}
                      className="sr-only"
                    />
                    <span className="size-8 rounded-full border border-ink/15" style={{ backgroundColor: c.hex }} />
                    <span className={out ? "line-through" : ""}>{c.name}</span>
                    {out && <span className="sr-only">(out of stock)</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-7 border-t border-line pt-6">
          {stock > 0 && stock <= product.lowStockAt && (
            <p className="mb-4 text-sm font-semibold text-leather">Only {stock} left in stock</p>
          )}
          <ProductActions key={colorId ?? "main"} product={product} color={color} />
        </div>

        {/* Description and highlights below the buttons, so the buttons show without scrolling */}
        <div className="mt-7 border-t border-line pt-6">
          <p className="whitespace-pre-line text-ink">{product.description}</p>

          {product.highlights.length > 0 && (
            <ul className="mt-5 space-y-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <CheckIcon className="mt-1 size-5 shrink-0 text-forest" strokeWidth={2} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ul className="mt-7 grid grid-cols-3 gap-3 rounded-xl border border-line bg-white p-4">
          {promises.map(({ icon: Icon, label }) => (
            <li key={label} className="flex flex-col items-center gap-2 text-center text-xs font-medium sm:text-sm">
              <Icon className="size-8 text-leather" strokeWidth={1.3} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
