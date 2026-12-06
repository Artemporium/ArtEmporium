import { isEmail, normalisePhone } from "@/lib/cart";
import { sendSignupCode } from "@/lib/server/brevo";
import { hashPassword } from "@/lib/server/session";
import { CODE_MINUTES, MAX_SENDS, RESEND_SECONDS, codeHash, newCode } from "@/lib/server/signup";
import { db } from "@/lib/server/supabase";

// Step 1 of sign-up: check the details and email a 6-digit code. No account is
// made yet; that happens in /api/account/verify once the code is right.
// Posting again (the "Resend code" button) sends a new code.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) ?? {};
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const rawPhone = typeof body.phone === "string" ? body.phone : "";
  const phone = rawPhone.trim() ? normalisePhone(rawPhone) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";

  if (!name || !isEmail(email) || phone === null || password.length < 8) {
    return Response.json({ error: "Please check your details and try again." }, { status: 400 });
  }

  const { data: existing } = await db().from("customers").select("id").eq("email", email).maybeSingle();
  if (existing) {
    return Response.json({ error: "An account with this email already exists. Please log in." }, { status: 409 });
  }

  // Don't let anyone flood an inbox.
  const { data: prev } = await db()
    .from("customer_signups")
    .select("sends, sent_at, created_at")
    .eq("email", email)
    .maybeSingle();
  const now = Date.now();
  const sameWindow = !!prev && now - new Date(prev.created_at).getTime() < 60 * 60_000;
  const sentBefore = sameWindow ? (prev?.sends ?? 0) : 0;
  if (prev && now - new Date(prev.sent_at).getTime() < RESEND_SECONDS * 1000) {
    return Response.json({ error: "Please wait a minute before asking for another code." }, { status: 429 });
  }
  if (sentBefore >= MAX_SENDS) {
    return Response.json({ error: "Too many codes sent to this email. Please try again in an hour." }, { status: 429 });
  }

  const code = newCode();
  const row = {
    email,
    name,
    phone: phone ?? "",
    password_hash: await hashPassword(password),
    code_hash: codeHash(email, code),
    expires_at: new Date(now + CODE_MINUTES * 60_000).toISOString(),
    attempts: 0,
    sends: sentBefore + 1,
    sent_at: new Date(now).toISOString(),
    ...(sameWindow ? {} : { created_at: new Date(now).toISOString() }),
  };
  const { error } = await db().from("customer_signups").upsert(row, { onConflict: "email" });
  if (error) {
    console.error("Could not save sign-up", error);
    return Response.json({ error: "We couldn't start your sign-up. Please try again." }, { status: 500 });
  }

  try {
    await sendSignupCode(email, name, code, CODE_MINUTES);
  } catch (err) {
    console.error("Could not send sign-up code", err);
    return Response.json(
      { error: "We couldn't send the verification email. Please check the address and try again." },
      { status: 502 },
    );
  }

  return Response.json({ verify: true, email, minutes: CODE_MINUTES });
}
