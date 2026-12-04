import Image from "next/image";
import Link from "next/link";
import { BadgeIcon, HideIcon, LeafIcon } from "./Icons";

const points = [
  { icon: HideIcon, title: "Handcrafted in Udaipur", text: "Rooted in traditional craftsmanship" },
  { icon: LeafIcon, title: "Sustainable Choice", text: "Long-lasting & eco-friendly" },
  { icon: BadgeIcon, title: "Made in India", text: "Proudly crafted in Rajasthan" },
];

export default function Craft() {
  return (
    <section id="craft" aria-labelledby="craft-title" className="bg-white">
      <div className="container-site grid items-center gap-6 py-[clamp(1.75rem,3vw,3.5rem)] lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6 xl:col-span-5">
          <Image
            src="/images/craft-artisan.png"
            alt="An artisan's hands stitching tan leather with waxed thread"
            width={1536}
            height={1024}
            sizes="(max-width: 1023px) 100vw, 42vw"
            className="w-full rounded-xl"
          />
        </div>

        <div className="lg:col-span-6 xl:col-span-4">
          <p className="text-xs font-semibold tracking-[0.25em] text-gold-dark sm:text-sm">
            OUR CRAFT
          </p>
          <h2 id="craft-title" className="mt-2 font-serif text-h2 font-semibold">
            The Art Behind Art Emporium
          </h2>
          <p className="mt-4 text-base text-ink">
            Based in Udaipur, Rajasthan, we create premium leather products with
            traditional craftsmanship and modern designs, made for people who
            value quality, style and durability.
          </p>
          <Link
            href="/about"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark"
          >
            Know More About Us
          </Link>
        </div>

        <ul className="grid gap-5 sm:grid-cols-3 lg:col-span-12 xl:col-span-3 xl:grid-cols-1 xl:border-l xl:border-line xl:py-4 xl:pl-8">
          {points.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <Icon className="size-9 shrink-0 text-ink" strokeWidth={1.3} />
              <div>
                <p className="text-sm font-semibold leading-snug sm:text-base">{title}</p>
                <p className="text-xs leading-snug text-muted sm:text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
