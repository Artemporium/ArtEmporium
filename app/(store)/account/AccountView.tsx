"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { isEmail, normalisePhone } from "@/lib/cart";
import { formatINR } from "@/lib/data";
import { PAYMENT_METHOD_LABEL, type Order, type OrderStatus } from "@/lib/types";
import Breadcrumbs from "@/app/components/Breadcrumbs";

type Me = { id: string; name: string; email: string; phone: string };

const input =
  "mt-1 block min-h-12 w-full rounded-md border border-line bg-white px-3.5 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-red-600";

const statusStyle: Record<OrderStatus, string> = {
  Confirmed: "bg-sand text-leather",
  Processing: "bg-[#fdf0d5] text-[#8a5a00]",
  Shipped: "bg-[#dde8f5] text-[#1f4b80]",
  Delivered: "bg-[#dcebd9] text-forest",
  Cancelled: "bg-red-50 text-red-800",
};

const orderDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function AccountFromUrl() {
  const next = useSearchParams().get("next");
  return <AccountView next={next?.startsWith("/") && !next.startsWith("//") ? next : null} />;
}

export function AccountView({ next }: { next: string | null }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null | undefined>(undefined);

  const load = useCallback(async () => {
    const res = await fetch("/api/account/me");
    const data = res.ok ? await res.json() : { customer: null };
    setMe(data.customer);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load the session once
    load();
  }, [load]);

  const onLoggedIn = () => {
    if (next) router.push(next);
    else load();
  };

  return (
    <div className="container-site py-6 lg:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "My Account" }]} />
      <h1 className="mt-3 font-serif text-h2 font-semibold">My Account</h1>

      {me === undefined ? (
        <div className="mt-8 h-40 animate-pulse rounded-xl bg-sand" aria-label="Loading" />
      ) : me ? (
        <Orders
          me={me}
          onLogout={async () => {
            await fetch("/api/account/logout", { method: "POST" });
            setMe(null);
            router.refresh();
          }}
        />
      ) : (
        <AuthForms onDone={onLoggedIn} />
      )}
    </div>
  );
}

