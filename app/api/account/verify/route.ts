import { isEmail } from "@/lib/cart";
import { startCustomerSession } from "@/lib/server/session";
import { MAX_ATTEMPTS, codeMatches } from "@/lib/server/signup";
import { db } from "@/lib/server/supabase";

// Step 2 of sign-up: the code from the email is right, so the account is made
// and the customer is logged in.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) ?? {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const code = typeof body.code === "string" ? body.code.replace(/\s/g, "") : "";
  if (!isEmail(email) || !/^\d{6}$/.test(code)) {
    return Response.json({ error: "Enter the 6-digit code from the email." }, { status: 400 });
  }

  const { data: s } = await db().from("customer_signups").select("*").eq("email", email).maybeSingle();
  if (!s) {
    return Response.json({ error: "This code has expired. Please sign up again.", restart: true }, { status: 410 });
  }
  if (new Date(s.expires_at).getTime() < Date.now()) {
    return Response.json({ error: "This code has expired. Please ask for a new one." }, { status: 410 });
  }
  if (s.attempts >= MAX_ATTEMPTS) {
    return Response.json({ error: "Too many wrong codes. Please ask for a new one." }, { status: 429 });
  }
  if (!codeMatches(email, code, s.code_hash)) {
    await db().from("customer_signups").update({ attempts: s.attempts + 1 }).eq("email", email);
    const left = MAX_ATTEMPTS - s.attempts - 1;
    return Response.json(
      { error: left > 0 ? `That code is not right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Please ask for a new one." },
      { status: 400 },
    );
  }

  const { data, error } = await db()
    .from("customers")
    .insert({ name: s.name, email, phone: s.phone, password_hash: s.password_hash })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") {
      await db().from("customer_signups").delete().eq("email", email);
      return Response.json({ error: "An account with this email already exists. Please log in." }, { status: 409 });
    }
    console.error("Could not create account", error);
    return Response.json({ error: "We couldn't create your account." }, { status: 500 });
  }

  await db().from("customer_signups").delete().eq("email", email);
  await db().from("customers").update({ last_login_at: new Date().toISOString() }).eq("id", data.id);
  await startCustomerSession(data.id);
  return Response.json({ ok: true });
}
