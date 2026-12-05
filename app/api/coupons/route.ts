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

  return Response.json({ code: c.code, discount: discountFor(c, subtotal), description: c.description ?? "" });
}

// Coupons marked "Show at checkout" that this cart can use right now,
// biggest saving first. A cart below a coupon's minimum order doesn't see it.
export async function GET(request: Request) {
  const raw = Number(new URL(request.url).searchParams.get("subtotal"));
  const subtotal = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  if (!subtotal) return Response.json({ coupons: [] });

  const nowIso = new Date().toISOString();
  const { data, error } = await db()
    .from("coupons")
    .select("*")
    .eq("is_active", true)
    .eq("show_at_checkout", true)
    .lte("min_order", subtotal)
    .or(`starts_at.is.null,starts_at.lte.${nowIso}`)
    .or(`expires_at.is.null,expires_at.gt.${nowIso}`);
  if (error) return Response.json({ coupons: [] });

  const coupons = (data ?? [])
    .filter((c) => c.usage_limit == null || c.used_count < c.usage_limit)
    .map((c) => ({
      code: c.code as string,
      description: (c.description ?? "") as string,
      discount: discountFor(c, subtotal),
    }))
    .filter((c) => c.discount > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 5);

  return Response.json({ coupons }, { headers: { "Cache-Control": "no-store" } });
}

function discountFor(c: { kind: string; value: number; max_discount: number | null }, subtotal: number) {
  let discount = c.kind === "percent" ? Math.floor((subtotal * Math.min(c.value, 100)) / 100) : c.value;
  if (c.max_discount != null) discount = Math.min(discount, c.max_discount);
  return Math.min(discount, subtotal);
}
