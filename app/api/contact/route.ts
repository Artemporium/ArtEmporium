import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { normalisePhone } from "@/lib/cart";

// TEMPORARY message store: each contact-form message is appended to
// data/messages.jsonl. Like orders and reviews, this does NOT persist on
// serverless hosts (e.g. Vercel): send these by email or save them to a
// database before going live.
const MESSAGES_FILE = path.join(process.cwd(), "data", "messages.jsonl");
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
  const msg = {
    name: str(body.name, 100),
    phone: rawPhone ? normalisePhone(rawPhone) : "",
    email,
    topic: TOPICS.includes(str(body.topic, 20)) ? str(body.topic, 20) : "other",
    message: str(body.message, 3000),
  };
  const valid =
    msg.name &&
    msg.phone !== null &&
    (!email || /^\S+@\S+\.\S+$/.test(email)) &&
    (msg.phone || email) &&
    msg.message.length >= 10;
  if (!valid) return Response.json({ error: "Please check your details and try again." }, { status: 400 });

  try {
    await mkdir(path.dirname(MESSAGES_FILE), { recursive: true });
    await appendFile(
      MESSAGES_FILE,
      JSON.stringify({ id: `MSG-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString(), ...msg }) + "\n",
      "utf8",
    );
  } catch (err) {
    console.error("Could not save message", err);
    return Response.json({ error: "We couldn't send your message." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
