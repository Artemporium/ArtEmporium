import { after } from "next/server";
import { activeCustomer } from "@/lib/server/customer";
import { sweepStalePending } from "@/lib/server/onlineOrders";
import { db } from "@/lib/server/supabase";

// The logged-in customer (or null), for the account and checkout pages.
export async function GET(request: Request) {
  // Online orders left unpaid give their stock back (checked on every account/checkout visit).
  const origin = new URL(request.url).origin;
  after(() => sweepStalePending(origin));
  const account = await activeCustomer();
  if (!account) return Response.json({ customer: null });
  const { data } = await db()
    .from("customers")
    .select("id, name, email, phone, address")
    .eq("id", account.id)
    .maybeSingle();
  if (!data) return Response.json({ customer: null });
  return Response.json({
    customer: { id: data.id, name: data.name, email: data.email, phone: data.phone, address: data.address },
  });
}
