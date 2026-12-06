import { activeCustomer } from "@/lib/server/customer";
import { confirmPayment, paidOrder, pendingOrder } from "@/lib/server/onlineOrders";
import { checkoutSignatureOk, fetchPayment } from "@/lib/server/razorpay";

const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 100) : "");

// The checkout window says the payment succeeded. Check its signature with our
// key secret, then turn the pending order into a real, paid order.
export async function POST(request: Request) {
  const account = await activeCustomer();
  if (!account) return Response.json({ error: "Please log in." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const pendingId = str(body.pendingId);
  const orderId = str(body.razorpay_order_id);
  const paymentId = str(body.razorpay_payment_id);
  const signature = str(body.razorpay_signature);
  if (!pendingId || !orderId || !paymentId || !signature || !checkoutSignatureOk(orderId, paymentId, signature)) {
    return Response.json({ error: "We couldn't verify this payment." }, { status: 400 });
  }

  try {
    const pending = await pendingOrder(pendingId);
    if (!pending) {
      // The webhook may have confirmed it already.
      const done = await paidOrder(pendingId);
      if (done) return Response.json({ orderNumber: done.orderNumber, total: done.total });
      return Response.json({ error: "This order has expired. If money was taken it will be refunded." }, { status: 409 });
    }
    if (pending.customer_id !== account.id || pending.razorpay_order_id !== orderId) {
      return Response.json({ error: "We couldn't verify this payment." }, { status: 400 });
    }

    const done = await confirmPayment(pendingId, await fetchPayment(paymentId), new URL(request.url).origin);
    if (!done) {
      return Response.json(
        { error: "Your payment is still processing. Your order will appear in My Orders once it is confirmed." },
        { status: 202 },
      );
    }
    return Response.json({ orderNumber: done.orderNumber, total: done.total });
  } catch (err) {
    console.error("Payment verification failed", err);
    return Response.json(
      { error: "Your payment was received but we couldn't confirm the order yet. It will appear in My Orders shortly." },
      { status: 500 },
    );
  }
}
