"use client";

import { useMemo, useState, useTransition } from "react";
import { formatINR } from "@/lib/data";
import type { DeliverySettings, StoreData, StoreSettings } from "@/lib/types";
import type { NotificationSettings } from "@/lib/server/notifications";
import { saveDeliverySettings, saveNotificationSettings, saveStoreSettings, sendTestNotification } from "../../_actions/content";
import LivePreview from "../../_ui/LivePreview";
import { useRunAction } from "../../_ui/Toast";
import { btn, Card, CardTitle, Field, inputCls, Toggle } from "../../_ui/ui";

type DeliveryDraft = { flatFee: string; freeAbove: string; estimate: string };

export default function SettingsForm({ data, notifications }: { data: StoreData; notifications: NotificationSettings }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [s, setS] = useState<StoreSettings>(data.store);
  const [d, setD] = useState<DeliveryDraft>({
    flatFee: String(data.delivery.flatFee),
    freeAbove: String(data.delivery.freeAbove),
    estimate: data.delivery.estimate,
  });
  const [view, setView] = useState<"store" | "delivery">("store");
  const [n, setN] = useState<NotificationSettings>(notifications);
  const notifyDirty = JSON.stringify(n) !== JSON.stringify(notifications);

  const delivery: DeliverySettings = { flatFee: Number(d.flatFee) || 0, freeAbove: Number(d.freeAbove) || 0, estimate: d.estimate };
  const storeDirty = JSON.stringify(s) !== JSON.stringify(data.store);
  const deliveryDirty = JSON.stringify(delivery) !== JSON.stringify(data.delivery);

  const message = useMemo(
    () =>
      view === "store"
        ? { kind: "store" as const, store: { ...data, store: s } }
        : { kind: "summary" as const, store: { ...data, delivery }, coupon: null },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- delivery is rebuilt from d each render
    [view, data, s, d],
  );

  const str = (k: keyof StoreSettings, label: string, opts: { hint?: string; type?: string; optional?: boolean; wide?: boolean } = {}) => (
    <Field label={label} htmlFor={`st-${k}`} hint={opts.hint} optional={opts.optional} className={opts.wide ? "sm:col-span-2" : ""}>
      <input
        id={`st-${k}`}
        type={opts.type ?? "text"}
        value={s[k]}
        onFocus={() => setView("store")}
        onChange={(e) => setS({ ...s, [k]: e.target.value })}
        className={inputCls}
      />
    </Field>
  );

  const freeAbove = Number(d.freeAbove) || 0;
  const fee = Number(d.flatFee) || 0;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-5">
        <Card className="p-4 sm:p-5">
          <CardTitle hint="Shown in the top bar, footer, contact page and checkout.">Store details</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            {str("phone", "Phone", { type: "tel", hint: "10-digit mobile number" })}
            {str("whatsapp", "WhatsApp number", { type: "tel", hint: "With country code, e.g. 918290443287" })}
            {str("email", "Email", { type: "email", wide: true })}
            <Field label="Address" htmlFor="st-address" className="sm:col-span-2">
              <textarea
                id="st-address"
                rows={2}
                value={s.address}
                onFocus={() => setView("store")}
                onChange={(e) => setS({ ...s, address: e.target.value })}
                className={`${inputCls} py-2`}
              />
            </Field>
            {str("instagramHandle", "Instagram name", { hint: "Without the @", optional: true })}
            {str("instagram", "Instagram link", { type: "url", optional: true, hint: "Leave empty to hide the Instagram strip" })}
            {str("facebook", "Facebook link", { type: "url", optional: true })}
            {str("youtube", "YouTube link", { type: "url", optional: true })}
            {str("linkedin", "LinkedIn link", { type: "url", optional: true })}
          </div>
          <button
            type="button"
            disabled={pending || !storeDirty}
            onClick={() => start(async () => void (await run(() => saveStoreSettings(s), "Store details saved")))}
            className={`${btn.primary} mt-5`}
          >
            Save Store Details
          </button>
        </Card>

        <Card className="p-4 sm:p-5">
          <CardTitle hint="One flat charge on every order, free above an amount you choose.">
            Delivery charges
          </CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Delivery charge (₹)" htmlFor="dl-fee" hint="0 for free delivery on every order">
              <input
                id="dl-fee"
                type="number"
                min={0}
                inputMode="numeric"
                value={d.flatFee}
                onFocus={() => setView("delivery")}
                onChange={(e) => setD({ ...d, flatFee: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Free delivery from (₹)" htmlFor="dl-free" hint="0 to never make it free">
              <input
                id="dl-free"
                type="number"
                min={0}
                inputMode="numeric"
                value={d.freeAbove}
                onFocus={() => setView("delivery")}
                onChange={(e) => setD({ ...d, freeAbove: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Delivery time note" htmlFor="dl-est" className="sm:col-span-2" hint="Shown under the order total">
              <input
                id="dl-est"
                value={d.estimate}
                onFocus={() => setView("delivery")}
                onChange={(e) => setD({ ...d, estimate: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <p className="mt-4 rounded-md bg-cream p-3 text-sm">
            {fee === 0
              ? "Every order gets free delivery."
              : freeAbove > 0
                ? `Orders under ${formatINR(freeAbove)} pay ${formatINR(fee)} delivery; from ${formatINR(freeAbove)} it is free.`
                : `Every order pays ${formatINR(fee)} delivery.`}
          </p>
          <button
            type="button"
            disabled={pending || !deliveryDirty}
            onClick={() => start(async () => void (await run(() => saveDeliverySettings(delivery), "Delivery charges saved")))}
            className={`${btn.primary} mt-5`}
          >
            Save Delivery Charges
          </button>
        </Card>

        <Card className="p-4 sm:p-5">
          <CardTitle hint="An email is sent here for every new order: Cash on Delivery straight away, online orders once paid.">
            Order emails
          </CardTitle>
          <Toggle
            checked={n.orderEmailsOn}
            onChange={(v) => setN({ ...n, orderEmailsOn: v })}
            label="Email me about new orders"
            description="Sent through Brevo."
          />
          <Field label="Send order emails to" htmlFor="nt-email" className="mt-3" hint="Not shown on the website.">
            <input
              id="nt-email"
              type="email"
              autoComplete="email"
              value={n.orderEmail}
              disabled={!n.orderEmailsOn}
              onChange={(e) => setN({ ...n, orderEmail: e.target.value })}
              className={inputCls}
            />
          </Field>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pending || !notifyDirty}
              onClick={() => start(async () => void (await run(() => saveNotificationSettings(n), "Order email settings saved")))}
              className={btn.primary}
            >
              Save Order Emails
            </button>
            <button
              type="button"
              disabled={pending || !n.orderEmail}
              onClick={() => start(async () => void (await run(() => sendTestNotification(n.orderEmail), `Test email sent to ${n.orderEmail}`)))}
              className={btn.secondary}
            >
              Send Test Email
            </button>
          </div>
        </Card>
      </div>

      <div className="space-y-2 xl:sticky xl:top-6">
        <div role="tablist" aria-label="Preview" className="grid grid-cols-2 rounded-lg border border-line bg-white p-1">
          {(["store", "delivery"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className="min-h-11 rounded-md text-sm font-semibold text-muted aria-selected:bg-forest aria-selected:text-white"
            >
              {v === "store" ? "Top bar and footer" : "Order summary"}
            </button>
          ))}
        </div>
        <LivePreview
          message={message}
          title={view === "store" ? "Top bar and footer" : "Order summary"}
          height="min(70vh, 720px)"
          defaultDevice="desktop"
        />
      </div>
    </div>
  );
}
