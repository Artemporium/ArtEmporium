import "server-only";
import { revalidateTag } from "next/cache";
import { TAGS } from "./catalog";
import {
  RZP_SOURCE,
  capturePayment,
  fetchPayment,
  fetchRazorpayOrder,
  noteOf,
  orderPayments,
  refundPayment,
  type RzpPayment,
} from "./razorpay";
import { notifyNewOrder } from "./notifications";
import { db } from "./supabase";

// An online order lives in pending_orders (stock held) until its payment is
// confirmed; then it moves to orders. The checkout page (verify / cancel), the
// Razorpay webhook and the stale sweep can each get there first, or twice, so
// every step is safe to repeat: the database functions lock the row.

export type Confirmed = { id: string; orderNumber: string; total: number };

/** An unpaid online order is given up after this long. */
const STALE_AFTER_MS = 30 * 60_000;

export async function pendingOrder(id: string) {
  const { data, error } = await db()
    .from("pending_orders")
    .select("id, order_number, customer_id, total, razorpay_order_id, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function pendingByRazorpayOrder(razorpayOrderId: string) {
  const { data, error } = await db()
    .from("pending_orders")
    .select("id")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();
  if (error) throw error;
  if (data) return data.id as string;
  // Already moved to orders: confirming again is a no-op.
  const { data: done } = await db().from("orders").select("id").eq("razorpay_order_id", razorpayOrderId).maybeSingle();
  return (done?.id as string | undefined) ?? null;
}

export async function paidOrder(id: string): Promise<Confirmed | null> {
  const { data } = await db().from("orders").select("id, order_number, total").eq("id", id).maybeSingle();
  return data ? { id: data.id, orderNumber: data.order_number, total: data.total } : null;
}

/** A payment we can't attach to an order (it was discarded first): give the money back. */
async function refundStray(payment: RzpPayment, why: string) {
  try {
    if (!payment.order_id) return;
    const order = await fetchRazorpayOrder(payment.order_id);
    if (noteOf(order.notes, "source") !== RZP_SOURCE) return; // not one of ours: leave it alone
    await refundPayment(payment.id);
    console.warn(`[razorpay] Refunded payment ${payment.id}: ${why}`);
  } catch (err) {
    console.error(`[razorpay] Could not refund payment ${payment.id} (${why}). Refund it from the dashboard.`, err);
  }
}

/**
 * The customer paid. Captures the payment if needed and turns the pending
 * order into a real, paid order. Returns null if the payment isn't complete.
 */
export async function confirmPayment(
  pendingId: string,
  payment: RzpPayment,
  origin?: string | null,
): Promise<Confirmed | null> {
  const pending = await pendingOrder(pendingId);
  if (pending && pending.razorpay_order_id !== payment.order_id) {
    throw new Error(`Payment ${payment.id} is not for order ${pendingId}.`);
  }
  if (payment.status === "authorized") {
    // Razorpay may be auto-capturing it at this moment: look again first.
    payment = await fetchPayment(payment.id);
    if (payment.status === "authorized") {
      const id = payment.id;
      payment = await capturePayment(payment).catch(() => fetchPayment(id));
    }
  }
  if (payment.status !== "captured") return null;

  const { data, error } = await db().rpc("confirm_online_order", { p_id: pendingId, p_payment_id: payment.id });
  if (error) throw error;
  if (!data) {
    await refundStray(payment, "its order had already been cancelled");
    return null;
  }
  // A new paid order: tell the shop (once; never throws).
  if (!data.already) await notifyNewOrder(data.id, origin);
  if (data.already && data.paymentId && data.paymentId !== payment.id) {
    await refundStray(payment, `order ${data.orderNumber} was already paid by ${data.paymentId}`);
  }
  return { id: data.id, orderNumber: data.orderNumber, total: data.total };
}

/**
 * The payment window was closed, or the order is stale. If Razorpay has a
 * successful payment for it after all, it is confirmed; otherwise it is
 * deleted and its stock and coupon use go back.
 */
export async function settleOrDiscard(
  pendingId: string,
  origin?: string | null,
): Promise<{ paid: Confirmed } | { discarded: boolean }> {
  const pending = await pendingOrder(pendingId);
  if (!pending) {
    const done = await paidOrder(pendingId);
    return done ? { paid: done } : { discarded: false };
  }
  if (pending.razorpay_order_id) {
    // If Razorpay can't be reached this throws, and nothing is discarded.
    const payments = await orderPayments(pending.razorpay_order_id);
    const good = payments.find((p) => p.status === "captured") ?? payments.find((p) => p.status === "authorized");
    if (good) {
      const done = await confirmPayment(pending.id, good, origin);
      if (done) return { paid: done };
    }
  }
  const { data, error } = await db().rpc("discard_online_order", { p_id: pending.id });
  if (error) throw error;
  if (data) revalidateTag(TAGS.catalog, { expire: 0 });
  return { discarded: Boolean(data) };
}

/** Gives up online orders nobody paid for, so their stock goes back on sale. */
export async function sweepStalePending(origin?: string | null) {
  const cutoff = new Date(Date.now() - STALE_AFTER_MS).toISOString();
  const { data, error } = await db()
    .from("pending_orders")
    .select("id")
    .lt("created_at", cutoff)
    .order("created_at")
    .limit(10);
  if (error) {
    console.error("[razorpay] Stale sweep failed", error);
    return;
  }
  for (const row of data ?? []) {
    try {
      await settleOrDiscard(row.id, origin);
    } catch (err) {
      console.error(`[razorpay] Could not settle pending order ${row.id}`, err);
    }
  }
}
