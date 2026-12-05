"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { stockOf } from "@/lib/cart";
import { formatINR } from "@/lib/data";
import type { Category, Product } from "@/lib/types";
import { deleteProduct, setProductFlag, setProductStock } from "../../_actions/catalog";
import { useRunAction } from "../../_ui/Toast";
import { Badge, btn, EmptyState, inputCls, selectCls, Toggle } from "../../_ui/ui";

export default function ProductsList({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [show, setShow] = useState<"all" | "live" | "hidden" | "low">("all");

  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "No category";
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = products.filter((p) => {
    if (cat !== "all" && (cat === "none" ? p.categoryId : p.categoryId !== cat)) return false;
    if (show === "live" && !p.isActive) return false;
    if (show === "hidden" && p.isActive) return false;
    if (show === "low" && stockOf(p) > p.lowStockAt) return false;
    const hay = `${p.name} ${p.slug} ${catName(p.categoryId)}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });

  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] lg:max-w-4xl">
        <div>
          <label htmlFor="p-search" className="sr-only">
            Search products
          </label>
          <input
            id="p-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="p-cat" className="sr-only">
            Category
          </label>
          <select id="p-cat" value={cat} onChange={(e) => setCat(e.target.value)} className={selectCls}>
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="none">No category</option>
          </select>
        </div>
        <div>
          <label htmlFor="p-show" className="sr-only">
            Show
          </label>
          <select id="p-show" value={show} onChange={(e) => setShow(e.target.value as typeof show)} className={selectCls}>
            <option value="all">All products</option>
            <option value="live">Shown on the shop</option>
            <option value="hidden">Hidden</option>
            <option value="low">Low stock</option>
          </select>
        </div>
      </div>

      <p className="mb-3 text-sm text-muted" aria-live="polite">
        {list.length} of {products.length} products
      </p>

      {list.length === 0 ? (
        <EmptyState title={products.length ? "No products match." : "No products yet."}>
          {!products.length && (
            <Link href="/admin/products/new" className="font-semibold text-forest underline">
              Add your first product
            </Link>
          )}
        </EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((p) => (
            <ProductRow key={p.id} product={p} categoryName={catName(p.categoryId)} />
          ))}
        </ul>
      )}
    </>
  );
}

function ProductRow({ product: p, categoryName }: { product: Product; categoryName: string }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [stock, setStock] = useState(String(p.stock));
  const total = stockOf(p);
  const image = p.images[0] ?? p.colors.find((c) => c.images[0])?.images[0];

  const flag = (f: "is_active" | "is_featured", v: boolean, msg: string) =>
    start(async () => void (await run(() => setProductFlag(p.id, f, v), msg)));

  return (
    <li className={`flex flex-col rounded-xl border bg-white ${p.isActive ? "border-line" : "border-dashed border-line opacity-80"}`}>
      <div className="flex gap-3 p-3">
        <Link href={`/admin/products/${p.id}`} className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6]">
          {image && <Image src={image} alt="" fill sizes="80px" className="object-contain" />}
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/admin/products/${p.id}`} className="line-clamp-2 font-semibold hover:text-leather">
            {p.name}
          </Link>
          <p className="truncate text-sm text-muted">{categoryName}</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-bold tabular-nums">{formatINR(p.price)}</span>
            {p.mrp > p.price && <span className="text-xs text-muted line-through tabular-nums">{formatINR(p.mrp)}</span>}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {!p.isActive && <Badge tone="grey">Hidden</Badge>}
            {p.featured && <Badge tone="brown">Featured</Badge>}
            {p.isNew && <Badge tone="blue">New</Badge>}
            {total === 0 ? (
              <Badge tone="red">Sold out</Badge>
            ) : (
              total <= p.lowStockAt && <Badge tone="amber">{total} left</Badge>
            )}
            {p.colors.length > 0 && <Badge tone="grey">{p.colors.length} colours</Badge>}
          </div>
        </div>
      </div>

      <div className="mt-auto grid grid-cols-2 items-center gap-x-3 border-t border-line px-3 py-1">
        <Toggle checked={p.isActive} disabled={pending} onChange={(v) => flag("is_active", v, v ? "Now on the shop" : "Hidden from the shop")} label="On shop" />
        <Toggle checked={p.featured} disabled={pending} onChange={(v) => flag("is_featured", v, v ? "Added to Featured" : "Removed from Featured")} label="Featured" />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line p-3">
        {p.colors.length === 0 ? (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              start(async () => void (await run(() => setProductStock(p.id, Number(stock)), "Stock updated")));
            }}
          >
            <label htmlFor={`stock-${p.id}`} className="text-sm font-semibold">
              Stock
            </label>
            <input
              id={`stock-${p.id}`}
              type="number"
              min={0}
              inputMode="numeric"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={`${inputCls} w-20 tabular-nums`}
            />
            {stock !== String(p.stock) && (
              <button type="submit" disabled={pending} className={btn.secondary}>
                Save
              </button>
            )}
          </form>
        ) : (
          <p className="text-sm text-muted">
            Stock <strong className="text-ink tabular-nums">{total}</strong> across colours
          </p>
        )}
        <div className="ml-auto flex gap-2">
          <Link href={`/admin/products/${p.id}`} className={btn.secondary}>
            Edit
          </Link>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!confirm(`Delete “${p.name}”? This can't be undone. Past orders keep their copy.`)) return;
              start(async () => void (await run(() => deleteProduct(p.id), "Product deleted")));
            }}
            className={btn.danger}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}
