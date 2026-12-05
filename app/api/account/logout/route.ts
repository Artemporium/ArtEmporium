import { endCustomerSession } from "@/lib/server/session";

export async function POST() {
  await endCustomerSession();
  return Response.json({ ok: true });
}
