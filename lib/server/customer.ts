import { customerSession } from "./session";
import { db } from "./supabase";

/**
 * The logged-in customer, if the account still exists, is not blocked, and
 * the login is newer than the last password reset (a reset signs out every
 * other device).
 */
export async function activeCustomer(): Promise<{ id: string; name: string } | null> {
  const session = await customerSession();
  if (!session) return null;
  const { data } = await db()
    .from("customers")
    .select("id, name, is_blocked, password_changed_at")
    .eq("id", session.id)
    .maybeSingle();
  if (!data || data.is_blocked) return null;
  if (data.password_changed_at && session.issuedAt < Math.floor(new Date(data.password_changed_at).getTime() / 1000)) {
    return null;
  }
  return { id: data.id, name: data.name ?? "" };
}
