import type { Metadata } from "next";
import { Suspense } from "react";
import { getStoreData } from "@/lib/server/catalog";
import { getNotificationSettings } from "@/lib/server/notifications";
import { requireAdmin } from "@/lib/server/session";
import { PageHeader, Skeleton } from "../../_ui/ui";
import SettingsForm from "./SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Contact details, social links, delivery charges and order emails." />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  await requireAdmin();
  const [data, notifications] = await Promise.all([getStoreData(), getNotificationSettings()]);
  return <SettingsForm data={data} notifications={notifications} />;
}
