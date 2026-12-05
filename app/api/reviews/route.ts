import { db } from "@/lib/server/supabase";

// New reviews wait as "pending" until approved in the admin panel (Reviews).
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const slug = str(body.product, 100);
  const rating = body.rating;
  const review = {
    name: str(body.name, 80),
    title: str(body.title, 120),
    body: str(body.text, 2000),
    contact: str(body.contact, 40),
  };
  const valid =
    slug &&
    typeof rating === "number" &&
    Number.isInteger(rating) &&
    rating >= 1 &&
    rating <= 5 &&
    review.name &&
    review.body.length >= 10;
  if (!valid) return Response.json({ error: "Please check your review and try again." }, { status: 400 });

  const { data: product } = await db().from("products").select("id").eq("slug", slug).maybeSingle();
  if (!product) return Response.json({ error: "Product not found." }, { status: 404 });

  const { error } = await db()
    .from("reviews")
    .insert({ ...review, rating, product_id: product.id, status: "pending" });
  if (error) {
    console.error("Could not save review", error);
    return Response.json({ error: "We couldn't save your review." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
