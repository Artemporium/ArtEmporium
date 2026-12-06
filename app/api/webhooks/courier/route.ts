import { timingSafeEqual } from "node:crypto";
import { env } from "@/lib/server/env";
import { applyShipmentUpdate } from "@/lib/server/shiprocket";
import { db } from "@/lib/server/supabase";

// Shiprocket > Settings > API > Webhooks
//   URL:        https://<your-domain>/api/webhooks/courier
//   Secret Key: SHIPROCKET_WEBHOOK_SECRET from .env (sent back in the x-api-key header)
// The path can't contain "shiprocket", "sr" or "kr": Shiprocket refuses such URLs.
//
// Shiprocket posts every scan here (picked up, in transit, out for delivery,
// delivered, RTO...). The order is found by Shiprocket's order id, the AWB, or
// our order number (channel_order_id).
export async function POST(request: Request) {
  let secret = "";
  try {
    secret = env.shiprocketWebhookSecret;
  } catch {
    console.error("[courier webhook] SHIPROCKET_WEBHOOK_SECRET is not set");
    return Response.json({ error: "Not configured." }, { status: 500 });
  }
  const a = Buffer.from(request.headers.get("x-api-key") ?? "");
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ error: "Invalid key." }, { status: 401 });
  }

  const p = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!p || typeof p !== "object") return Response.json({ ok: true, ignored: true });

  const s = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");
  const srOrderId = s(p.sr_order_id);
  const orderId = s(p.order_id);
  const awb = s(p.awb);
  const channelOrderId = s(p.channel_order_id);
  const status = s(p.current_status) || s(p.shipment_status);

  // Shiprocket's ids first, then the AWB, then the order number we sent.
  const lookups: [string, string][] = [
    ["shiprocket_order_id", srOrderId],
    ["shiprocket_order_id", orderId],
    ["awb_code", awb],
    ["order_number", channelOrderId],
    ["order_number", orderId],
  ];
  let found: string | null = null;
  for (const [column, value] of lookups) {
    if (!value) continue;
    const { data, error } = await db().from("orders").select("id").eq(column, value).limit(1).maybeSingle();
    if (error) {
      console.error("[courier webhook] lookup failed", error);
      return Response.json({ error: "Lookup failed." }, { status: 500 });
    }
    if (data) {
      found = data.id;
      break;
    }
  }
  // Test pings and orders from other channels: acknowledge so Shiprocket doesn't retry.
  if (!found) return Response.json({ ok: true, ignored: true });

  try {
    await applyShipmentUpdate(found, { status, awb, courier: s(p.courier_name) });
  } catch (err) {
    console.error("[courier webhook] update failed", err);
    return Response.json({ error: "Update failed." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
