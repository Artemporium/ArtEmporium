import { isEmail, normalisePhone } from "@/lib/cart";
import { hashPassword, startCustomerSession } from "@/lib/server/session";
import { db } from "@/lib/server/supabase";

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

  const { data, error } = await db()
    .from("customers")
    .insert({ name, email, phone: phone ?? "", password_hash: await hashPassword(password) })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") {
      return Response.json({ error: "An account with this email already exists. Please log in." }, { status: 409 });
    }
    console.error("Could not create account", error);
    return Response.json({ error: "We couldn't create your account." }, { status: 500 });
  }

  await startCustomerSession(data.id);
  return Response.json({ ok: true });
}
