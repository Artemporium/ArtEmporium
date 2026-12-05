import type { Metadata } from "next";
import { Suspense } from "react";
import { adminCategories } from "@/lib/server/admin";
import { getStoreData } from "@/lib/server/catalog";
import { PageHeader, Skeleton } from "../../_ui/ui";
import CategoriesManager from "./CategoriesManager";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader title="Categories" description="Shown on the home page, in the Shop menu and as shop filters." />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Categories />
      </Suspense>
    </>
  );
}

async function Categories() {
  const [categories, store] = await Promise.all([adminCategories(), getStoreData()]);
  return <CategoriesManager categories={categories} store={store} />;
}
