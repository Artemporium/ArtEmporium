import Link from "next/link";
import type { HomeContent } from "@/lib/content";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

/** Featured products on the home page (the ones marked Featured in the admin). */
export default function FeaturedView({ products, content }: { products: Product[]; content: HomeContent["featured"] }) {
  const featured = products.filter((p) => p.featured).slice(0, 8);
  if (featured.length === 0) return null;
  return (
    <section id="featured" aria-labelledby="featured-title" className="section-y">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="featured-title" className="font-serif text-h2 font-semibold">
            {content.title}
          </h2>
          {content.buttonLabel && (
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-md border-2 border-forest bg-white px-5 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-white sm:text-base"
            >
              {content.buttonLabel}
            </Link>
          )}
        </div>

        {/* Featured products: 2 columns on mobile/tablet, 4 from laptop up */}
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
          {featured.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
