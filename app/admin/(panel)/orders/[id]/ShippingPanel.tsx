"use client";

import { useState, useTransition } from "react";
import { DEFAULT_PARCEL_CM, SHIPROCKET_NEW_ORDERS_URL, estimateParcelKg } from "@/lib/shipping";
import type { Order } from "@/lib/types";
import { refreshShiprocket, shipWithShiprocket } from "../../../_actions/shipping";
import { useRunAction } from "../../../_ui/Toast";
import { btn, Card, formatDate, inputCls } from "../../../_ui/ui";

const FIELDS = [
  { key: "length", label: "Length (cm)" },
  { key: "breadth", label: "Breadth (cm)" },
  { key: "height", label: "Height (cm)" },
  { key: "weight", label: "Weight (kg)" },
] as const;

// Send to Shiprocket, then choose the courier ("Ship Now") in Shiprocket.
// The AWB and live status come back by webhook, or with "Refresh status".
export default function ShippingPanel({ order, enabled }: { order: Order; enabled: boolean }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const units = order.items.reduce((s, i) => s + i.qty, 0);
  const [parcel, setParcel] = useState<Record<(typeof FIELDS)[number]["key"], string>>({
    length: String(DEFAULT_PARCEL_CM.length),
    breadth: String(DEFAULT_PARCEL_CM.breadth),
    height: String(DEFAULT_PARCEL_CM.height),
    weight: String(estimateParcelKg(units)),
  });
  const sh = order.shipment;

  if (!enabled) {
    return (
      <Card className="p-4 sm:p-5">
        <h2 className="font-semibold">Shipping</h2>
        <p className="mt-1 text-sm text-muted">
          Shiprocket is not set up. Add SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD and SHIPROCKET_PICKUP_LOCATION to the
          environment.
        </p>
      </Card>
    );
  }

  if (sh) {
    return (
      <Card className="p-4 sm:p-5">
        <h2 className="font-semibold">Shipping (Shiprocket)</h2>
        <dl className="mt-2 space-y-1 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Status</dt>
            <dd className="text-right font-semibold">{sh.status ?? "Sent"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Courier</dt>
            <dd className="text-right">{sh.courier ?? "Not chosen yet"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">AWB</dt>
            <dd className="break-all text-right font-mono">{sh.awb ?? "Not assigned yet"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Shiprocket order</dt>
            <dd className="text-right font-mono">{sh.shiprocketOrderId}</dd>
          </div>
          {sh.updatedAt && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Updated</dt>
              <dd className="text-right">{formatDate(sh.updatedAt, true)}</dd>
            </div>
          )}
        </dl>
        {!sh.awb && (
          <p className="mt-3 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            Next: open the order in Shiprocket and click Ship Now to choose a courier.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => start(async () => void (await run(() => refreshShiprocket(order.id), "Shipping status updated")))}
            className={btn.secondary}
          >
            {pending ? "Checking…" : "Refresh status"}
          </button>
          {sh.trackingUrl ? (
            <a href={sh.trackingUrl} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
              Track parcel
            </a>
          ) : (
            <a href={SHIPROCKET_NEW_ORDERS_URL} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
              Open Shiprocket
            </a>
          )}
        </div>
      </Card>
    );
  }

  const blocked =
    order.status === "Cancelled"
      ? "A cancelled order can't be shipped."
      : order.paymentMethod === "Online" && order.paymentStatus !== "Paid"
        ? "This online order is not paid."
        : null;

  const send = () => {
    const values = Object.fromEntries(FIELDS.map((f) => [f.key, Number(parcel[f.key])])) as Record<
      (typeof FIELDS)[number]["key"],
      number
    >;
    start(async () => void (await run(() => shipWithShiprocket(order.id, values), "Sent to Shiprocket")));
  };

  return (
    <Card className="p-4 sm:p-5">
      <h2 className="font-semibold">Shipping (Shiprocket)</h2>
      <p className="mt-1 text-xs text-muted">Packed parcel size and weight. The courier charge depends on these.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`parcel-${f.key}`} className="mb-1 block text-xs font-semibold text-muted">
              {f.label}
            </label>
            <input
              id={`parcel-${f.key}`}
              type="number"
              inputMode="decimal"
              min="0.1"
              step="0.1"
              value={parcel[f.key]}
              onChange={(e) => setParcel((p) => ({ ...p, [f.key]: e.target.value }))}
              className={inputCls}
            />
          </div>
        ))}
      </div>
      {blocked && <p className="mt-3 text-sm text-red-700">{blocked}</p>}
      <button type="button" disabled={pending || !!blocked} onClick={send} className={`${btn.primary} mt-4 w-full`}>
        {pending ? "Sending…" : "Send to Shiprocket"}
      </button>
    </Card>
  );
}
