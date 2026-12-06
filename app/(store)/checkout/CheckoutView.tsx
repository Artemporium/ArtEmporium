"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { cartLines, cartTotals, isEmail, isPincode, normalisePhone } from "@/lib/cart";
import { formatINR, telHref } from "@/lib/data";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import { useCart } from "@/app/components/CartContext";
import { CheckIcon } from "@/app/components/Icons";
import { useStore } from "@/app/components/StoreContext";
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
  if (f.email.trim() && !isEmail(f.email)) e.email = "Enter a valid email address.";
  if (!f.address.trim()) e.address = "Please enter your address.";
  if (!f.city.trim()) e.city = "Please enter your city.";
  if (!f.state.trim()) e.state = "Please enter your state.";
  if (!isPincode(f.pincode)) e.pincode = "Enter a valid 6-digit pincode.";
  return e;
}

type Coupon = { code: string; discount: number; description: string };
type Placed = { orderNumber: string; total: number; phone: string; account: boolean; paid: boolean };
type Method = "Online" | "COD";

// What /api/orders sends back for an online order.
type OnlineStart = {
  pendingId: string;
  orderNumber: string;
  total: number;
  keyId: string;
  razorpayOrderId: string;
  amount: number;
};
type RzpSuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpInstance = { open: () => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RzpInstance;
  }
}

// Razorpay's checkout window, loaded only when someone pays online.
let rzpScript: Promise<void> | null = null;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  rzpScript ??= new Promise<void>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://checkout.razorpay.com/v1/checkout.js";
    tag.async = true;
    tag.onload = () => resolve();
    tag.onerror = () => {
      rzpScript = null;
      tag.remove();
      reject(new Error("Could not load the payment window. Check your connection and try again."));
    };
    document.body.appendChild(tag);
  });
  return rzpScript;
}

const postJSON = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { res, data: await res.json().catch(() => ({})) };
};

