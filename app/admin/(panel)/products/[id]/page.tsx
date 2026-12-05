import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { adminCategories, adminProduct } from "@/lib/server/admin";
import { getStoreData } from "@/lib/server/catalog";
import { Skeleton } from "../../../_ui/ui";
import ProductForm from "../ProductForm";

export const metadata: Metadata = { title: "Edit Product" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <>
      <Link href="/admin/products" className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline">
        All products
      </Link>
      <Suspense fallback={<Skeleton rows={6} />}>
        <Form params={params} />
      </Suspense>
    </>
  );
}

async function Form({ params }: { params: PageProps<"/admin/products/[id]">["params"] }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [product, categories, store] = await Promise.all([adminProduct(id), adminCategories(), getStoreData()]);
  if (!product) notFound();
  return (
    <>
      <h1 className="mb-5 font-serif text-h3 font-semibold lg:mb-7">{product.name}</h1>
      <ProductForm key={product.id} product={product} categories={categories} store={store} />
    </>
  );
}
