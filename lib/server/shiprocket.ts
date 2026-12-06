import "server-only";
import type { OrderStatus } from "../types";
import type { Parcel } from "../shipping";
import { env } from "./env";
import { db, must } from "./supabase";

// Shiprocket: the admin sends an order over ("Send to Shiprocket"), picks a
// courier in Shiprocket's own dashboard, and the AWB and live status come back
// through the webhook (/api/webhooks/courier) or the admin's "Refresh status".
const API = "https://apiv2.shiprocket.in/v1/external";

// A login token lasts about 10 days; keep one per server instance for a few hours.
let token: { value: string; until: number } | null = null;
const TOKEN_TTL_MS = 6 * 60 * 60_000;

async function login() {
  if (token && token.until > Date.now()) return token.value;
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: env.shiprocketEmail, password: env.shiprocketPassword }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.token) throw new Error(`Shiprocket login failed: ${errorText(data, res.status)}`);
  token = { value: data.token, until: Date.now() + TOKEN_TTL_MS };
  return token.value;
}

function errorText(data: unknown, status: number): string {
  if (typeof data === "string" && data) return data;
  const d = data as { message?: string; errors?: unknown } | null;
  if (d?.errors) return Object.values(d.errors as Record<string, unknown>).flat().join(" ");
  return d?.message || `HTTP ${status}`;
}

