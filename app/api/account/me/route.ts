import { customerId } from "@/lib/server/session";
import { db } from "@/lib/server/supabase";

// The logged-in customer (or null), for the account and checkout pages.
export async function GET() {
  const id = await customerId();
  if (!id) return Response.json({ customer: null });
  const { data } = await db()
    .from("customers")
    .select("id, name, email, phone, address, is_blocked")
    .eq("id", id)
    .maybeSingle();
  if (!data || data.is_blocked) return Response.json({ customer: null });
  return Response.json({
    customer: { id: data.id, name: data.name, email: data.email, phone: data.phone, address: data.address },
  });
}
