import type { Metadata } from "next";
import { Suspense } from "react";
import { adminInquiries } from "@/lib/server/admin";
import { PageHeader, Skeleton } from "../../_ui/ui";
import InquiriesManager from "./InquiriesManager";

export const metadata: Metadata = { title: "Inquiries" };

export default function InquiriesPage() {
  return (
    <>
      <PageHeader title="Inquiries" description="Messages from the Contact page." />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Inquiries />
      </Suspense>
    </>
  );
}

async function Inquiries() {
  return <InquiriesManager inquiries={await adminInquiries()} />;
}
