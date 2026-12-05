import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { adminCategories } from "@/lib/server/admin";
import { getStoreData } from "@/lib/server/catalog";
import { PageHeader, Skeleton } from "../../../_ui/ui";
import ProductForm from "../ProductForm";

export const metadata: Metadata = { title: "Add Product" };

export default function NewProductPage() {
  return (
    <>
      <Link href="/admin/products" className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline">
        All products
      </Link>
      <PageHeader title="Add Product" />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Form />
      </Suspense>
    </>
  );
}

async function Form() {
  const [categories, store] = await Promise.all([adminCategories(), getStoreData()]);
  return <ProductForm product={null} categories={categories} store={store} />;
}
