import { isEmail } from "@/lib/cart";
import { checkPassword, startCustomerSession } from "@/lib/server/session";
import { db } from "@/lib/server/supabase";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) ?? {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!isEmail(email) || !password) {
    return Response.json({ error: "Enter your email and password." }, { status: 400 });
  }

  const { data: c } = await db()
    .from("customers")
    .select("id, password_hash, is_blocked")
    .eq("email", email)
    .maybeSingle();
  if (!c || !(await checkPassword(password, c.password_hash))) {
    return Response.json({ error: "Wrong email or password." }, { status: 401 });
  }
  if (c.is_blocked) {
    return Response.json({ error: "This account is blocked. Please contact us." }, { status: 403 });
  }

  await db().from("customers").update({ last_login_at: new Date().toISOString() }).eq("id", c.id);
  await startCustomerSession(c.id);
  return Response.json({ ok: true });
}
