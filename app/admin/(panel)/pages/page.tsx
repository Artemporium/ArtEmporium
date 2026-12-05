import type { Metadata } from "next";
import { Suspense } from "react";
import { getHeroSlides, getPageContent, getStoreData, getTestimonials } from "@/lib/server/catalog";
import { requireAdmin } from "@/lib/server/session";
import { PageHeader, Skeleton } from "../../_ui/ui";
import PagesEditor from "./PagesEditor";

export const metadata: Metadata = { title: "Pages" };

export default function PagesPage() {
  return (
    <>
      <PageHeader
        title="Pages"
        description="Text, photos and sections of the Home, About and Contact pages, with a live preview."
      />
      <Suspense fallback={<Skeleton rows={8} />}>
        <Editor />
      </Suspense>
    </>
  );
}

async function Editor() {
  await requireAdmin();
  const [content, data, slides, testimonials] = await Promise.all([
    getPageContent(),
    getStoreData(),
    getHeroSlides(),
    getTestimonials(),
  ]);
  return <PagesEditor initial={content} data={data} slides={slides} testimonials={testimonials} />;
}
