"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatINR, telHref, whatsappLink } from "@/lib/data";
import { ORDER_STATUSES, PAYMENT_METHOD_LABEL, type Order, type OrderStatus, type StoreSettings } from "@/lib/types";
import { deleteOrder, saveOrderNote, setOrderStatus, setPaymentStatus } from "../../../_actions/sales";
import { useRunAction } from "../../../_ui/Toast";
import { Badge, btn, Card, formatDate, inputCls, orderStatusTone, selectCls } from "../../../_ui/ui";
import ShippingPanel from "./ShippingPanel";

const FLOW: OrderStatus[] = ["Confirmed", "Processing", "Shipped", "Delivered"];
const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  Confirmed: "Mark as Processing",
  Processing: "Mark as Shipped",
  Shipped: "Mark as Delivered",
};

export default function OrderDetail({
  order,
  store,
  shippingEnabled,
}: {
  order: Order;
  store: StoreSettings;
  shippingEnabled: boolean;
}) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const router = useRouter();
  const [note, setNote] = useState(order.adminNote);
  const [deleting, setDeleting] = useState(false);
  // Items still with the shop go back into stock by default; shipped or delivered ones do not.
  const [restock, setRestock] = useState(order.status === "Confirmed" || order.status === "Processing");
  const step = FLOW.indexOf(order.status);
  const next = step >= 0 && step < FLOW.length - 1 ? FLOW[step + 1] : null;
  const itemCount = order.items.reduce((s, i) => s + i.qty, 0);

  const changeStatus = (status: OrderStatus) => {
    if (status === order.status) return;
    if (status === "Cancelled" && !confirm("Cancel this order? Its items go back into stock.")) return;
    start(async () => {
      await run(() => setOrderStatus(order.id, status), `Order marked ${status}`);
    });
  };

  const waMessage = `Hello ${order.customerName}, this is Art Emporium about your order ${order.orderNumber}. Status: ${order.status}. Total ${formatINR(order.total)} (${PAYMENT_METHOD_LABEL[order.paymentMethod]}). Thank you!`;

  return (
    <>
      <div className="print:hidden">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-h3 font-semibold">Order {order.orderNumber}</h1>
            <p className="mt-1 text-sm text-muted">
              Placed {formatDate(order.createdAt, true)} · {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone={orderStatusTone[order.status]}>{order.status}</Badge>
            <Badge tone={order.paymentStatus === "Paid" ? "green" : "amber"}>
              {order.paymentMethod === "Online" ? "Online" : "COD"} · {order.paymentStatus}
            </Badge>
          </div>
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            {/* Status */}
            <Card className="p-4 sm:p-5">
              <h2 className="font-semibold">Status</h2>
              {order.status === "Cancelled" ? (
                <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
                  This order was cancelled and its items were put back into stock.
                </p>
              ) : (
                <ol className="mt-4 grid grid-cols-4 gap-1" aria-label="Order progress">
                  {FLOW.map((s, i) => (
                    <li key={s} className="text-center">
                      <span className={`block h-1.5 rounded-full ${i <= step ? "bg-forest" : "bg-sand"}`} />
                      <span className={`mt-2 block text-xs sm:text-sm ${i <= step ? "font-semibold text-ink" : "text-muted"}`}>
                        {s}
                      </span>
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-5 flex flex-wrap items-end gap-3">
                {next && (
                  <button type="button" disabled={pending} onClick={() => changeStatus(next)} className={btn.primary}>
                    {NEXT_LABEL[order.status]}
                  </button>
                )}
                {order.status === "Cancelled" && (
                  <button type="button" disabled={pending} onClick={() => changeStatus("Confirmed")} className={btn.secondary}>
                    Reopen order
                  </button>
                )}
                <div className="min-w-44">
                  <label htmlFor="status" className="mb-1 block text-xs font-semibold text-muted">
                    Or set status
                  </label>
                  <select
                    id="status"
                    value={order.status}
                    disabled={pending}
                    onChange={(e) => changeStatus(e.target.value as OrderStatus)}
                    className={selectCls}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                {order.status !== "Cancelled" && order.status !== "Delivered" && (
                  <button type="button" disabled={pending} onClick={() => changeStatus("Cancelled")} className={btn.danger}>
                    Cancel order
                  </button>
                )}
              </div>
            </Card>

            {/* Items */}
            <Card>
              <h2 className="border-b border-line px-4 py-3 font-semibold sm:px-5">Items</h2>
              <ul className="divide-y divide-line">
                {order.items.map((it, i) => (
                  <li key={i} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6]">
                      {it.image && <Image src={it.image} alt="" fill sizes="56px" className="object-contain" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <a href={`/shop/${it.slug}`} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-leather">
                        {it.name}
                      </a>
                      <span className="block text-sm text-muted">
                        {it.colorName ? `${it.colorName} · ` : ""}
                        {it.qty} × {formatINR(it.price)}
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">{formatINR(it.qty * it.price)}</span>
                  </li>
                ))}
              </ul>
              <dl className="space-y-1.5 border-t border-line px-4 py-3 text-sm sm:px-5">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="tabular-nums">{formatINR(order.subtotal)}</dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-forest">
                    <dt>Coupon {order.couponCode}</dt>
                    <dd className="tabular-nums">− {formatINR(order.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd className="tabular-nums">{order.deliveryFee ? formatINR(order.deliveryFee) : "Free"}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
                  <dt>Total ({PAYMENT_METHOD_LABEL[order.paymentMethod]})</dt>
                  <dd className="tabular-nums">{formatINR(order.total)}</dd>
                </div>
              </dl>
            </Card>
          </div>

          <div className="space-y-5">
            {/* Customer */}
            <Card className="p-4 sm:p-5">
              <h2 className="font-semibold">Customer</h2>
              <p className="mt-2 font-medium">{order.customerName}</p>
              <p className="text-sm">{order.phone}</p>
              {order.email && <p className="break-all text-sm text-muted">{order.email}</p>}
              <p className="mt-3 text-sm font-semibold">Delivery address</p>
              <p className="text-sm">
                {order.address}
                <br />
                {order.city}, {order.state} {order.pincode}
              </p>
              {order.notes && (
                <>
                  <p className="mt-3 text-sm font-semibold">Customer note</p>
                  <p className="whitespace-pre-line text-sm">{order.notes}</p>
                </>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a href={telHref(order.phone)} className={btn.secondary}>
                  Call
                </a>
                <a href={whatsappLink(`91${order.phone}`, waMessage)} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
                  WhatsApp
                </a>
              </div>
            </Card>

            <ShippingPanel order={order} enabled={shippingEnabled} />

            {/* Payment */}
            <Card className="p-4 sm:p-5">
              <h2 className="font-semibold">Payment</h2>
              <p className="mt-1 text-sm text-muted">
                {PAYMENT_METHOD_LABEL[order.paymentMethod]} · {formatINR(order.total)}
              </p>
              {order.razorpayPaymentId && (
                <p className="mt-1 break-all text-sm">
                  Razorpay ID: <span className="font-mono">{order.razorpayPaymentId}</span>
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {order.paymentMethod === "Online" ? (
                  order.paymentStatus === "Paid" && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        if (!confirm("Mark as refunded? Do the refund itself in the Razorpay dashboard.")) return;
                        start(async () => void (await run(() => setPaymentStatus(order.id, "Refunded"), "Marked as refunded")));
                      }}
                      className={btn.secondary}
                    >
                      Mark as refunded
                    </button>
                  )
                ) : order.paymentStatus !== "Paid" ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => start(async () => void (await run(() => setPaymentStatus(order.id, "Paid"), "Marked as paid")))}
                    className={btn.primary}
                  >
                    Cash received
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => start(async () => void (await run(() => setPaymentStatus(order.id, "Pending"), "Marked as not paid")))}
                    className={btn.secondary}
                  >
                    Mark as not paid
                  </button>
                )}
              </div>
            </Card>

            {/* Notes and print */}
            <Card className="p-4 sm:p-5">
              <label htmlFor="admin-note" className="font-semibold">
                Private note
              </label>
              <p className="text-xs text-muted">Only you see this, e.g. courier and tracking number.</p>
              <textarea
                id="admin-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={`${inputCls} mt-2 py-2`}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={pending || note === order.adminNote}
                  onClick={() => start(async () => void (await run(() => saveOrderNote(order.id, note), "Note saved")))}
                  className={btn.secondary}
                >
                  Save note
                </button>
                <button type="button" onClick={() => window.print()} className={btn.secondary}>
                  Print invoice
                </button>
              </div>
            </Card>

            {/* Delete */}
            <Card className="p-4 sm:p-5">
              <h2 className="font-semibold">Delete order</h2>
              <p className="text-xs text-muted">Removes the order for good, e.g. a test or duplicate order.</p>
              {!deleting ? (
                <button type="button" disabled={pending} onClick={() => setDeleting(true)} className={`${btn.danger} mt-3`}>
                  Delete order
                </button>
              ) : (
                <div className="mt-3 rounded-md border border-red-200 bg-red-50 p-3">
                  <p className="text-sm font-semibold text-red-900">Delete order {order.orderNumber}? This can&apos;t be undone.</p>
                  {order.status !== "Cancelled" && (
                    <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={restock}
                        onChange={(e) => setRestock(e.target.checked)}
                        className="size-5 accent-forest"
                      />
                      Put its items back in stock
                    </label>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() =>
                        start(async () => {
                          if (await run(() => deleteOrder(order.id, restock), "Order deleted")) router.replace("/admin/orders");
                        })
                      }
                      className={btn.danger}
                    >
                      Yes, delete
                    </button>
                    <button type="button" disabled={pending} onClick={() => setDeleting(false)} className={btn.secondary}>
                      Keep order
                    </button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      <Invoice order={order} store={store} />
    </>
  );
}

/** Only shown when printing. */
function Invoice({ order, store }: { order: Order; store: StoreSettings }) {
  return (
    <div className="hidden text-[12pt] text-black print:block">
      <div className="flex items-start justify-between border-b-2 border-black pb-3">
        <div>
          <p className="font-serif text-2xl font-semibold">Art Emporium</p>
          <p className="text-sm">{store.address}</p>
          <p className="text-sm">
            {store.phone} · {store.email}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold">INVOICE</p>
          <p className="text-sm">{order.orderNumber}</p>
          <p className="text-sm">{formatDate(order.createdAt)}</p>
        </div>
      </div>
      <div className="mt-4">
        <p className="font-semibold">Deliver to</p>
        <p>{order.customerName}</p>
        <p>{order.address}</p>
        <p>
          {order.city}, {order.state} {order.pincode}
        </p>
        <p>Phone: {order.phone}</p>
      </div>
      <table className="mt-5 w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-black">
            <th className="py-2">Item</th>
            <th className="py-2 text-right">Qty</th>
            <th className="py-2 text-right">Price</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((it, i) => (
            <tr key={i} className="border-b border-gray-300">
              <td className="py-2">
                {it.name}
                {it.colorName ? ` (${it.colorName})` : ""}
              </td>
              <td className="py-2 text-right">{it.qty}</td>
              <td className="py-2 text-right">{formatINR(it.price)}</td>
              <td className="py-2 text-right">{formatINR(it.qty * it.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ml-auto mt-4 w-64 space-y-1 text-sm">
        <p className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatINR(order.subtotal)}</span>
        </p>
        {order.discount > 0 && (
          <p className="flex justify-between">
            <span>Coupon {order.couponCode}</span>
            <span>− {formatINR(order.discount)}</span>
          </p>
        )}
        <p className="flex justify-between">
          <span>Delivery</span>
          <span>{order.deliveryFee ? formatINR(order.deliveryFee) : "Free"}</span>
        </p>
        <p className="flex justify-between border-t border-black pt-1 text-base font-bold">
          <span>Total</span>
          <span>{formatINR(order.total)}</span>
        </p>
        <p className="pt-1">
          Payment: {PAYMENT_METHOD_LABEL[order.paymentMethod]} ({order.paymentStatus})
        </p>
      </div>
      <p className="mt-10 text-center text-sm">Thank you for shopping with Art Emporium.</p>
    </div>
  );
}
