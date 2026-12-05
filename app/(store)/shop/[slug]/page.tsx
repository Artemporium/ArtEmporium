import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  categoryHref,
  discountPercent,
  formatINR,
  getCategory,
  getProduct,
  products,
} from "@/lib/data";
import Breadcrumbs from "../../components/Breadcrumbs";
import { CheckIcon, GiftIcon, HandsIcon, HideIcon } from "../../components/Icons";
import ProductCard from "../../components/ProductCard";
import ProductActions from "./ProductActions";
import ProductGallery from "./ProductGallery";
import Reviews from "./Reviews";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} | Art Emporium`,
    description: product.description,
  };
}

const promises = [
  { icon: HandsIcon, label: "Handcrafted in Udaipur" },
  { icon: HideIcon, label: "Genuine leather" },
  { icon: GiftIcon, label: "Perfect for gifting" },
];

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const off = discountPercent(product.price, product.mrp);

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

        <div className="mt-5 grid items-start gap-8 lg:mt-8 lg:grid-cols-2 lg:gap-[clamp(2rem,4vw,5rem)]">
          <ProductGallery slug={product.slug} images={product.images} name={product.name} />

          <div className="lg:sticky lg:top-32">
            {category && (
              <Link
                href={categoryHref(category.slug)}
                className="text-xs font-semibold tracking-[0.2em] text-gold-dark uppercase hover:underline sm:text-sm"
              >
                {category.name}
              </Link>
            )}
            <h1 className="mt-2 font-serif text-h2 font-semibold">{product.name}</h1>

            {product.isNew && (
              <span className="mt-3 inline-block rounded bg-sand px-2 py-0.5 text-xs font-semibold text-leather">
                New arrival
              </span>
            )}

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[clamp(1.75rem,1.5rem+1vw,2.5rem)] font-bold tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-lg text-muted line-through tabular-nums">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="rounded bg-[#dcebd9] px-2 py-0.5 text-sm font-semibold text-forest">
                    {off}% OFF
                  </span>
                </>
              )}
            </div>

            <div className="mt-7 border-t border-line pt-6">
              <ProductActions product={product} />
            </div>

            {/* Description and highlights below the buttons, so the buttons show without scrolling */}
            <div className="mt-7 border-t border-line pt-6">
              <p className="text-ink">{product.description}</p>

              <ul className="mt-5 space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <CheckIcon className="mt-1 size-5 shrink-0 text-forest" strokeWidth={2} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="mt-7 grid grid-cols-3 gap-3 rounded-xl border border-line bg-white p-4">
              {promises.map(({ icon: Icon, label }) => (
                <li key={label} className="flex flex-col items-center gap-2 text-center text-xs font-medium sm:text-sm">
                  <Icon className="size-8 text-leather" strokeWidth={1.3} />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Reviews productSlug={product.slug} productName={product.name} />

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
    </main>
  );
}
