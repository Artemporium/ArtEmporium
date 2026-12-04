import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { getProduct } from "@/lib/data";

// TEMPORARY review store: each review is appended to data/reviews.jsonl with
// status "pending". Nothing is shown on the site until reviews are approved
// and wired up to the product page. Like orders, this file does NOT persist on
// serverless hosts (e.g. Vercel): move it to a database before going live.
const REVIEWS_FILE = path.join(process.cwd(), "data", "reviews.jsonl");

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const product = getProduct(str(body.product, 100));
  const rating = body.rating;
  const review = {
    name: str(body.name, 80),
    title: str(body.title, 120),
    text: str(body.text, 2000),
    contact: str(body.contact, 40),
  };
  const valid =
    product &&
    typeof rating === "number" &&
    Number.isInteger(rating) &&
    rating >= 1 &&
    rating <= 5 &&
    review.name &&
    review.text.length >= 10;
  if (!valid) return Response.json({ error: "Please check your review and try again." }, { status: 400 });

  const record = {
    id: `RV-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "pending",
    product: product.slug,
    rating,
    ...review,
  };

  try {
    await mkdir(path.dirname(REVIEWS_FILE), { recursive: true });
    await appendFile(REVIEWS_FILE, JSON.stringify(record) + "\n", "utf8");
  } catch (err) {
    console.error("Could not save review", err);
    return Response.json({ error: "We couldn't save your review." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
