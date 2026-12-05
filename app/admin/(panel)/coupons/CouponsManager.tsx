"use client";

import { useMemo, useState, useTransition } from "react";
import { formatINR } from "@/lib/data";
import type { Coupon, StoreData } from "@/lib/types";
import { deleteCoupon, saveCoupon, setCouponActive, type CouponInput } from "../../_actions/sales";
import LivePreview from "../../_ui/LivePreview";
import { useRunAction } from "../../_ui/Toast";
import { Badge, btn, Card, EmptyState, Field, formatDate, inputCls, selectCls, Toggle } from "../../_ui/ui";

type Draft = {
  id?: string;
  code: string;
  description: string;
  kind: "percent" | "flat";
  value: string;
  minOrder: string;
  maxDiscount: string;
  startsAt: string;
  expiresAt: string;
  usageLimit: string;
  isActive: boolean;
  showAtCheckout: boolean;
};

const blank: Draft = {
  code: "",
  description: "",
  kind: "percent",
  value: "10",
  minOrder: "0",
  maxDiscount: "",
  startsAt: "",
  expiresAt: "",
  usageLimit: "",
  isActive: true,
  showAtCheckout: false,
};

/** ISO time to the value a datetime-local input wants (India time). */
const toLocal = (iso: string | null) =>
  iso ? new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 16) : "";
const fromLocal = (v: string) => (v ? new Date(`${v}:00+05:30`).toISOString() : null);

const describe = (c: { kind: string; value: number; minOrder: number; maxDiscount: number | null }) =>
  `${c.kind === "percent" ? `${c.value}% off` : `${formatINR(c.value)} off`}${
    c.maxDiscount ? ` (up to ${formatINR(c.maxDiscount)})` : ""
  }${c.minOrder ? ` on orders of ${formatINR(c.minOrder)}+` : ""}`;

function status(c: Coupon): { label: string; tone: "green" | "grey" | "amber" | "red" } {
  const now = Date.now();
  if (!c.isActive) return { label: "Off", tone: "grey" };
  if (c.expiresAt && new Date(c.expiresAt).getTime() < now) return { label: "Expired", tone: "red" };
  if (c.startsAt && new Date(c.startsAt).getTime() > now) return { label: "Scheduled", tone: "amber" };
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return { label: "Used up", tone: "red" };
  return { label: "Active", tone: "green" };
}

