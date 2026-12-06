import Image from "next/image";
import { formatINR } from "@/lib/data";
import { PAYMENT_METHOD_LABEL, type Order, type StoreSettings } from "@/lib/types";
import { HideIcon } from "./Icons";

const receiptDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  });

const paymentTone: Record<Order["paymentStatus"], string> = {
  Paid: "bg-[#dcebd9] text-forest",
  Pending: "bg-[#fdf0d5] text-[#8a5a00]",
  Refunded: "bg-[#dde8f5] text-[#1f4b80]",
};

/**
 * The order receipt, shared by the admin "Print receipt" and the customer's
 * receipt page. Looks the same on screen and on paper (A4).
 */
export default function OrderReceipt({ order, store }: { order: Order; store: StoreSettings }) {
  const itemCount = order.items.reduce((s, i) => s + i.qty, 0);
  const paid = order.paymentStatus === "Paid";
  const cancelled = order.status === "Cancelled";

  return (
    <article className="receipt mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-sm print:max-w-none print:rounded-none print:border-0 print:shadow-none">
      {/* Brand header */}
      <header className="flex flex-wrap items-center justify-between gap-4 bg-forest px-5 py-5 text-white sm:px-8 sm:py-6">
        <div className="flex min-w-0 items-center gap-3">
          <HideIcon className="h-12 w-auto shrink-0 text-gold sm:h-14" strokeWidth={1.3} />
          <div className="leading-none">
            <p className="font-serif text-2xl font-semibold sm:text-3xl">Art Emporium</p>
            <p className="mt-1.5 text-[0.65rem] font-medium tracking-[0.28em] text-white/80 sm:text-xs">
              PREMIUM LEATHER GOODS
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold">ORDER RECEIPT</p>
          <p className="mt-1 font-serif text-xl font-semibold">{order.orderNumber}</p>
        </div>
      </header>
      <div className="h-1 bg-gold" aria-hidden="true" />

      <div className="px-5 py-6 sm:px-8 sm:py-8">
        {cancelled && (
          <p className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
            This order was cancelled.
          </p>
        )}

        {/* Order facts */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl bg-cream p-4 sm:grid-cols-4 sm:p-5">
          <Fact label="Order date" value={receiptDate(order.createdAt, true)} />
          <Fact label="Items" value={`${itemCount} ${itemCount === 1 ? "item" : "items"}`} />
          <Fact label="Payment" value={PAYMENT_METHOD_LABEL[order.paymentMethod]} />
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Payment status</dt>
            <dd className="mt-1">
              <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-semibold ${paymentTone[order.paymentStatus]}`}>
                {order.paymentStatus}
              </span>
            </dd>
          </div>
        </dl>

        {/* Addresses */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <section>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-leather">Delivered to</h2>
            <p className="mt-2 font-semibold">{order.customerName}</p>
            <p className="text-sm leading-relaxed">
              {order.address}
              <br />
              {order.city}, {order.state} {order.pincode}
            </p>
            <p className="mt-1 text-sm">Phone: {order.phone}</p>
            {order.email && <p className="break-all text-sm">{order.email}</p>}
          </section>
          <section className="sm:text-right">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-leather">Sold by</h2>
            <p className="mt-2 font-semibold">Art Emporium</p>
            {store.address && <p className="text-sm leading-relaxed sm:ml-auto sm:max-w-[30ch]">{store.address}</p>}
            {store.phone && <p className="mt-1 text-sm">Phone: {store.phone}</p>}
            {store.email && <p className="break-all text-sm">{store.email}</p>}
          </section>
        </div>

        {/* Items */}
        <div className="mt-8">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b-2 border-ink pb-2 text-xs font-semibold uppercase tracking-wider text-muted sm:grid-cols-[minmax(0,1fr)_4rem_6.5rem_7rem]">
            <span>Item</span>
            <span className="hidden text-right sm:block">Qty</span>
            <span className="hidden text-right sm:block">Price</span>
            <span className="text-right">Amount</span>
          </div>
          <ul className="divide-y divide-line">
            {order.items.map((it, i) => (
              <li
                key={i}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 break-inside-avoid sm:grid-cols-[minmax(0,1fr)_4rem_6.5rem_7rem]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6]">
                    {it.image && <Image src={it.image} alt="" fill sizes="48px" className="object-contain" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium leading-snug">{it.name}</span>
                    <span className="block text-sm text-muted">
                      {it.colorName ? `${it.colorName}` : ""}
                      <span className="sm:hidden">
                        {it.colorName ? " · " : ""}
                        {it.qty} × {formatINR(it.price)}
                      </span>
                    </span>
                  </span>
                </span>
                <span className="hidden text-right tabular-nums sm:block">{it.qty}</span>
                <span className="hidden text-right tabular-nums sm:block">{formatINR(it.price)}</span>
                <span className="whitespace-nowrap text-right font-semibold tabular-nums">{formatINR(it.qty * it.price)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <div className="mt-2 flex justify-end border-t border-line pt-4">
          <dl className="w-full space-y-2 text-sm sm:w-80">
            <Row label="Subtotal" value={formatINR(order.subtotal)} />
            {order.discount > 0 && (
              <Row
                label={order.couponCode ? `Coupon (${order.couponCode})` : "Discount"}
                value={`− ${formatINR(order.discount)}`}
                className="text-forest"
              />
            )}
            <Row label="Delivery" value={order.deliveryFee ? formatINR(order.deliveryFee) : "Free"} />
            <div className="flex items-baseline justify-between gap-4 rounded-lg bg-forest px-4 py-3 text-white">
              <dt className="font-semibold">{paid ? "Amount paid" : cancelled ? "Order total" : "Amount to pay"}</dt>
              <dd className="whitespace-nowrap font-serif text-xl font-semibold tabular-nums">{formatINR(order.total)}</dd>
            </div>
            {!paid && !cancelled && order.paymentMethod === "COD" && (
              <p className="text-right text-xs text-muted">Please pay in cash on delivery.</p>
            )}
            {order.razorpayPaymentId && (
              <p className="break-all text-right text-xs text-muted">Payment ID: {order.razorpayPaymentId}</p>
            )}
          </dl>
        </div>

        {/* Footer */}
        <footer className="mt-10 border-t border-dashed border-line pt-6 text-center">
          <p className="font-serif text-lg font-semibold text-forest">Thank you for shopping with us</p>
          <p className="mx-auto mt-1 max-w-[55ch] text-sm text-muted">
            Handcrafted with care in Udaipur. For any help with this order, reach us
            {store.phone ? ` on ${store.phone}` : ""}
            {store.phone && store.email ? " or" : ""}
            {store.email ? ` at ${store.email}` : ""} and mention order {order.orderNumber}.
          </p>
          <p className="mt-4 text-xs text-muted">This is a computer generated receipt and needs no signature.</p>
        </footer>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
    </div>
  );
}

function Row({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div className={`flex justify-between gap-4 ${className}`}>
      <dt className={className ? "" : "text-muted"}>{label}</dt>
      <dd className="whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  );
}
