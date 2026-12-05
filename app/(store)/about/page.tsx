import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { contact, mapsLink } from "@/lib/data";
import Breadcrumbs from "../components/Breadcrumbs";
import { BadgeIcon, HandsIcon, HideIcon, MapPinIcon, ShieldIcon } from "../components/Icons";

export const metadata: Metadata = {
  title: "About Us | Art Emporium",
  description:
    "Art Emporium makes handcrafted leather bags, totes, sling bags, diaries and travel goods in Udaipur, Rajasthan. Meet the craft behind every piece.",
};

// TODO: the story and process text is a general description written for the
// launch. Ask the owner to confirm it (and add the founding year, team size or
// anything else true and specific) before going live.

const values = [
  {
    icon: HideIcon,
    title: "Genuine Leather",
    text: "We work only with real leather, chosen for its feel, strength and the way it ages.",
  },
  {
    icon: HandsIcon,
    title: "Made by Hand",
    text: "Each piece is cut, stitched and finished by skilled artisans, not a production line.",
  },
  {
    icon: ShieldIcon,
    title: "Built to Last",
    text: "Strong stitching and solid hardware, so your bag is ready for years of daily use.",
  },
  {
    icon: BadgeIcon,
    title: "Proudly Local",
    text: "Designed and crafted in Udaipur, supporting the city's leather-working tradition.",
  },
];

const steps = [
  {
    title: "Choosing the leather",
    text: "Every hide is checked by hand for thickness, grain and colour before it is used.",
  },
  {
    title: "Cutting & shaping",
    text: "Patterns are traced and cut carefully to make the most of each hide's best areas.",
  },
  {
    title: "Hand stitching",
    text: "Panels are joined with strong waxed thread, with extra care at handles and corners.",
  },
  {
    title: "Finishing & checking",
    text: "Edges are smoothed and burnished, hardware is fitted, and each piece is inspected.",
  },
];

const collage = [
  { src: "/images/insta-1.png", alt: "Close-up of hand stitching on brown leather", position: "40% 50%" },
  { src: "/images/insta-3.png", alt: "A finished leather diary open on a desk", position: "50% 50%" },
  { src: "/images/insta-5.png", alt: "A leather sling bag hanging on a Rajasthani wall", position: "50% 40%" },
];

const eyebrow = "text-xs font-semibold tracking-[0.25em] text-gold-dark uppercase sm:text-sm";

export default function AboutPage() {
  return (
    <main>
      {/* Intro */}
      <section className="border-b border-line bg-sand/60">
        <div className="container-site grid items-center gap-8 py-8 lg:grid-cols-2 lg:gap-[clamp(2rem,4vw,5rem)] lg:py-14">
          <div>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
            <p className={`mt-6 ${eyebrow}`}>About Us</p>
            <h1 className="mt-2 max-w-[18ch] font-serif text-h1 font-semibold">
              Handcrafted in the City of Lakes
            </h1>
            <p className="mt-5 text-ink">
              Art Emporium is a leather goods studio in Udaipur, Rajasthan. We make bags, totes,
              sling bags, diaries and travel essentials that blend traditional craftsmanship with
              clean, modern design.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
              >
                Shop the Collection
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center rounded-md border-2 border-forest px-6 font-semibold text-forest hover:bg-forest hover:text-white"
              >
                Contact Us
              </Link>
            </div>
          </div>
          <Image
            src="/images/craft-artisan.png"
            alt="An artisan's hands stitching tan leather with waxed thread"
            width={1536}
            height={1024}
            sizes="(max-width: 1023px) 100vw, 50vw"
            loading="eager"
            fetchPriority="high"
            className="w-full rounded-xl"
          />
        </div>
      </section>

      {/* Story */}
      <section aria-labelledby="story-title" className="section-y bg-white">
        <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className={eyebrow}>Our Story</p>
            <h2 id="story-title" className="mt-2 font-serif text-h2 font-semibold">
              Made for people who value things that last
            </h2>
          </div>
          <div className="space-y-4 text-ink lg:col-span-7">
            <p>
              Udaipur has long been home to skilled craftspeople. Art Emporium grew out of that
              tradition, with a simple idea: make leather goods that look beautiful on day one and
              even better years later.
            </p>
            <p>
              We keep our designs simple and useful, choose leather that ages well, and let our
              artisans take the time each piece needs. The result is a bag or diary that feels
              personal, carries well and is made to be used every day.
            </p>
            <p>
              Whether you are buying for yourself or looking for a meaningful gift, every Art
              Emporium piece carries a little of Udaipur with it.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-title" className="section-y">
        <div className="container-site">
          <p className={eyebrow}>What We Stand For</p>
          <h2 id="values-title" className="mt-2 font-serif text-h2 font-semibold">
            Our Promise
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
            {values.map(({ icon: Icon, title, text }) => (
              <li key={title} className="h-full rounded-xl border border-line bg-white p-4 sm:p-6">
                <Icon className="size-10 text-leather sm:size-12" strokeWidth={1.3} />
                <h3 className="mt-4 text-base font-semibold sm:text-lg">{title}</h3>
                <p className="mt-1.5 text-sm text-muted sm:text-base">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section id="process" aria-labelledby="process-title" className="section-y scroll-mt-28 bg-white">
        <div className="container-site grid gap-8 lg:grid-cols-2 lg:gap-[clamp(2rem,4vw,5rem)]">
          {/* Collage: one tall photo + two stacked; stretches to the height of the steps */}
          <div className="grid aspect-[4/3] grid-cols-2 grid-rows-2 gap-3 sm:gap-4 lg:aspect-auto lg:min-h-[28rem]">
            {collage.map((img, i) => (
              <div key={img.src} className={`relative overflow-hidden rounded-xl bg-sand ${i === 0 ? "row-span-2" : ""}`}>
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  // The tall photo is cropped from a square, so it needs a wider source.
                  sizes={i === 0 ? "(max-width: 1023px) 75vw, 35vw" : "(max-width: 1023px) 50vw, 25vw"}
                  className="object-cover"
                  style={{ objectPosition: img.position }}
                />
              </div>
            ))}
          </div>
          <div>
            <p className={eyebrow}>Our Craft</p>
            <h2 id="process-title" className="mt-2 font-serif text-h2 font-semibold">
              How every piece is made
            </h2>
            <ol className="mt-6 space-y-5">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-forest font-serif text-lg font-semibold text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold sm:text-lg">{s.title}</h3>
                    <p className="mt-1 text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Udaipur */}
      <section aria-labelledby="visit-title" className="relative isolate overflow-hidden bg-forest text-white">
        <Image
          src="/images/footer-udaipur.png"
          alt=""
          width={1774}
          height={887}
          sizes="60vw"
          className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[min(90%,900px)] opacity-20"
        />
        <div className="container-site section-y">
          <p className="text-xs font-semibold tracking-[0.25em] text-gold uppercase sm:text-sm">Visit Us</p>
          <h2 id="visit-title" className="mt-2 max-w-[20ch] font-serif text-h2 font-semibold">
            Find us in the heart of Udaipur
          </h2>
          <p className="mt-4 flex max-w-[50ch] gap-3 text-white/90">
            <MapPinIcon className="mt-1 size-5 shrink-0 text-gold" />
            {contact.address}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center rounded-md bg-gold px-6 font-semibold text-forest hover:bg-[#ecd197]"
            >
              Get Directions
            </a>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center rounded-md border-2 border-white/80 px-6 font-semibold text-white hover:bg-white hover:text-forest"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