async function call<T>(path: string, init: { method?: string; body?: unknown } = {}, retry = true): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await login()}` },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  if (res.status === 401 && retry) {
    token = null; // expired or revoked: log in again once
    return call<T>(path, init, false);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(errorText(data, res.status));
  return data as T;
}

/** The pickup address nicknames on the account (to fill SHIPROCKET_PICKUP_LOCATION). */
export async function pickupLocations() {
  const data = await call<{ data?: { shipping_address?: { pickup_location: string }[] } }>("/settings/company/pickup");
  return (data.data?.shipping_address ?? []).map((a) => a.pickup_location);
}

/** "YYYY-MM-DD HH:mm" in India time, as Shiprocket wants it. */
function indiaTime(iso: string) {
  return new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 16).replace("T", " ");
}

// ---------- status ----------

const RANK: Record<OrderStatus, number> = { Confirmed: 0, Processing: 1, Shipped: 2, Delivered: 3, Cancelled: -1 };

/**
 * Which order status a Shiprocket status moves the order to. Only forward
 * moves; returns, RTO and cancelled bookings are shown to the admin but never
 * change the order by themselves (the admin decides).
 */
function orderStatusFor(shipmentStatus: string | null): OrderStatus | null {
  if (!shipmentStatus) return null;
  const s = shipmentStatus.toLowerCase();
  if (/\brto\b|undelivered|return|cancel|lost|damage|destroy/.test(s)) return null;
  if (s.includes("delivered")) return "Delivered";
  if (/out for delivery|in transit|shipped|picked up|reached|pickup done/.test(s)) return "Shipped";
  return null;
}

/** Saves what Shiprocket says and moves the order forward if the parcel has. */
export async function applyShipmentUpdate(
  orderId: string,
  update: { status?: string | null; awb?: string | null; courier?: string | null },
) {
  const patch: Record<string, unknown> = { shipment_updated_at: new Date().toISOString() };
  if (update.status) patch.shipment_status = update.status.slice(0, 80);
  if (update.awb) patch.awb_code = update.awb.slice(0, 60);
  if (update.courier) patch.courier_name = update.courier.slice(0, 120);
  const row = must(await db().from("orders").update(patch).eq("id", orderId).select("status").maybeSingle());
  if (!row) return;

  const target = orderStatusFor(update.status ?? null);
  const current = row.status as OrderStatus;
  if (target && current !== "Cancelled" && RANK[target] > RANK[current]) {
    must(await db().rpc("set_order_status", { p_order: orderId, p_status: target }));
  }
}

// ---------- sending an order ----------

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: { productId: string; slug: string; name: string; colorName: string | null; qty: number; price: number }[];
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  payment_method: string;
  payment_status: string;
  status: string;
  created_at: string;
  shiprocket_order_id: string | null;
};

/** Creates the order in Shiprocket. Returns an error for the admin, or null. */
export async function sendToShiprocket(orderId: string, parcel: Parcel): Promise<string | null> {
  const o = must(await db().from("orders").select("*").eq("id", orderId).maybeSingle()) as OrderRow | null;
  if (!o) return "This order no longer exists.";
  if (o.shiprocket_order_id) return null; // already sent
  if (o.status === "Cancelled") return "A cancelled order can't be shipped.";
  if (o.payment_method === "Online" && o.payment_status !== "Paid") return "This online order is not paid.";

  const cod = o.payment_method !== "Online";
  const [first, ...rest] = o.customer_name.trim().split(/\s+/);
  const body: Record<string, unknown> = {
    order_id: o.order_number,
    order_date: indiaTime(o.created_at),
    pickup_location: env.shiprocketPickupLocation,
    billing_customer_name: first || "Customer",
    billing_last_name: rest.join(" "),
    billing_address: o.address,
    billing_city: o.city,
    billing_pincode: o.pincode,
    billing_state: o.state,
    billing_country: "India",
    billing_email: o.email || "",
    billing_phone: o.phone,
    shipping_is_billing: true,
    order_items: o.items.map((i) => ({
      name: i.colorName ? `${i.name} (${i.colorName})` : i.name,
      sku: i.colorName ? `${i.slug}-${i.colorName}`.slice(0, 50) : i.slug.slice(0, 50),
      units: i.qty,
      selling_price: i.price,
      discount: 0,
      tax: 0,
      hsn: "",
    })),
    payment_method: cod ? "COD" : "Prepaid",
    // For COD the courier collects sub_total, so it must be the full amount due
    // (delivery charge and coupon included).
    sub_total: cod ? o.total : o.subtotal,
    shipping_charges: cod ? 0 : o.delivery_fee,
    total_discount: cod ? 0 : o.discount,
    giftwrap_charges: 0,
    transaction_charges: 0,
    length: parcel.length,
    breadth: parcel.breadth,
    height: parcel.height,
    weight: parcel.weight,
  };
  if (env.shiprocketChannelId) body.channel_id = env.shiprocketChannelId;

  // Claim the order first, so a double click or a second tab can't book it twice.
  const staleClaim = new Date(Date.now() - 2 * 60_000).toISOString();
  const claimed = must(
    await db()
      .from("orders")
      .update({ shipment_status: "SENDING", shipment_updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .is("shiprocket_order_id", null)
      .or(`shipment_status.is.null,shipment_status.neq.SENDING,shipment_updated_at.lt.${staleClaim}`)
      .select("id"),
  );
  if (!claimed?.length) return "This order is already being sent to Shiprocket. Refresh the page in a moment.";
  const release = () => db().from("orders").update({ shipment_status: null }).eq("id", orderId).is("shiprocket_order_id", null);

  let res: { order_id?: number; shipment_id?: number; status?: string; message?: string };
  try {
    res = await call("/orders/create/adhoc", { method: "POST", body });
  } catch (err) {
    await release();
    throw err;
  }
  if (!res.order_id) {
    await release();
    return res.message || "Shiprocket did not create the order.";
  }

  must(
    await db()
      .from("orders")
      .update({
        shiprocket_order_id: String(res.order_id),
        shiprocket_shipment_id: res.shipment_id ? String(res.shipment_id) : null,
        shipment_status: res.status ?? "NEW",
        shipment_updated_at: new Date().toISOString(),
      })
      .eq("id", orderId)
      .is("shiprocket_order_id", null),
  );
  if (o.status === "Confirmed") must(await db().rpc("set_order_status", { p_order: orderId, p_status: "Processing" }));
  return null;
}

// ---------- refreshing ----------

type ShowOrder = {
  data?: {
    status?: string;
    awb_code?: string;
    last_mile_awb?: string;
    courier_name?: string;
    last_mile_courier_name?: string;
    shipments?: ShowShipment | ShowShipment[];
  };
};
type ShowShipment = { awb?: string; awb_code?: string; courier?: string; courier_name?: string };
type Track = { tracking_data?: { shipment_track?: { current_status?: string; courier_name?: string }[] } };

/** Asks Shiprocket for the latest, for when a webhook was missed. */
export async function refreshShipment(orderId: string) {
  const o = must(
    await db().from("orders").select("shiprocket_order_id, awb_code").eq("id", orderId).maybeSingle(),
  );
  if (!o?.shiprocket_order_id) return;

  let awb: string | null = o.awb_code;
  let courier: string | null = null;
  let status: string | null = null;

  if (!awb) {
    // No courier picked yet as far as we know: the order itself may say otherwise.
    const show = await call<ShowOrder>(`/orders/show/${encodeURIComponent(o.shiprocket_order_id)}`);
    const d = show.data;
    const sh = Array.isArray(d?.shipments) ? d?.shipments[0] : d?.shipments;
    awb = sh?.awb || sh?.awb_code || d?.last_mile_awb || d?.awb_code || null;
    courier = sh?.courier || sh?.courier_name || d?.last_mile_courier_name || d?.courier_name || null;
    status = d?.status ?? null;
  }
  if (awb) {
    try {
      const t = await call<Track>(`/courier/track/awb/${encodeURIComponent(awb)}`);
      const track = t.tracking_data?.shipment_track?.[0];
      status = track?.current_status || status;
      courier = track?.courier_name || courier;
    } catch {
      // Tracking isn't ready until the courier scans the parcel; keep what we have.
    }
  }
  await applyShipmentUpdate(orderId, { status, awb, courier });
}
