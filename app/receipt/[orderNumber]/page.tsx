import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import OrderReceipt from "@/app/components/OrderReceipt";
import { getSettings } from "@/lib/server/catalog";
import { activeCustomer } from "@/lib/server/customer";
import { toOrder } from "@/lib/server/mappers";
import { db } from "@/lib/server/supabase";
import PrintButton from "./PrintButton";

export const metadata: Metadata = {
  title: "Order Receipt | Art Emporium",
  robots: { index: false },
};

/** A customer's receipt for one of their own orders, ready to print or save as PDF. */
export default function ReceiptPage({ params }: PageProps<"/receipt/[orderNumber]">) {
  return (
    <main className="min-h-dvh bg-cream px-[clamp(0.75rem,3vw,2rem)] py-6 sm:py-10 print:bg-white print:p-0">
      <Suspense fallback={<div className="mx-auto h-[70vh] max-w-3xl animate-pulse rounded-2xl bg-sand" aria-label="Loading receipt" />}>
        <Receipt params={params} />
      </Suspense>
    </main>
  );
}

async function Receipt({ params }: { params: PageProps<"/receipt/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  const number = decodeURIComponent(orderNumber);
  const customer = await activeCustomer();
  if (!customer) redirect(`/account?next=${encodeURIComponent(`/receipt/${number}`)}`);

  const [{ data }, settings] = await Promise.all([
    db().from("orders").select("*").eq("order_number", number).eq("customer_id", customer.id).maybeSingle(),
    getSettings(),
  ]);
  if (!data) notFound();
  // Admin notes stay private.
  const order = { ...toOrder(data), adminNote: "" };

  return (
    <>
      <div className="mx-auto mb-4 flex max-w-3xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/account"
          className="inline-flex min-h-11 items-center rounded-md border border-line bg-white px-4 text-sm font-semibold hover:border-leather hover:text-leather"
        >
          My Orders
        </Link>
        <PrintButton />
      </div>
      <OrderReceipt order={order} store={settings.store} />
    </>
  );
}
