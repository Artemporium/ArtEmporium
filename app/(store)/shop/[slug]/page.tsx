import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { categoryHref } from "@/lib/data";
import { getCatalog, getProductReviews } from "@/lib/server/catalog";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import ProductCard from "@/app/components/ProductCard";
import ProductDetail from "@/app/components/ProductDetail";
import Reviews from "./Reviews";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

async function findProduct(slug: string) {
  const { products, categories } = await getCatalog();
  const product = products.find((p) => p.slug === slug);
  return { product, products, category: categories.find((c) => c.slug === product?.category) };
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await findProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} | Art Emporium`,
    description: product.description.slice(0, 160),
  };
}

/** Shown while a product that was not prerendered (or was just updated) loads. */
function ProductSkeleton() {
  return (
    <main aria-busy="true">
      <div className="container-site py-5 lg:py-8">
        <div className="h-5 w-48 rounded bg-sand/60" />
        <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="aspect-square w-full rounded-xl bg-sand/60" />
          <div className="space-y-4">
            <div className="h-9 w-3/4 rounded bg-sand/60" />
            <div className="h-7 w-32 rounded bg-sand/60" />
            <div className="h-24 w-full rounded bg-sand/40" />
            <div className="h-11 w-full rounded-lg bg-sand/60" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/shop/[slug]">["params"] }) {
  const { slug } = await params;
  const { product, products, category } = await findProduct(slug);
  if (!product) notFound();

  const reviews = await getProductReviews(product.id);

  // Same category first, then the rest; four in total.
  const related = [
    ...products.filter((p) => p.slug !== product.slug && p.category === product.category),
    ...products.filter((p) => p.slug !== product.slug && p.category !== product.category),
  ].slice(0, 4);

  return (
    <main>
      <div className="container-site py-5 lg:py-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            ...(category ? [{ label: category.name, href: categoryHref(category.slug) }] : []),
            { label: product.name },
          ]}
        />
        <ProductDetail product={product} category={category} />
      </div>

      <Reviews
        productSlug={product.slug}
        productName={product.name}
        reviews={reviews}
        average={product.rating}
      />

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section-y">
          <div className="container-site">
            <h2 id="related-title" className="font-serif text-h2 font-semibold">
              You May Also Like
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
