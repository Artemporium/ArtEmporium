import type { Metadata } from "next";
import { Suspense } from "react";
import { adminReviews } from "@/lib/server/admin";
import { PageHeader, Skeleton } from "../../_ui/ui";
import ReviewsManager from "./ReviewsManager";

export const metadata: Metadata = { title: "Reviews" };

export default function ReviewsPage() {
  return (
    <>
      <PageHeader
        title="Reviews"
        description="New reviews appear on the product page only after you approve them. Turn on “On home page” to show one in the home page testimonials."
      />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Reviews />
      </Suspense>
    </>
  );
}

async function Reviews() {
  return <ReviewsManager reviews={await adminReviews()} />;
}
