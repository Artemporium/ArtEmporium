import { toOrder } from "@/lib/server/mappers";
import { activeCustomer } from "@/lib/server/customer";
import { db } from "@/lib/server/supabase";

// The logged-in customer's orders, newest first.
export async function GET() {
  const id = (await activeCustomer())?.id;
  if (!id) return Response.json({ error: "Please log in." }, { status: 401 });
  const { data, error } = await db()
    .from("orders")
    .select("*")
    .eq("customer_id", id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return Response.json({ error: "Could not load your orders." }, { status: 500 });
  // Admin notes stay private.
  return Response.json({ orders: (data ?? []).map((r) => ({ ...toOrder(r), adminNote: "" })) });
}
