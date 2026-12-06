import { after } from "next/server";
import { env } from "@/lib/server/env";
import { confirmPayment, pendingByRazorpayOrder, sweepStalePending } from "@/lib/server/onlineOrders";
import { RZP_SOURCE, fetchRazorpayOrder, noteOf, webhookSignatureOk, type RzpPayment } from "@/lib/server/razorpay";

// Razorpay Dashboard > Settings > Webhooks
//   URL:    https://<your-domain>/api/webhooks/razorpay
//   Secret: RAZORPAY_WEBHOOK_SECRET from .env
//   Events: payment.authorized, payment.captured, payment.failed, order.paid
//
// The backup for /api/payments/verify: if the customer's browser closes right
// after paying, the order is still confirmed here.
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  let ok = false;
  try {
    ok = !!signature && webhookSignatureOk(raw, signature);
  } catch (err) {
    console.error("[razorpay webhook] RAZORPAY_WEBHOOK_SECRET is not set", err);
    return Response.json({ error: "Not configured." }, { status: 500 });
  }
  if (!ok || !env.razorpayEnabled) return Response.json({ error: "Invalid signature." }, { status: 400 });

  let event: { event?: string; payload?: { payment?: { entity?: RzpPayment } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid body." }, { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  try {
    switch (event.event) {
      case "payment.authorized":
      case "payment.captured":
      case "order.paid": {
        if (!payment?.order_id) break;
        let pendingId = noteOf(payment.notes, "pending_id") || (await pendingByRazorpayOrder(payment.order_id));
        if (!pendingId) {
          const order = await fetchRazorpayOrder(payment.order_id);
          // Not an order from this site's checkout (e.g. a payment link): leave it alone.
          if (noteOf(order.notes, "source") !== RZP_SOURCE) break;
          pendingId = noteOf(order.notes, "pending_id") ?? null;
          if (!pendingId) break;
        }
        // Captures it if needed; refunds it if the order was already cancelled.
        await confirmPayment(pendingId, payment, new URL(request.url).origin);
        break;
      }
      case "payment.failed":
        // The customer can retry inside the same window; closing it cancels the order.
        break;
    }
  } catch (err) {
    console.error(`[razorpay webhook] ${event.event} failed`, err);
    // Razorpay retries non-2xx responses.
    return Response.json({ error: "Could not process." }, { status: 500 });
  }

  const origin = new URL(request.url).origin;
  after(() => sweepStalePending(origin));
  return Response.json({ ok: true });
}
