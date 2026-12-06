import { activeCustomer } from "@/lib/server/customer";
import { pendingOrder, settleOrDiscard } from "@/lib/server/onlineOrders";

// The customer closed the payment window without paying. The pending order is
// deleted and its stock and coupon use go back, so it never shows anywhere.
// (If Razorpay has a successful payment for it after all, it is confirmed.)
export async function POST(request: Request) {
  const account = await activeCustomer();
  if (!account) return Response.json({ error: "Please log in." }, { status: 401 });

  let pendingId = "";
  try {
    const body = await request.json();
    pendingId = typeof body?.pendingId === "string" ? body.pendingId.slice(0, 64) : "";
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!pendingId) return Response.json({ error: "Invalid request." }, { status: 400 });

  try {
    const pending = await pendingOrder(pendingId);
    if (pending && pending.customer_id !== account.id) {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    const result = await settleOrDiscard(pendingId, new URL(request.url).origin);
    if ("paid" in result) {
      return Response.json({ paid: true, orderNumber: result.paid.orderNumber, total: result.paid.total });
    }
    return Response.json({ cancelled: true });
  } catch (err) {
    // Left in place: the stale sweep or the webhook will settle it.
    console.error("Could not cancel pending order", err);
    return Response.json({ cancelled: false });
  }
}
