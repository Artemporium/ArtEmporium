import type { Metadata } from "next";
import { Suspense } from "react";
import { adminCoupons } from "@/lib/server/admin";
import { getStoreData } from "@/lib/server/catalog";
import { PageHeader, Skeleton } from "../../_ui/ui";
import CouponsManager from "./CouponsManager";

export const metadata: Metadata = { title: "Coupons" };

export default function CouponsPage() {
  return (
    <>
      <PageHeader title="Coupons" description="Discount codes customers can apply at checkout." />
      <Suspense fallback={<Skeleton rows={5} />}>
        <Coupons />
      </Suspense>
    </>
  );
}

async function Coupons() {
  const [coupons, store] = await Promise.all([adminCoupons(), getStoreData()]);
  return <CouponsManager coupons={coupons} store={store} />;
}
