import Image from "next/image";
import type { HomeContent } from "@/lib/content";
import type { StoreSettings } from "@/lib/types";
import { InstagramIcon } from "./Icons";

/** Instagram strip. Hidden until an Instagram link is set in Settings. */
export default function Instagram({ store, content }: { store: StoreSettings; content: HomeContent["instagram"] }) {
  if (!store.instagram || content.photos.length === 0) return null;
  const photos = content.photos.slice(0, 5);
  return (
    <section aria-labelledby="insta-title" className="py-8 lg:py-10">
      <div className="container-site grid items-center gap-5 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-8">
        <div className="flex items-start gap-3">
          <InstagramIcon className="size-9 shrink-0 text-[#d62976]" strokeWidth={1.8} />
          <div>
            <h2 id="insta-title" className="font-serif text-h3 font-semibold">
              {content.title}
            </h2>
            {store.instagramHandle && (
              <a
                href={store.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-leather"
              >
                @{store.instagramHandle}
              </a>
            )}
          </div>
        </div>

        {/* Square tiles: 2×2 on phones, 4 across on tablets, up to 5 from laptop up. */}
        <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-4 ${photos.length >= 5 ? "lg:grid-cols-5" : ""}`}>
          {photos.map((img, i) => (
            <li key={`${img.src}-${i}`} className={i >= 4 ? "hidden lg:block" : undefined}>
              <a
                href={store.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={img.alt || "Open our Instagram"}
                className="group relative block aspect-square overflow-hidden rounded-lg bg-sand"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 25vw, 15vw"
                  className="object-cover transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
