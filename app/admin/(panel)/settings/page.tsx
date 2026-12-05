import type { Metadata } from "next";
import { Suspense } from "react";
import { getStoreData } from "@/lib/server/catalog";
import { requireAdmin } from "@/lib/server/session";
import { PageHeader, Skeleton } from "../../_ui/ui";
import SettingsForm from "./SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Contact details, social links and delivery charges." />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  await requireAdmin();
  const data = await getStoreData();
  return <SettingsForm data={data} />;
}
