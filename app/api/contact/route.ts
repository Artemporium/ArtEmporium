import { isEmail, normalisePhone } from "@/lib/cart";
import { db } from "@/lib/server/supabase";

// Contact form: saved as an inquiry for the admin panel (Inquiries).
const TOPICS = ["product", "order", "custom", "other"];

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const rawPhone = str(body.phone, 20);
  const email = str(body.email, 120);
  const phone = rawPhone ? normalisePhone(rawPhone) : "";
  const msg = {
    name: str(body.name, 100),
    phone: phone ?? "",
    email,
    topic: TOPICS.includes(str(body.topic, 20)) ? str(body.topic, 20) : "other",
    message: str(body.message, 3000),
  };
  const valid =
    msg.name && phone !== null && (!email || isEmail(email)) && (msg.phone || email) && msg.message.length >= 10;
  if (!valid) return Response.json({ error: "Please check your details and try again." }, { status: 400 });

  const { error } = await db().from("inquiries").insert(msg);
  if (error) {
    console.error("Could not save message", error);
    return Response.json({ error: "We couldn't send your message." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
