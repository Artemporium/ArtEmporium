import type { Metadata } from "next";
import { Suspense } from "react";
import { DEFAULT_FILTERS, ShopFromUrl, ShopView } from "./ShopView";

export const metadata: Metadata = {
  title: "Shop | Art Emporium",
  description:
    "Shop handcrafted leather bags, totes, sling bags, diaries and duffle bags from Udaipur, Rajasthan.",
};

export default function ShopPage() {
  return (
    <main>
      {/* The static shell shows all products; filters from the URL apply once it loads. */}
      <Suspense fallback={<ShopView filters={DEFAULT_FILTERS} />}>
        <ShopFromUrl />
      </Suspense>
    </main>
  );
}
