import { formatINR } from "@/lib/data";
import { db } from "@/lib/server/supabase";

// Checks a coupon for the checkout page and says how much it takes off.
// The order itself checks the coupon again (place_order in schema.sql).
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase().slice(0, 30) : "";
  const subtotal = typeof body.subtotal === "number" && body.subtotal >= 0 ? Math.floor(body.subtotal) : 0;
  if (!code) return Response.json({ error: "Enter a coupon code." }, { status: 400 });

  const { data: c } = await db().from("coupons").select("*").eq("code", code).maybeSingle();
  const now = Date.now();
  if (
    !c ||
    !c.is_active ||
    (c.starts_at && new Date(c.starts_at).getTime() > now) ||
    (c.expires_at && new Date(c.expires_at).getTime() < now)
  ) {
    return Response.json({ error: "This coupon is not valid." }, { status: 404 });
  }
  if (c.usage_limit != null && c.used_count >= c.usage_limit) {
    return Response.json({ error: "This coupon has been fully used." }, { status: 409 });
  }
  if (subtotal < c.min_order) {
    return Response.json(
      { error: `This coupon needs an order of at least ${formatINR(c.min_order)}.` },
      { status: 409 },
    );
  }

  let discount = c.kind === "percent" ? Math.floor((subtotal * Math.min(c.value, 100)) / 100) : c.value;
  if (c.max_discount != null) discount = Math.min(discount, c.max_discount);
  discount = Math.min(discount, subtotal);

  return Response.json({ code: c.code, discount, description: c.description ?? "" });
}
