import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { adminOrder, adminSettings } from "@/lib/server/admin";
import { env } from "@/lib/server/env";
import { Skeleton } from "../../../_ui/ui";
import OrderDetail from "./OrderDetail";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <>
      <Link href="/admin/orders" className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline print:hidden">
        All orders
      </Link>
      <Suspense fallback={<Skeleton rows={5} />}>
        <Order params={params} />
      </Suspense>
    </>
  );
}

async function Order({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [order, settings] = await Promise.all([adminOrder(id), adminSettings()]);
  if (!order) notFound();
  return <OrderDetail order={order} store={settings.store} shippingEnabled={env.shiprocketEnabled} />;
}
