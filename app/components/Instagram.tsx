import Image from "next/image";
import { instagramImages, social } from "@/lib/data";
import { InstagramIcon } from "./Icons";

export default function Instagram() {
  return (
    <section aria-labelledby="insta-title" className="py-8 lg:py-10">
      <div className="container-site grid items-center gap-5 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-8">
        <div className="flex items-start gap-3">
          <InstagramIcon className="size-9 shrink-0 text-[#d62976]" strokeWidth={1.8} />
          <div>
            <h2 id="insta-title" className="font-serif text-h3 font-semibold">
              Follow Us on Instagram
            </h2>
            <a
              href={social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-leather"
            >
              @{social.instagramHandle}
            </a>
          </div>
        </div>

        {/* Full photos, no cut-off row: 2×2 on phones, 4 across on tablets, all 5 from laptop up. */}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {instagramImages.map((img, i) => (
            <li key={img.src} className={i >= 4 ? "hidden lg:block" : undefined}>
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden rounded-lg"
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
