import { isEmail } from "@/lib/cart";
import { hashPassword, startCustomerSession } from "@/lib/server/session";
import { MAX_ATTEMPTS, codeMatches } from "@/lib/server/signup";
import { db } from "@/lib/server/supabase";

// "Forgot password", step 2: the code is right, so the new password is saved,
// every other device is signed out, and the customer is logged in here.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) ?? {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const code = typeof body.code === "string" ? body.code.replace(/\s/g, "") : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!isEmail(email) || !/^\d{6}$/.test(code)) {
    return Response.json({ error: "Enter the 6-digit code from the email." }, { status: 400 });
  }
  if (password.length < 8) {
    return Response.json({ error: "Your new password needs at least 8 characters." }, { status: 400 });
  }

  const { data: r } = await db().from("password_resets").select("*").eq("email", email).maybeSingle();
  if (!r || new Date(r.expires_at).getTime() < Date.now()) {
    return Response.json({ error: "This code has expired. Please ask for a new one." }, { status: 410 });
  }
  if (r.attempts >= MAX_ATTEMPTS) {
    return Response.json({ error: "Too many wrong codes. Please ask for a new one." }, { status: 429 });
  }
  if (!codeMatches(email, code, r.code_hash, "reset")) {
    await db().from("password_resets").update({ attempts: r.attempts + 1 }).eq("email", email);
    const left = MAX_ATTEMPTS - r.attempts - 1;
    return Response.json(
      { error: left > 0 ? `That code is not right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Please ask for a new one." },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const { data: c, error } = await db()
    .from("customers")
    .update({ password_hash: await hashPassword(password), password_changed_at: now, last_login_at: now })
    .eq("email", email)
    .eq("is_blocked", false)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not reset password", error);
    return Response.json({ error: "We couldn't change your password. Please try again." }, { status: 500 });
  }
  await db().from("password_resets").delete().eq("email", email);
  if (!c) return Response.json({ error: "This account can't be used. Please contact us." }, { status: 403 });

  await startCustomerSession(c.id);
  return Response.json({ ok: true });
}
