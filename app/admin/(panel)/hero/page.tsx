import type { Metadata } from "next";
import { Suspense } from "react";
import { adminHeroSlides } from "@/lib/server/admin";
import { getStoreData } from "@/lib/server/catalog";
import { PageHeader, Skeleton } from "../../_ui/ui";
import HeroManager from "./HeroManager";

export const metadata: Metadata = { title: "Hero Slides" };

export default function HeroPage() {
  return (
    <>
      <PageHeader
        title="Hero Slides"
        description="The big banner at the top of the home page. With more than one slide it changes every few seconds."
      />
      <Suspense fallback={<Skeleton rows={4} />}>
        <Hero />
      </Suspense>
    </>
  );
}

async function Hero() {
  const [slides, store] = await Promise.all([adminHeroSlides(), getStoreData()]);
  return <HeroManager slides={slides} store={store} />;
}
