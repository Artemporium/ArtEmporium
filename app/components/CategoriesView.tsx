import Image from "next/image";
import Link from "next/link";
import { categoryHref } from "@/lib/data";
import type { Category } from "@/lib/types";

/** The "Shop by Category" grid, also used by the admin preview. */
export default function CategoriesView({
  categories,
  title = "Shop by Category",
}: {
  categories: Category[];
  title?: string;
}) {
  if (categories.length === 0) return null;
  return (
    <section id="categories" aria-labelledby="categories-title" className="section-y pb-0!">
      <div className="container-site">
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          <span aria-hidden="true" className="h-px w-12 bg-line sm:w-28" />
          <h2 id="categories-title" className="text-center font-serif text-h2 font-semibold">
            {title}
          </h2>
          <span aria-hidden="true" className="h-px w-12 bg-line sm:w-28" />
        </div>

        {/* Mobile/tablet: 2 columns (odd last tile spans both). Laptop+: 4 columns. */}
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-10 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
          {categories.map((c, i) => {
            const lastOdd = categories.length % 2 === 1 && i === categories.length - 1;
            return (
              <li key={c.slug} className={lastOdd ? "col-span-2 lg:col-span-1" : ""}>
                <Link
                  href={categoryHref(c.slug)}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-[#f3eee6] shadow-sm transition-shadow hover:shadow-md"
                >
                  <div
                    className={`relative w-full ${lastOdd ? "aspect-[2/1] lg:aspect-square" : "aspect-square"}`}
                  >
                    {c.image && (
                    <Image
                      src={c.image}
                      alt={c.name}
                      fill
                      sizes={
                        lastOdd
                          ? "(max-width: 1023px) 100vw, 25vw"
                          : "(max-width: 1023px) 50vw, 25vw"
                      }
                      className="object-contain transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105"
                    />
                    )}
                  </div>
                  <span className="flex min-h-12 items-center justify-center gap-2 px-2 pb-3 text-sm font-semibold sm:text-base">
                    {c.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