export default function CouponsManager({ coupons, store }: { coupons: Coupon[]; store: StoreData }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [d, setD] = useState<Draft | null>(null);

  const edit = (c: Coupon | null) =>
    setD(
      c
        ? {
            id: c.id,
            code: c.code,
            description: c.description,
            kind: c.kind,
            value: String(c.value),
            minOrder: String(c.minOrder),
            maxDiscount: c.maxDiscount ? String(c.maxDiscount) : "",
            startsAt: toLocal(c.startsAt),
            expiresAt: toLocal(c.expiresAt),
            usageLimit: c.usageLimit ? String(c.usageLimit) : "",
            isActive: c.isActive,
            showAtCheckout: c.showAtCheckout,
          }
        : blank,
    );

  // Sample cart for the preview: the first two products.
  const message = useMemo(() => {
    const subtotal = store.products.slice(0, 2).reduce((s, p) => s + p.price, 0);
    let coupon = null;
    if (d && d.code) {
      const v = Number(d.value) || 0;
      let off = d.kind === "percent" ? Math.floor((subtotal * Math.min(v, 100)) / 100) : v;
      if (d.kind === "percent" && Number(d.maxDiscount)) off = Math.min(off, Number(d.maxDiscount));
      if (subtotal >= (Number(d.minOrder) || 0)) coupon = { code: d.code.toUpperCase(), discount: Math.min(off, subtotal) };
    }
    return { kind: "summary" as const, store, coupon };
  }, [d, store]);

  const onSave = () => {
    if (!d) return;
    const opt = (s: string) => (s.trim() ? Number(s) : null);
    const input: CouponInput = {
      id: d.id,
      code: d.code,
      description: d.description,
      kind: d.kind,
      value: Number(d.value),
      minOrder: Number(d.minOrder || 0),
      maxDiscount: opt(d.maxDiscount),
      startsAt: fromLocal(d.startsAt),
      expiresAt: fromLocal(d.expiresAt),
      usageLimit: opt(d.usageLimit),
      isActive: d.isActive,
      showAtCheckout: d.showAtCheckout,
    };
    start(async () => {
      if (await run(() => saveCoupon(input), d.id ? "Coupon saved" : "Coupon added")) setD(null);
    });
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="space-y-5">
        {d ? (
          <Card className="p-4 sm:p-5">
            <h2 className="mb-4 font-semibold">{d.id ? `Edit ${d.code}` : "New coupon"}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Code" htmlFor="cp-code" hint="Customers type this at checkout, e.g. WELCOME10">
                <input
                  id="cp-code"
                  value={d.code}
                  onChange={(e) => setD({ ...d, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") })}
                  className={`${inputCls} uppercase`}
                />
              </Field>
              <Field label="Note for customers" htmlFor="cp-desc" optional hint="Shown when the coupon is applied">
                <input id="cp-desc" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Discount type" htmlFor="cp-kind">
                <select id="cp-kind" value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as Draft["kind"] })} className={selectCls}>
                  <option value="percent">Percent off</option>
                  <option value="flat">Amount off (₹)</option>
                </select>
              </Field>
              <Field label={d.kind === "percent" ? "Percent off" : "Amount off (₹)"} htmlFor="cp-value">
                <input id="cp-value" type="number" min={1} max={d.kind === "percent" ? 100 : undefined} inputMode="numeric" value={d.value} onChange={(e) => setD({ ...d, value: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Minimum order (₹)" htmlFor="cp-min" hint="0 for any order">
                <input id="cp-min" type="number" min={0} inputMode="numeric" value={d.minOrder} onChange={(e) => setD({ ...d, minOrder: e.target.value })} className={inputCls} />
              </Field>
              {d.kind === "percent" && (
                <Field label="Maximum discount (₹)" htmlFor="cp-max" optional>
                  <input id="cp-max" type="number" min={1} inputMode="numeric" value={d.maxDiscount} onChange={(e) => setD({ ...d, maxDiscount: e.target.value })} className={inputCls} />
                </Field>
              )}
              <Field label="Starts" htmlFor="cp-start" optional>
                <input id="cp-start" type="datetime-local" value={d.startsAt} onChange={(e) => setD({ ...d, startsAt: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Ends" htmlFor="cp-end" optional>
                <input id="cp-end" type="datetime-local" value={d.expiresAt} onChange={(e) => setD({ ...d, expiresAt: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Can be used" htmlFor="cp-limit" optional hint="Total times, across all customers. Empty for no limit.">
                <input id="cp-limit" type="number" min={1} inputMode="numeric" value={d.usageLimit} onChange={(e) => setD({ ...d, usageLimit: e.target.value })} className={inputCls} />
              </Field>
              <div className="flex items-end">
                <Toggle checked={d.isActive} onChange={(isActive) => setD({ ...d, isActive })} label="Coupon is on" />
              </div>
              <div className="sm:col-span-2">
                <Toggle
                  checked={d.showAtCheckout}
                  onChange={(showAtCheckout) => setD({ ...d, showAtCheckout })}
                  label="Show at checkout"
                  description="Suggest this code on the checkout page once the cart reaches the minimum order. Leave off for private codes you share yourself."
                />
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={onSave} disabled={pending} className={btn.primary}>
                {pending ? "Saving…" : d.id ? "Save Changes" : "Add Coupon"}
              </button>
              <button type="button" onClick={() => setD(null)} className={btn.secondary}>
                Cancel
              </button>
            </div>
          </Card>
        ) : (
          <button type="button" onClick={() => edit(null)} className={btn.primary}>
            Add Coupon
          </button>
        )}

        {coupons.length === 0 ? (
          <EmptyState title="No coupons yet.">Create one and share the code with your customers.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {coupons.map((c) => {
              const st = status(c);
              return (
                <li key={c.id} className="rounded-xl border border-line bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-dashed border-forest px-2 py-0.5 font-mono font-bold text-forest">{c.code}</span>
                        <Badge tone={st.tone}>{st.label}</Badge>
                        {c.showAtCheckout && <Badge tone="blue">Shown at checkout</Badge>}
                      </p>
                      <p className="mt-1.5 text-sm">{describe(c)}</p>
                      <p className="text-xs text-muted">
                        Used {c.usedCount}
                        {c.usageLimit ? ` of ${c.usageLimit}` : ""} times
                        {c.expiresAt ? ` · ends ${formatDate(c.expiresAt, true)}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Toggle
                        checked={c.isActive}
                        disabled={pending}
                        onChange={(v) => start(async () => void (await run(() => setCouponActive(c.id, v), v ? "Coupon on" : "Coupon off")))}
                        label="On"
                      />
                      <button type="button" onClick={() => edit(c)} className={btn.secondary}>
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => confirm(`Delete coupon ${c.code}?`) && start(async () => void (await run(() => deleteCoupon(c.id), "Coupon deleted")))}
                        className={btn.danger}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="xl:sticky xl:top-6">
        <LivePreview message={message} title="Order summary with this coupon" height="min(60vh, 560px)" defaultDevice="mobile" />
      </div>
    </div>
  );
}
