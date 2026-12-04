import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { cartLines, cartTotals, isPincode, normalisePhone } from "@/lib/cart";

// TEMPORARY order store: appends each order as one JSON line to data/orders.jsonl
// on the server's disk. Fine for local use and a single self-hosted server, but
// it will NOT persist on serverless hosts (e.g. Vercel). Replace with a database,
// an email to the shop, or a payment gateway before going live.
const ORDERS_FILE = path.join(process.cwd(), "data", "orders.jsonl");

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const { items, customer } = (body ?? {}) as { items?: unknown; customer?: Record<string, unknown> };

  // Recalculate everything on the server from our own price list.
  const cleanItems: Record<string, number> = {};
  if (items && typeof items === "object") {
    for (const [slug, qty] of Object.entries(items as Record<string, unknown>)) {
      if (typeof qty === "number" && Number.isInteger(qty) && qty >= 1 && qty <= 10) cleanItems[slug] = qty;
    }
  }
  const lines = cartLines(cleanItems);
  if (lines.length === 0) return Response.json({ error: "Your cart is empty." }, { status: 400 });

  const c = customer ?? {};
  const order = {
    name: str(c.name, 100),
    phone: normalisePhone(str(c.phone, 20)),
    email: str(c.email, 120),
    address: str(c.address, 300),
    city: str(c.city, 80),
    state: str(c.state, 80),
    pincode: str(c.pincode, 6),
    notes: str(c.notes, 500),
  };
  const missing =
    !order.name || !order.phone || !order.address || !order.city || !order.state || !isPincode(order.pincode);
  if (missing) return Response.json({ error: "Please check your details and try again." }, { status: 400 });

  const totals = cartTotals(lines);
  const orderId = `AE-${Date.now().toString(36).toUpperCase()}`;
  const record = {
    orderId,
    createdAt: new Date().toISOString(),
    customer: order,
    items: lines.map((l) => ({ slug: l.product.slug, name: l.product.name, qty: l.qty, price: l.product.price })),
    total: totals.subtotal,
  };

  try {
    await mkdir(path.dirname(ORDERS_FILE), { recursive: true });
    await appendFile(ORDERS_FILE, JSON.stringify(record) + "\n", "utf8");
  } catch (err) {
    console.error("Could not save order", err);
    return Response.json({ error: "We couldn't save your order." }, { status: 500 });
  }

  return Response.json({ orderId, total: totals.subtotal });
}
