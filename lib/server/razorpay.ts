import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";

// A thin client for the Razorpay REST API. The key secret never leaves the server.
const API = "https://api.razorpay.com/v1";

/** Marks Razorpay orders made by this site, so a stray payment is only ever refunded if it is ours. */
export const RZP_SOURCE = "art-emporium";

export type RzpPayment = {
  id: string;
  order_id: string | null;
  amount: number; // paise
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  notes?: Record<string, string> | [];
};

export type RzpOrder = {
  id: string;
  amount: number; // paise
  status: "created" | "attempted" | "paid";
  notes?: Record<string, string> | [];
};

async function call<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString("base64");
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const reason = data?.error?.description ?? `HTTP ${res.status}`;
    throw new Error(`Razorpay ${init.method ?? "GET"} ${path.split("?")[0]} failed: ${reason}`);
  }
  return data as T;
}

/** Creates the Razorpay order the checkout window pays. `amount` is in rupees. */
export function createRazorpayOrder(amount: number, receipt: string, notes: Record<string, string>) {
  return call<RzpOrder>("/orders", {
    method: "POST",
    body: { amount: Math.round(amount * 100), currency: "INR", receipt, notes: { ...notes, source: RZP_SOURCE } },
  });
}

export const fetchRazorpayOrder = (id: string) => call<RzpOrder>(`/orders/${encodeURIComponent(id)}`);

export const fetchPayment = (id: string) => call<RzpPayment>(`/payments/${encodeURIComponent(id)}`);

export async function orderPayments(orderId: string) {
  const res = await call<{ items: RzpPayment[] }>(`/orders/${encodeURIComponent(orderId)}/payments`);
  return res.items ?? [];
}

/** Only needed if automatic capture is off in the Razorpay dashboard. */
export const capturePayment = (p: RzpPayment) =>
  call<RzpPayment>(`/payments/${encodeURIComponent(p.id)}/capture`, {
    method: "POST",
    body: { amount: p.amount, currency: "INR" },
  });

export const refundPayment = (id: string) =>
  call<{ id: string }>(`/payments/${encodeURIComponent(id)}/refund`, { method: "POST", body: {} });

function sameHex(a: string, b: string) {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The signature the checkout window hands back after a successful payment. */
export function checkoutSignatureOk(orderId: string, paymentId: string, signature: string) {
  const expected = createHmac("sha256", env.razorpayKeySecret).update(`${orderId}|${paymentId}`).digest("hex");
  return sameHex(expected, signature);
}

/** The X-Razorpay-Signature header of a webhook call, over the raw body. */
export function webhookSignatureOk(rawBody: string, signature: string) {
  const expected = createHmac("sha256", env.razorpayWebhookSecret).update(rawBody).digest("hex");
  return sameHex(expected, signature);
}

export const noteOf = (notes: RzpPayment["notes"], key: string) =>
  notes && !Array.isArray(notes) ? notes[key] : undefined;
