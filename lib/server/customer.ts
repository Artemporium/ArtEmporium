import { customerId } from "./session";
import { db } from "./supabase";

/** The logged-in customer, if the account still exists and is not blocked. */
export async function activeCustomer(): Promise<{ id: string; name: string } | null> {
  const id = await customerId();
  if (!id) return null;
  const { data } = await db().from("customers").select("id, name, is_blocked").eq("id", id).maybeSingle();
  if (!data || data.is_blocked) return null;
  return { id: data.id, name: data.name ?? "" };
}