export default function CheckoutView() {
  const { items, ready, clear } = useCart();
  const { getProduct, delivery, store } = useStore();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "paying" | "error">("idle");
  const [method, setMethod] = useState<Method>("Online");
  const [serverError, setServerError] = useState("");
  const [placed, setPlaced] = useState<Placed | null>(null);
  // null while checking; only logged-in customers can order.
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [suggestions, setSuggestions] = useState<{ for: number; coupons: Coupon[] }>({ for: 0, coupons: [] });

  const lines = cartLines(items, getProduct);
  const totals = cartTotals(lines, delivery, coupon);
  const stockProblem = lines.some((l) => l.qty > l.available);

  // Logged-in customers: fill in their details and last address.
  useEffect(() => {
    let live = true;
    fetch("/api/account/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (!live) return;
        if (!me?.customer) {
          setLoggedIn(false);
          return;
        }
        setLoggedIn(true);
        const c = me.customer;
        const a = c.address ?? {};
        setFields((f) => ({
          ...f,
          name: f.name || c.name || "",
          phone: f.phone || c.phone || "",
          email: f.email || c.email || "",
          address: f.address || a.address || "",
          city: f.city || a.city || "",
          state: f.state || a.state || "",
          pincode: f.pincode || a.pincode || "",
        }));
      })
      .catch(() => live && setLoggedIn(false));
    return () => {
      live = false;
    };
  }, []);

  // A coupon was checked against the old cart total; drop it if the cart changes.
  const subtotal = totals.subtotal;
  const [checkedFor, setCheckedFor] = useState(subtotal);
  if (coupon && checkedFor !== subtotal) {
    setCoupon(null);
    setCheckedFor(subtotal);
  }

  // Coupons the shop chose to show at checkout that this cart total qualifies for.
  useEffect(() => {
    if (!subtotal) return;
    let live = true;
    fetch(`/api/coupons?subtotal=${subtotal}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live) setSuggestions({ for: subtotal, coupons: Array.isArray(d?.coupons) ? d.coupons : [] });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [subtotal]);
  // Only show suggestions worked out for the current cart total.
  const suggested = suggestions.for === subtotal ? suggestions.coupons : [];

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const applyCoupon = async (picked?: string) => {
    const code = (picked ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponBusy(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "This coupon is not valid.");
      setCoupon(data);
      setCheckedFor(subtotal);
      setCouponInput("");
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : "This coupon is not valid.");
    } finally {
      setCouponBusy(false);
    }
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
    setServerError("");
    const phone = normalisePhone(fields.phone) ?? fields.phone;
    const fail = (message?: string) => {
      setServerError(message ?? "");
      setStatus("error");
    };
    const done = (orderNumber: string, total: number, paid: boolean) => {
      setPlaced({ orderNumber, total, phone, account: true, paid });
      clear();
      window.scrollTo({ top: 0 });
    };

    try {
      const { res, data } = await postJSON("/api/orders", {
        items,
        customer: fields,
        coupon: coupon?.code ?? null,
        paymentMethod: method,
      });
      if (!res.ok) {
        // Logged out in another tab, or the account was blocked.
        if (res.status === 401) setLoggedIn(false);
        return fail(data.error);
      }
      if (!data.online) return done(data.orderNumber, data.total, false);

      // Online: the order only counts once Razorpay confirms the payment.
      const start = data as OnlineStart;
      try {
        await loadRazorpay();
      } catch (err) {
        await postJSON("/api/payments/cancel", { pendingId: start.pendingId }).catch(() => {});
        return fail(err instanceof Error ? err.message : undefined);
      }
      setStatus("paying");
      const rzp = new window.Razorpay!({
        key: start.keyId,
        order_id: start.razorpayOrderId,
        amount: start.amount,
        currency: "INR",
        name: "Art Emporium",
        description: `Order ${start.orderNumber}`,
        prefill: { name: fields.name, email: fields.email, contact: phone },
        notes: { pending_id: start.pendingId },
        theme: { color: "#1f3d2b" },
        timeout: 900, // seconds; the window closes itself after 15 minutes
        retry: { enabled: true },
        handler: async (r: RzpSuccess) => {
          setStatus("sending");
          try {
            const { res: vr, data: vd } = await postJSON("/api/payments/verify", { pendingId: start.pendingId, ...r });
            if (vr.status === 200) return done(vd.orderNumber, vd.total, true);
            fail(vd.error);
          } catch {
            fail("Your payment went through but we couldn't confirm it here. It will appear in My Orders shortly.");
          }
        },
        modal: {
          confirm_close: true,
          ondismiss: async () => {
            // Closed without paying: the order is dropped and nothing is saved.
            setStatus("sending");
            const { data: cd } = await postJSON("/api/payments/cancel", { pendingId: start.pendingId }).catch(() => ({
              data: {} as Record<string, unknown>,
            }));
            if (cd.paid) return done(String(cd.orderNumber), Number(cd.total), true);
            fail("Payment was not completed, so your order was not placed. You can try again.");
          },
        },
      });
      rzp.open();
    } catch {
      fail();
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
          {placed.paid ? (
            <p className="mx-auto mt-3 text-muted">
              Your payment of <strong className="text-ink">{formatINR(placed.total)}</strong> was successful and your
              order <strong className="text-ink">{placed.orderNumber}</strong> is confirmed. We will keep you posted on{" "}
              <strong className="text-ink">{placed.phone}</strong>.
            </p>
          ) : (
            <p className="mx-auto mt-3 text-muted">
              Your order <strong className="text-ink">{placed.orderNumber}</strong> of{" "}
              <strong className="text-ink">{formatINR(placed.total)}</strong> has been received. Please keep the
              amount ready to pay in cash on delivery. We will call you on{" "}
              <strong className="text-ink">{placed.phone}</strong> to confirm it.
            </p>
          )}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href={`/receipt/${encodeURIComponent(placed.orderNumber)}`}
              className="inline-flex min-h-12 items-center rounded-md border-2 border-forest px-6 font-semibold text-forest hover:bg-forest hover:text-white"
            >
              View Receipt
            </Link>
            {placed.account && (
              <Link
                href="/account"
                className="inline-flex min-h-12 items-center rounded-md border-2 border-forest px-6 font-semibold text-forest hover:bg-forest hover:text-white"
              >
                View My Orders
              </Link>
            )}
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
            >
              Continue Shopping
            </Link>
          </div>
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
      ) : loggedIn === null ? (
        <div className="mt-8 h-40 animate-pulse rounded-xl bg-sand" aria-label="Loading" />
      ) : !loggedIn ? (
        <div className="mx-auto mt-8 max-w-xl rounded-xl border border-line bg-white px-6 py-10 text-center sm:px-10">
          <h2 className="font-serif text-xl font-semibold">Log in to place your order</h2>
          <p className="mx-auto mt-2 text-muted">
            Orders can only be placed from a customer account. Log in, or create a free account in a minute.
            Your cart will be waiting here.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/account?next=/checkout"
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
            >
              Log In or Create Account
            </Link>
            <Link
              href="/cart"
              className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-forest px-6 font-semibold text-forest hover:bg-forest hover:text-white"
            >
              Back to Cart
            </Link>
          </div>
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

            <fieldset className="mt-6">
              <legend className="font-serif text-xl font-semibold">Payment</legend>
              {(
                [
                  { value: "Online", title: "Pay Online", note: "UPI, cards, net banking or wallets, secured by Razorpay." },
                  { value: "COD", title: "Cash on Delivery", note: "Pay in cash when your order arrives." },
                ] as const
              ).map((m) => (
                <label
                  key={m.value}
                  className={`mt-3 flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border-2 px-4 py-3 ${
                    method === m.value ? "border-forest bg-cream" : "border-line bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={m.value}
                    checked={method === m.value}
                    onChange={() => setMethod(m.value)}
                    className="size-5 shrink-0 accent-forest"
                  />
                  <span>
                    <span className="block font-semibold">{m.title}</span>
                    <span className="block text-sm text-muted">{m.note}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            {status === "error" && (
              <p role="alert" className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-800">
                {serverError || "Sorry, we couldn't place your order. Please try again."} You can also call us on{" "}
                <a href={telHref(store.phone)} className="font-semibold underline">
                  {store.phone}
                </a>
                .
              </p>
            )}
            {stockProblem && (
              <p role="alert" className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-800">
                Some items are not available in the quantity you picked.{" "}
                <Link href="/cart" className="font-semibold underline">
                  Update your cart
                </Link>
                .
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending" || status === "paying" || stockProblem}
              className="mt-6 flex min-h-12 w-full items-center justify-center rounded-md bg-forest px-6 text-base font-semibold text-white hover:bg-forest-dark disabled:opacity-60"
            >
              {status === "sending"
                ? "Please wait…"
                : status === "paying"
                  ? "Complete the payment…"
                  : method === "Online"
                    ? `Pay ${formatINR(totals.total)}`
                    : `Place Order · ${formatINR(totals.total)}`}
            </button>
            <p className="mt-3 text-center text-xs text-muted">
              {method === "Online"
                ? "Your order is placed only after the payment succeeds."
                : "We'll call you to confirm your order before dispatch."}
            </p>
          </form>

          <div className="space-y-4 lg:sticky lg:top-32">
            <ul className="divide-y divide-line rounded-xl border border-line bg-white">
              {lines.map(({ key, product, color, image, qty, lineTotal }) => (
                <li key={key} className="flex items-center gap-3 p-3">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6]">
                    {image && <Image src={image} alt="" fill sizes="64px" className="object-contain" />}
                    <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-forest px-1 text-[0.7rem] font-semibold leading-5 text-white">
                      {qty}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium">
                    {product.name}
                    {color && <span className="block text-xs font-normal text-muted">Colour: {color.name}</span>}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatINR(lineTotal)}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl border border-line bg-white p-5">
              <label htmlFor="co-coupon" className="text-sm font-semibold">
                Coupon code
              </label>
              {coupon ? (
                <div className="mt-2 flex items-center justify-between gap-3 rounded-md bg-[#dcebd9] px-3 py-2 text-sm">
                  <span>
                    <strong className="text-forest">{coupon.code}</strong> applied
                    {coupon.description && <span className="block text-xs text-muted">{coupon.description}</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCoupon(null)}
                    className="min-h-11 px-2 font-semibold text-forest underline underline-offset-2"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="mt-1 flex gap-2">
                  <input
                    id="co-coupon"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      setCouponError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyCoupon();
                      }
                    }}
                    autoComplete="off"
                    aria-invalid={!!couponError}
                    aria-describedby={couponError ? "co-coupon-err" : undefined}
                    className="block min-h-12 w-full min-w-0 rounded-md border border-line bg-white px-3.5 text-base uppercase outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-red-600"
                  />
                  <button
                    type="button"
                    onClick={() => applyCoupon()}
                    disabled={couponBusy || !couponInput.trim()}
                    className="min-h-12 shrink-0 rounded-md border-2 border-forest px-5 font-semibold text-forest hover:bg-forest hover:text-white disabled:opacity-50"
                  >
                    {couponBusy ? "Checking…" : "Apply"}
                  </button>
                </div>
              )}
              {couponError && (
                <p id="co-coupon-err" className="mt-1 text-sm text-red-700">
                  {couponError}
                </p>
              )}
              {!coupon && suggested.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold">Available for this order</p>
                  <ul className="mt-2 space-y-2">
                    {suggested.map((s) => (
                      <li
                        key={s.code}
                        className="flex items-center justify-between gap-3 rounded-md border border-dashed border-forest/50 bg-[#f6faf4] px-3 py-2"
                      >
                        <span className="min-w-0 text-sm">
                          <strong className="font-mono text-forest">{s.code}</strong>
                          <span className="ml-2 font-semibold tabular-nums">Save {formatINR(s.discount)}</span>
                          {s.description && <span className="block text-xs text-muted">{s.description}</span>}
                        </span>
                        <button
                          type="button"
                          onClick={() => applyCoupon(s.code)}
                          disabled={couponBusy}
                          className="min-h-11 shrink-0 rounded-md px-3 font-semibold text-forest underline underline-offset-2 hover:bg-forest/10 disabled:opacity-50"
                        >
                          Apply
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <OrderSummary totals={totals} delivery={delivery}>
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
