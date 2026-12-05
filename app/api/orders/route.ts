import { revalidateTag } from "next/cache";
import { isPincode, normalisePhone, parseCartKey } from "@/lib/cart";
import { TAGS } from "@/lib/server/catalog";
import { activeCustomer } from "@/lib/server/customer";
import { db } from "@/lib/server/supabase";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Places a Cash on Delivery order. Prices, stock, the coupon and the delivery
// charge are all worked out again in the database (place_order in schema.sql).
// Only a logged-in customer (not blocked) can order.
export async function POST(request: Request) {
  const account = await activeCustomer();
  if (!account) {
    return Response.json({ error: "Please log in to place your order.", login: true }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const { items, customer, coupon } = (body ?? {}) as {
    items?: unknown;
    customer?: Record<string, unknown>;
    coupon?: unknown;
  };

  // { "slug~colour": qty } from the browser cart
  const wanted: { slug: string; color: string | null; qty: number }[] = [];
  if (items && typeof items === "object") {
    for (const [key, qty] of Object.entries(items as Record<string, unknown>)) {
      if (typeof qty === "number" && Number.isInteger(qty) && qty >= 1 && qty <= 10) {
        wanted.push({ ...parseCartKey(key.slice(0, 200)), qty });
      }
    }
  }
  if (wanted.length === 0 || wanted.length > 50) {
    return Response.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const c = customer ?? {};
  const details = {
    name: str(c.name, 100),
    phone: normalisePhone(str(c.phone, 20)),
    email: str(c.email, 120),
    address: str(c.address, 300),
    city: str(c.city, 80),
    state: str(c.state, 80),
    pincode: str(c.pincode, 6),
    notes: str(c.notes, 500),
  };
  if (!details.name || !details.phone || !details.address || !details.city || !details.state || !isPincode(details.pincode)) {
    return Response.json({ error: "Please check your details and try again." }, { status: 400 });
  }

  const { data: rows, error: lookupError } = await db()
    .from("products")
    .select("id, slug")
    .in("slug", [...new Set(wanted.map((w) => w.slug))]);
  if (lookupError) {
    console.error("Order product lookup failed", lookupError);
    return Response.json({ error: "We couldn't place your order." }, { status: 500 });
  }
  const ids = new Map((rows ?? []).map((r) => [r.slug, r.id]));
  if (wanted.some((w) => !ids.has(w.slug))) {
    return Response.json({ error: "A product in your cart is no longer available." }, { status: 409 });
  }

  const { data, error } = await db().rpc("place_order", {
    p_customer: details,
    p_lines: wanted.map((w) => ({ productId: ids.get(w.slug), color: w.color, qty: w.qty })),
    p_coupon: typeof coupon === "string" ? coupon.slice(0, 30) : null,
    p_customer_id: account.id,
  });

  if (error) {
    const msg = error.message ?? "";
    if (msg.startsWith("ORDER: ")) return Response.json({ error: msg.slice(7) }, { status: 409 });
    console.error("Could not place order", error);
    return Response.json({ error: "We couldn't place your order." }, { status: 500 });
  }

  // Stock changed: the shop should show it on the next request.
  revalidateTag(TAGS.catalog, { expire: 0 });

  // Remember the address for the customer's next checkout.
  await db()
    .from("customers")
    .update({
      address: { address: details.address, city: details.city, state: details.state, pincode: details.pincode },
      ...(details.phone ? { phone: details.phone } : {}),
    })
    .eq("id", account.id);

  return Response.json({ orderNumber: data.orderNumber, total: data.total });
}
