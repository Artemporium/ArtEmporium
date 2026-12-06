import { isEmail } from "@/lib/cart";
import { sendResetCode } from "@/lib/server/brevo";
import { CODE_MINUTES, MAX_SENDS, RESEND_SECONDS, codeHash, newCode } from "@/lib/server/signup";
import { db } from "@/lib/server/supabase";

// "Forgot password", step 1: email a 6-digit code. The answer is the same
// whether or not an account exists, so nobody can test which emails are customers.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) ?? {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  if (!isEmail(email)) return Response.json({ error: "Enter a valid email address." }, { status: 400 });

  const sent = Response.json({ sent: true, email, minutes: CODE_MINUTES });

  const { data: customer } = await db().from("customers").select("name, is_blocked").eq("email", email).maybeSingle();
  if (!customer || customer.is_blocked) return sent;

  // Don't let anyone flood an inbox.
  const { data: prev } = await db()
    .from("password_resets")
    .select("sends, sent_at, created_at")
    .eq("email", email)
    .maybeSingle();
  const now = Date.now();
  const sameWindow = !!prev && now - new Date(prev.created_at).getTime() < 60 * 60_000;
  const sentBefore = sameWindow ? (prev?.sends ?? 0) : 0;
  // Throttled: answer as usual (the last code still works), so the reply never
  // shows whether an account exists.
  if (prev && now - new Date(prev.sent_at).getTime() < RESEND_SECONDS * 1000) return sent;
  if (sentBefore >= MAX_SENDS) return sent;

  const code = newCode();
  const { error } = await db()
    .from("password_resets")
    .upsert(
      {
        email,
        code_hash: codeHash(email, code, "reset"),
        expires_at: new Date(now + CODE_MINUTES * 60_000).toISOString(),
        attempts: 0,
        sends: sentBefore + 1,
        sent_at: new Date(now).toISOString(),
        ...(sameWindow ? {} : { created_at: new Date(now).toISOString() }),
      },
      { onConflict: "email" },
    );
  if (error) {
    console.error("Could not save password reset", error);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  try {
    await sendResetCode(email, customer.name ?? "", code, CODE_MINUTES);
  } catch (err) {
    console.error("Could not send password reset code", err);
    return Response.json({ error: "We couldn't send the email. Please try again." }, { status: 502 });
  }
  return sent;
}
