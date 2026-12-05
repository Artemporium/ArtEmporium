import { activeCustomer } from "@/lib/server/customer";
import { db } from "@/lib/server/supabase";

// Only a logged-in customer who has received the product (an order of theirs
// with it is Delivered) can review it, once per product. New reviews wait as
// "pending" until approved in the admin panel (Reviews).
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

type Eligibility =
  | { state: "login" }
  | { state: "not-found" }
  | { state: "not-delivered"; name: string }
  | { state: "reviewed"; name: string }
  | { state: "ok"; name: string; customerId: string; productId: string; orderNumber: string };

async function eligibility(slug: string): Promise<Eligibility> {
  const account = await activeCustomer();
  if (!account) return { state: "login" };

  const { data: product } = await db().from("products").select("id").eq("slug", slug).maybeSingle();
  if (!product) return { state: "not-found" };

  const [{ data: existing }, { data: orders }] = await Promise.all([
    db().from("reviews").select("id").eq("customer_id", account.id).eq("product_id", product.id).limit(1),
    db()
      .from("orders")
      .select("order_number")
      .eq("customer_id", account.id)
      .eq("status", "Delivered")
      // A JSON string: supabase-js would turn an array into a Postgres array literal.
      .contains("items", JSON.stringify([{ productId: product.id }]))
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  if (existing?.length) return { state: "reviewed", name: account.name };
  if (!orders?.length) return { state: "not-delivered", name: account.name };
  return { state: "ok", name: account.name, customerId: account.id, productId: product.id, orderNumber: orders[0].order_number };
}

// Can the visitor review this product? The product page asks before showing the form.
export async function GET(request: Request) {
  const slug = str(new URL(request.url).searchParams.get("product"), 100);
  if (!slug) return Response.json({ state: "not-found" }, { status: 400 });
  const e = await eligibility(slug);
  return Response.json(
    { state: e.state, name: "name" in e ? e.name : "" },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const slug = str(body.product, 100);
  const rating = body.rating;
  const title = str(body.title, 120);
  const text = str(body.text, 2000);
  const valid =
    slug && typeof rating === "number" && Number.isInteger(rating) && rating >= 1 && rating <= 5 && text.length >= 10;
  if (!valid) return Response.json({ error: "Please check your review and try again." }, { status: 400 });

  const e = await eligibility(slug);
  if (e.state === "login") {
    return Response.json({ error: "Please log in to write a review.", state: e.state }, { status: 401 });
  }
  if (e.state === "not-found") return Response.json({ error: "Product not found." }, { status: 404 });
  if (e.state === "reviewed") {
    return Response.json({ error: "You have already reviewed this product.", state: e.state }, { status: 409 });
  }
  if (e.state === "not-delivered") {
    return Response.json(
      { error: "You can review this product once your order of it has been delivered.", state: e.state },
      { status: 403 },
    );
  }

  const { error } = await db().from("reviews").insert({
    product_id: e.productId,
    customer_id: e.customerId,
    name: e.name.slice(0, 80) || "Customer",
    title,
    body: text,
    rating,
    contact: e.orderNumber,
    status: "pending",
  });
  if (error) {
    // Two submissions at once: the unique index keeps it to one review.
    if (error.code === "23505") {
      return Response.json({ error: "You have already reviewed this product.", state: "reviewed" }, { status: 409 });
    }
    console.error("Could not save review", error);
    return Response.json({ error: "We couldn't save your review." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