function AuthForms({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // After "Create Account": the email the code went to, the code typed, and the resend timer.
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [info, setInfo] = useState("");
  const [wait, setWait] = useState(0);
  const [forgot, setForgot] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const post = async (path: string, body: unknown) => {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error);
    return data;
  };

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    setError("");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(f.email)) return setError("Enter a valid email address.");
    if (mode === "register") {
      if (!f.name.trim()) return setError("Please enter your name.");
      if (f.phone.trim() && !normalisePhone(f.phone)) return setError("Enter a valid 10-digit mobile number.");
      if (f.password.length < 8) return setError("Your password needs at least 8 characters.");
    } else if (!f.password) return setError("Enter your password.");

    setBusy(true);
    try {
      const data = await post(`/api/account/${mode}`, f);
      if (data.verify) {
        // Sign-up: the account is made only after the emailed code is entered.
        setVerifyEmail(data.email);
        setCode("");
        setInfo("");
        setWait(60);
        return;
      }
      onDone();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const onVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) return setError("Enter the 6-digit code from the email.");
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await post("/api/account/verify", { email: verifyEmail, code: code.trim() });
      onDone();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await post("/api/account/register", f);
      setCode("");
      setInfo("A new code is on its way.");
      setWait(60);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (forgot) {
    return <ForgotPassword initialEmail={f.email} onBack={() => setForgot(false)} onDone={onDone} />;
  }

  if (verifyEmail) {
    return (
      <div className="mx-auto mt-6 max-w-md rounded-xl border border-line bg-white p-5 sm:p-6 lg:mt-8">
        <h2 className="font-serif text-xl font-semibold">Verify your email</h2>
        <p className="mt-2 text-muted">
          We sent a 6-digit code to <strong className="break-all text-ink">{verifyEmail}</strong>. Enter it below to
          create your account. Check your spam folder if you don&apos;t see it.
        </p>
        <form onSubmit={onVerify} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="ac-code" className="text-sm font-semibold">
              Verification code
            </label>
            <input
              id="ac-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              className={`${input} text-center font-mono text-2xl tracking-[0.5em]`}
              autoFocus
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {info && (
            <p role="status" className="rounded-md bg-[#dcebd9] p-3 text-sm text-forest">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || code.length !== 6}
            className="flex min-h-12 w-full items-center justify-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark disabled:opacity-60"
          >
            {busy ? "Please wait…" : "Verify and Create Account"}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <button
              type="button"
              disabled={busy || wait > 0}
              onClick={resend}
              className="min-h-11 font-semibold text-forest underline underline-offset-2 disabled:text-muted disabled:no-underline"
            >
              {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setVerifyEmail(null);
                setError("");
                setInfo("");
              }}
              className="min-h-11 font-semibold text-forest underline underline-offset-2"
            >
              Change details
            </button>
          </div>
        </form>
      </div>
    );
  }

  const tab = (m: typeof mode, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      onClick={() => {
        setMode(m);
        setError("");
      }}
      className="min-h-12 flex-1 border-b-2 border-transparent font-semibold text-muted aria-selected:border-forest aria-selected:text-ink"
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto mt-6 max-w-md rounded-xl border border-line bg-white p-5 sm:p-6 lg:mt-8">
      <div role="tablist" className="flex border-b border-line">
        {tab("login", "Log In")}
        {tab("register", "Create Account")}
      </div>
      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        {mode === "register" && (
          <div>
            <label htmlFor="ac-name" className="text-sm font-semibold">
              Full name
            </label>
            <input id="ac-name" autoComplete="name" value={f.name} onChange={set("name")} className={input} />
          </div>
        )}
        <div>
          <label htmlFor="ac-email" className="text-sm font-semibold">
            Email
          </label>
          <input id="ac-email" type="email" autoComplete="email" value={f.email} onChange={set("email")} className={input} />
        </div>
        {mode === "register" && (
          <div>
            <label htmlFor="ac-phone" className="text-sm font-semibold">
              Mobile number <span className="font-normal text-muted">(optional)</span>
            </label>
            <input id="ac-phone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} className={input} />
          </div>
        )}
        <div>
          <label htmlFor="ac-password" className="text-sm font-semibold">
            Password
          </label>
          <input
            id="ac-password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={f.password}
            onChange={set("password")}
            aria-describedby={mode === "register" ? "ac-password-hint" : undefined}
            className={input}
          />
          {mode === "register" && (
            <p id="ac-password-hint" className="mt-1 text-xs text-muted">
              At least 8 characters.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="flex min-h-12 w-full items-center justify-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark disabled:opacity-60"
        >
          {busy ? "Please wait…" : mode === "login" ? "Log In" : "Create Account"}
        </button>
        {mode === "login" && (
          <p className="text-center text-sm">
            <button
              type="button"
              onClick={() => {
                setForgot(true);
                setError("");
              }}
              className="min-h-11 font-semibold text-forest underline underline-offset-2"
            >
              Forgot your password?
            </button>
          </p>
        )}
      </form>
    </div>
  );
}

async function postJSON(path: string, body: unknown) {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

/** Forgot password: email a code, then set a new password with it. */
function ForgotPassword({ initialEmail, onBack, onDone }: { initialEmail: string; onBack: () => void; onDone: () => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const sendCode = (again = false) =>
    run(async () => {
      const to = again && sentTo ? sentTo : email.trim().toLowerCase();
      if (!isEmail(to)) throw new Error("Enter a valid email address.");
      await postJSON("/api/account/forgot", { email: to });
      setSentTo(to);
      setCode("");
      setWait(60);
      if (again) setInfo("A new code is on its way.");
    });

  const reset = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      if (!/^\d{6}$/.test(code)) throw new Error("Enter the 6-digit code from the email.");
      if (password.length < 8) throw new Error("Your new password needs at least 8 characters.");
      await postJSON("/api/account/reset", { email: sentTo, code, password });
      onDone();
    });
  };

  const messages = (
    <>
      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {info && (
        <p role="status" className="rounded-md bg-[#dcebd9] p-3 text-sm text-forest">
          {info}
        </p>
      )}
    </>
  );
  const primary =
    "flex min-h-12 w-full items-center justify-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark disabled:opacity-60";
  const linkBtn =
    "min-h-11 font-semibold text-forest underline underline-offset-2 disabled:text-muted disabled:no-underline";

  return (
    <div className="mx-auto mt-6 max-w-md rounded-xl border border-line bg-white p-5 sm:p-6 lg:mt-8">
      <h2 className="font-serif text-xl font-semibold">Reset your password</h2>
      {!sentTo ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendCode();
          }}
          noValidate
          className="mt-4 space-y-4"
        >
          <p className="text-muted">Enter the email you signed up with and we&apos;ll send you a 6-digit code.</p>
          <div>
            <label htmlFor="fp-email" className="text-sm font-semibold">
              Email
            </label>
            <input
              id="fp-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              className={input}
            />
          </div>
          {messages}
          <button type="submit" disabled={busy} className={primary}>
            {busy ? "Please wait…" : "Send Code"}
          </button>
          <p className="text-center text-sm">
            <button type="button" onClick={onBack} className={linkBtn}>
              Back to log in
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={reset} noValidate className="mt-4 space-y-4">
          <p className="text-muted">
            If an account exists for <strong className="break-all text-ink">{sentTo}</strong>, a code is on its way.
            Check your spam folder if you don&apos;t see it.
          </p>
          <div>
            <label htmlFor="fp-code" className="text-sm font-semibold">
              Code from the email
            </label>
            <input
              id="fp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              className={`${input} text-center font-mono text-2xl tracking-[0.5em]`}
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="fp-password" className="text-sm font-semibold">
              New password
            </label>
            <input
              id="fp-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              aria-describedby="fp-password-hint"
              className={input}
            />
            <p id="fp-password-hint" className="mt-1 text-xs text-muted">
              At least 8 characters. You&apos;ll be logged out on other devices.
            </p>
          </div>
          {messages}
          <button type="submit" disabled={busy || code.length !== 6} className={primary}>
            {busy ? "Please wait…" : "Set New Password"}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <button type="button" disabled={busy || wait > 0} onClick={() => sendCode(true)} className={linkBtn}>
              {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSentTo(null);
                setError("");
                setInfo("");
              }}
              className={linkBtn}
            >
              Change email
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function Orders({ me, onLogout }: { me: Me; onLogout: () => void }) {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    fetch("/api/account/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .catch(() => setOrders([]));
  }, []);

  return (
    <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-10">
      <aside className="rounded-xl border border-line bg-white p-5">
        <p className="font-serif text-xl font-semibold">Hello, {me.name.split(" ")[0]}</p>
        <p className="mt-1 break-all text-sm text-muted">{me.email}</p>
        {me.phone && <p className="text-sm text-muted">{me.phone}</p>}
        <button
          type="button"
          onClick={onLogout}
          className="mt-4 inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold hover:border-leather hover:text-leather"
        >
          Log Out
        </button>
      </aside>

      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="font-serif text-xl font-semibold">
          My Orders
        </h2>
        {orders === null ? (
          <div className="mt-4 h-32 animate-pulse rounded-xl bg-sand" aria-label="Loading orders" />
        ) : orders.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-white p-8 text-center">
            <p className="mx-auto font-semibold">You haven&apos;t placed an order yet.</p>
            <Link
              href="/shop"
              className="mt-5 inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {orders.map((o) => (
              <li key={o.id} className="rounded-xl border border-line bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                  <p className="text-sm">
                    <strong>{o.orderNumber}</strong>
                    <span className="text-muted"> · {orderDate(o.createdAt)}</span>
                  </p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[o.status]}`}>
                    {o.status}
                  </span>
                </div>
                <ul className="divide-y divide-line">
                  {o.items.map((it, i) => (
                    <li key={i} className="flex items-center gap-3 px-4 py-3">
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6]">
                        {it.image && <Image src={it.image} alt="" fill sizes="56px" className="object-contain" />}
                      </span>
                      <span className="min-w-0 flex-1 text-sm">
                        <Link href={`/shop/${it.slug}`} className="font-medium hover:text-leather">
                          {it.name}
                        </Link>
                        <span className="block text-muted">
                          {it.colorName ? `${it.colorName} · ` : ""}Qty {it.qty}
                        </span>
                      </span>
                      <span className="text-sm font-semibold tabular-nums">{formatINR(it.price * it.qty)}</span>
                    </li>
                  ))}
                </ul>
                {o.shipment?.trackingUrl && o.status !== "Cancelled" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-sm">
                    <span>
                      <span className="block font-semibold">{o.shipment.courier ?? "Courier"}</span>
                      <span className="block text-muted">
                        AWB {o.shipment.awb}
                        {o.shipment.status ? ` · ${o.shipment.status}` : ""}
                      </span>
                    </span>
                    <a
                      href={o.shipment.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-md border-2 border-forest px-4 font-semibold text-forest hover:bg-forest hover:text-white"
                    >
                      Track Order
                    </a>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
                  <span>
                    <span className="block font-bold tabular-nums">Total {formatINR(o.total)}</span>
                    <span className="block text-muted">{PAYMENT_METHOD_LABEL[o.paymentMethod]}</span>
                  </span>
                  <Link
                    href={`/receipt/${encodeURIComponent(o.orderNumber)}`}
                    className="inline-flex min-h-11 items-center rounded-md border border-line px-4 font-semibold hover:border-leather hover:text-leather"
                  >
                    View Receipt
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
