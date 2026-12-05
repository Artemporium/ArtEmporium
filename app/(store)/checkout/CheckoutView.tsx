"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { cartLines, cartTotals, isPincode, normalisePhone } from "@/lib/cart";
import { contact, formatINR } from "@/lib/data";
import Breadcrumbs from "../components/Breadcrumbs";
import { useCart } from "../components/CartContext";
import { CheckIcon } from "../components/Icons";
import { OrderSummary } from "../cart/CartView";

type Fields = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
};

const EMPTY: Fields = { name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", notes: "" };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (!f.name.trim()) e.name = "Please enter your full name.";
  if (!normalisePhone(f.phone)) e.phone = "Enter a valid 10-digit mobile number.";
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  if (!f.address.trim()) e.address = "Please enter your address.";
  if (!f.city.trim()) e.city = "Please enter your city.";
  if (!f.state.trim()) e.state = "Please enter your state.";
  if (!isPincode(f.pincode)) e.pincode = "Enter a valid 6-digit pincode.";
  return e;
}

export default function CheckoutView() {
  const { items, ready, clear } = useCart();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [placed, setPlaced] = useState<{ orderId: string; total: number; phone: string } | null>(null);

  const lines = cartLines(items);
  const totals = cartTotals(lines);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`co-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, customer: fields }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPlaced({ orderId: data.orderId, total: data.total, phone: normalisePhone(fields.phone) ?? fields.phone });
      clear();
      window.scrollTo({ top: 0 });
    } catch {
      setStatus("error");
    }
  };

  if (placed) {
    return (
      <div className="container-site py-10 lg:py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-6 text-center sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#dcebd9] text-forest">
            <CheckIcon className="size-8" strokeWidth={2.2} />
          </span>
          <h1 className="mt-5 font-serif text-h2 font-semibold">Thank you for your order!</h1>
          <p className="mx-auto mt-3 text-muted">
            Your order <strong className="text-ink">{placed.orderId}</strong> of{" "}
            <strong className="text-ink">{formatINR(placed.total)}</strong> has been received. We will call
            you on <strong className="text-ink">{placed.phone}</strong> to confirm delivery and payment.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const input =
    "mt-1 block min-h-12 w-full rounded-md border bg-white px-3.5 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-red-600";

  const field = (
    k: keyof Fields,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
    optional = false,
  ) => (
    <div>
      <label htmlFor={`co-${k}`} className="text-sm font-semibold">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      <input
        id={`co-${k}`}
        value={fields[k]}
        onChange={set(k)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `co-${k}-err` : undefined}
        className={`${input} border-line`}
        {...props}
      />
      {errors[k] && (
        <p id={`co-${k}-err`} className="mt-1 text-sm text-red-700">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <div className="container-site py-6 lg:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="mt-3 font-serif text-h2 font-semibold">Checkout</h1>

      {!ready ? (
        <div className="mt-8 h-40 animate-pulse rounded-xl bg-sand" aria-label="Loading" />
      ) : lines.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="mx-auto font-semibold">Your cart is empty.</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
          >
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
          <form onSubmit={onSubmit} noValidate className="rounded-xl border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-xl font-semibold">Delivery Details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{field("name", "Full name", { autoComplete: "name" })}</div>
              {field("phone", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "10-digit number" })}
              {field("email", "Email", { type: "email", autoComplete: "email" }, true)}
              <div className="sm:col-span-2">
                {field("address", "Address (house no., street, area)", { autoComplete: "street-address" })}
              </div>
              {field("city", "City", { autoComplete: "address-level2" })}
              {field("state", "State", { autoComplete: "address-level1" })}
              {field("pincode", "Pincode", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6 })}
              <div className="sm:col-span-2">
                <label htmlFor="co-notes" className="text-sm font-semibold">
                  Order notes <span className="font-normal text-muted">(optional)</span>
                </label>
                <textarea
                  id="co-notes"
                  rows={3}
                  value={fields.notes}
                  onChange={set("notes")}
                  className={`${input} border-line py-3`}
                />
              </div>
            </div>

            {status === "error" && (
              <p role="alert" className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-800">
                Sorry, we couldn&apos;t place your order. Please try again, or call us on{" "}
                <a href={`tel:+${contact.phoneIntl}`} className="font-semibold underline">
                  {contact.phone}
                </a>
                .
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="mt-6 flex min-h-12 w-full items-center justify-center rounded-md bg-forest px-6 text-base font-semibold text-white hover:bg-forest-dark disabled:opacity-60"
            >
              {status === "sending" ? "Placing order…" : `Place Order · ${formatINR(totals.subtotal)}`}
            </button>
            <p className="mt-3 text-center text-xs text-muted">
              We&apos;ll call you to confirm delivery and payment before dispatch.
            </p>
          </form>

          <div className="space-y-4 lg:sticky lg:top-32">
            <ul className="divide-y divide-line rounded-xl border border-line bg-white">
              {lines.map(({ product, qty, lineTotal }) => (
                <li key={product.slug} className="flex items-center gap-3 p-3">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6]">
                    <Image src={product.images[0]} alt="" fill sizes="64px" className="object-contain" />
                    <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-forest px-1 text-[0.7rem] font-semibold leading-5 text-white">
                      {qty}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium">{product.name}</span>
                  <span className="text-sm font-semibold tabular-nums">{formatINR(lineTotal)}</span>
                </li>
              ))}
            </ul>
            <OrderSummary totals={totals}>
              <Link href="/cart" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline">
                Edit cart
              </Link>
            </OrderSummary>
          </div>
        </div>
      )}
    </div>
  );
}
