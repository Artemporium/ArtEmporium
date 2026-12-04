import Link from "next/link";
import { products } from "@/lib/data";
import ProductCard from "./ProductCard";

export default function FeaturedCollection() {
  return (
    <section id="featured" aria-labelledby="featured-title" className="section-y">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="featured-title" className="font-serif text-h2 font-semibold">
            Featured Collection
          </h2>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-md border-2 border-forest bg-white px-5 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-white sm:text-base"
          >
            View All Products
          </Link>
        </div>

        {/* 4 products: 2 columns on mobile/tablet, 4 from laptop up */}
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
          {products.filter((p) => p.featured).map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
