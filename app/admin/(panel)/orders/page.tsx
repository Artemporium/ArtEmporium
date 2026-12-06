import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { formatINR } from "@/lib/data";
import { adminOrderCounts, adminOrders, ORDERS_PER_PAGE } from "@/lib/server/admin";
import { ORDER_STATUSES } from "@/lib/types";
import { Badge, btn, EmptyState, FilterTabs, formatDate, inputCls, orderStatusTone, PageHeader, Skeleton } from "../../_ui/ui";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageHeader title="Orders" description="Cash on Delivery and online (Razorpay) orders. Open one to update its status." />
      <Suspense fallback={<Skeleton rows={8} />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const sp = await searchParams;
  const status = one(sp.status) || "all";
  const q = one(sp.q);
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const [{ orders, total }, counts] = await Promise.all([adminOrders({ status, q, page }), adminOrderCounts()]);
  const pages = Math.max(1, Math.ceil(total / ORDERS_PER_PAGE));

  const href = (patch: Record<string, string | number>) => {
    const p = new URLSearchParams();
    const next = { status, q, page: 1, ...patch };
    if (next.status !== "all") p.set("status", String(next.status));
    if (next.q) p.set("q", String(next.q));
    if (Number(next.page) > 1) p.set("page", String(next.page));
    const s = p.toString();
    return `/admin/orders${s ? `?${s}` : ""}`;
  };

  const tabs = [
    { key: "all", label: "All" },
    { key: "open", label: "To pack" },
    ...ORDER_STATUSES.map((s) => ({ key: s, label: s })),
  ].map((t) => ({
    href: href({ status: t.key }),
    label: t.label,
    count: counts[t.key as keyof typeof counts],
    active: status === t.key,
  }));

  return (
    <>
      <FilterTabs label="Order status" items={tabs} />

      <Form action="/admin/orders" className="mb-4 flex max-w-xl gap-2">
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <label htmlFor="order-search" className="sr-only">
          Search orders
        </label>
        <input
          id="order-search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Order no., name, phone, email or city"
          className={inputCls}
        />
        <button type="submit" className={btn.secondary}>
          Search
        </button>
      </Form>

      {orders.length === 0 ? (
        <EmptyState title={q ? `No orders match “${q}”.` : "No orders here yet."}>
          {q && (
            <Link href={href({ q: "" })} className="font-semibold text-forest underline">
              Clear search
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          {/* Laptop and up: table */}
          <div className="hidden overflow-x-auto rounded-xl border border-line bg-white lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-sand/50 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} className="relative hover:bg-cream">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-semibold after:absolute after:inset-0">
                        {o.orderNumber}
                      </Link>
                      <span className="block text-xs text-muted">{formatDate(o.createdAt, true)}</span>
                    </td>
                    <td className="px-4 py-3">
                      {o.customerName}
                      <span className="block text-xs text-muted">
                        {o.phone} · {o.city}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={orderStatusTone[o.status]}>{o.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={o.paymentStatus === "Paid" ? "green" : o.paymentStatus === "Refunded" ? "grey" : "amber"}>
                        {o.paymentMethod === "Online" ? "Online" : "COD"} · {o.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatINR(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phones and tablets: cards */}
          <ul className="space-y-3 lg:hidden">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="block rounded-xl border border-line bg-white p-4 hover:border-forest">
                  <div className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block font-semibold">{o.orderNumber}</span>
                      <span className="block truncate text-sm text-muted">
                        {o.customerName} · {o.city}
                      </span>
                    </span>
                    <span className="shrink-0 font-bold tabular-nums">{formatINR(o.total)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <Badge tone={orderStatusTone[o.status]}>{o.status}</Badge>
                    <span>{formatDate(o.createdAt, true)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-3">
              <p className="text-sm text-muted">
                Page {page} of {pages} · {total} orders
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={href({ page: page - 1 })} className={btn.secondary}>
                    Previous
                  </Link>
                )}
                {page < pages && (
                  <Link href={href({ page: page + 1 })} className={btn.secondary}>
                    Next
                  </Link>
                )}
              </div>
            </nav>
          )}
        </>
      )}
    </>
  );
}
