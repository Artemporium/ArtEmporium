import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountFromUrl, AccountView } from "./AccountView";

export const metadata: Metadata = {
  title: "My Account | Art Emporium",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <main>
      <Suspense fallback={<AccountView next={null} />}>
        <AccountFromUrl />
      </Suspense>
    </main>
  );
}
