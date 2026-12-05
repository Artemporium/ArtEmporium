import { Suspense } from "react";
import { adminBadges } from "@/lib/server/admin";
import AdminNav from "../_ui/AdminNav";
import { ToastProvider } from "../_ui/Toast";

async function NavWithBadges() {
  const badges = await adminBadges();
  return <AdminNav badges={badges} />;
}

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <ToastProvider>
      <div className="min-h-dvh bg-cream text-ink lg:grid lg:grid-cols-[auto_minmax(0,1fr)] print:block print:bg-white">
        <Suspense
          fallback={
            <>
              <div aria-hidden="true" className="sticky top-0 hidden h-dvh w-64 bg-forest-dark lg:block print:hidden" />
              <div aria-hidden="true" className="sticky top-0 z-40 h-16 bg-forest-dark lg:hidden print:hidden" />
            </>
          }
        >
          <NavWithBadges />
        </Suspense>
        <main className="min-w-0 px-[clamp(1rem,3vw,2.5rem)] py-5 lg:py-8 print:p-0">
          <div className="mx-auto w-full max-w-[1800px]">{children}</div>
        </main>
      </div>
    </ToastProvider>
  );
}
