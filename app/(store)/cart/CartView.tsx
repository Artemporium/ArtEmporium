"use client";

import Image from "next/image";
import Link from "next/link";
import { cartLines, cartTotals } from "@/lib/cart";
import { formatINR, getCategory } from "@/lib/data";
import Breadcrumbs from "../components/Breadcrumbs";
import { MAX_QTY, useCart } from "../components/CartContext";
import { CartIcon, CloseIcon, MinusIcon, PlusIcon } from "../components/Icons";

export default function CartView() {
  const { items, ready, setQty, remove } = useCart();
  const lines = cartLines(items);
  const totals = cartTotals(lines);

  return (
    <div className="container-site py-6 lg:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <h1 className="mt-3 font-serif text-h2 font-semibold">
        Your Cart
        {ready && totals.count > 0 && (
          <span className="ml-3 align-middle font-sans text-base font-normal text-muted">
            ({totals.count} {totals.count === 1 ? "item" : "items"})
          </span>
        )}
      </h1>

      {!ready ? (
        <div className="mt-8 h-40 animate-pulse rounded-xl bg-sand" aria-label="Loading cart" />
      ) : lines.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <CartIcon className="mx-auto size-12 text-muted" strokeWidth={1.3} />
          <p className="mx-auto mt-4 font-semibold">Your cart is empty.</p>
          <p className="mx-auto mt-1 text-sm text-muted">Browse our handcrafted leather goods.</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
          >
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10">
          <ul className="divide-y divide-line rounded-xl border border-line bg-white">
            {lines.map(({ product, qty, lineTotal, lineMrp }) => (
              <li key={product.slug} className="flex gap-3 p-3 sm:gap-5 sm:p-5">
                <Link
                  href={`/shop/${product.slug}`}
                  className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6] sm:w-32"
                >
                  <Image src={product.images[0]} alt={product.name} fill sizes="128px" className="object-contain" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-wider text-gold-dark uppercase">
                        {getCategory(product.category)?.name}
                      </p>
                      <Link
                        href={`/shop/${product.slug}`}
                        className="line-clamp-2 text-sm font-semibold hover:text-leather sm:text-base"
                      >
                        {product.name}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(product.slug)}
                      aria-label={`Remove ${product.name} from cart`}
                      className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-sand hover:text-ink"
                    >
                      <CloseIcon className="size-5" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pt-2">
                    <div className="flex items-center rounded-md border border-line">
                      <button
                        type="button"
                        onClick={() => (qty <= 1 ? remove(product.slug) : setQty(product.slug, qty - 1))}
                        aria-label={qty <= 1 ? `Remove ${product.name}` : "Decrease quantity"}
                        className="grid size-10 place-items-center"
                      >
                        <MinusIcon className="size-4" />
                      </button>
                      <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(product.slug, qty + 1)}
                        disabled={qty >= MAX_QTY}
                        aria-label="Increase quantity"
                        className="grid size-10 place-items-center disabled:opacity-40"
                      >
                        <PlusIcon className="size-4" />
                      </button>
                    </div>
                    <div className="text-right leading-tight">
                      <p className="font-bold tabular-nums">{formatINR(lineTotal)}</p>
                      {lineMrp > lineTotal && (
                        <p className="text-xs text-muted line-through tabular-nums">{formatINR(lineMrp)}</p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <OrderSummary totals={totals}>
            <Link
              href="/checkout"
              className="mt-5 flex min-h-12 w-full items-center justify-center rounded-md bg-forest font-semibold text-white hover:bg-forest-dark"
            >
              Proceed to Checkout
            </Link>
            <Link
              href="/shop"
              className="mt-3 flex min-h-11 w-full items-center justify-center text-sm font-semibold text-forest hover:underline"
            >
              Continue Shopping
            </Link>
          </OrderSummary>
        </div>
      )}
    </div>
  );
}

export function OrderSummary({
  totals,
  children,
}: {
  totals: ReturnType<typeof cartTotals>;
  children?: React.ReactNode;
}) {
  return (
    <aside aria-label="Order summary" className="rounded-xl border border-line bg-white p-5 lg:sticky lg:top-32">
      <h2 className="font-serif text-xl font-semibold">Order Summary</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Price ({totals.count} {totals.count === 1 ? "item" : "items"})</dt>
          <dd className="tabular-nums">{formatINR(totals.mrp)}</dd>
        </div>
        {totals.savings > 0 && (
          <div className="flex justify-between gap-4 text-forest">
            <dt>Discount</dt>
            <dd className="tabular-nums">− {formatINR(totals.savings)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4 border-t border-line pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatINR(totals.subtotal)}</dd>
        </div>
      </dl>
      {/* TODO: replace once delivery charges are decided. */}
      <p className="mt-3 text-xs text-muted">Delivery charges, if any, will be confirmed with your order.</p>
      {children}
    </aside>
  );
}
