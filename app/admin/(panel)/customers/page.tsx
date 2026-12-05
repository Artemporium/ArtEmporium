import type { Metadata } from "next";
import { Suspense } from "react";
import { adminCustomers } from "@/lib/server/admin";
import { PageHeader, Skeleton } from "../../_ui/ui";
import CustomersList from "./CustomersList";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return (
    <>
      <PageHeader title="Customers" description="People who created an account on the shop." />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Customers />
      </Suspense>
    </>
  );
}

async function Customers() {
  return <CustomersList customers={await adminCustomers()} />;
}
