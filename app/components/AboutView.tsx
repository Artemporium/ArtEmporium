import Image from "next/image";
import Link from "next/link";
import type { AboutContent } from "@/lib/content";
import { mapsLink } from "@/lib/data";
import type { StoreSettings } from "@/lib/types";
import Breadcrumbs from "./Breadcrumbs";
import ContentIcon from "./ContentIcon";
import { MapPinIcon } from "./Icons";

const eyebrow = "text-xs font-semibold tracking-[0.25em] text-gold-dark uppercase sm:text-sm";

/** The About page, from the text and photos set in the admin (Pages, About). Also used by the preview. */
export default function AboutView({ content, store }: { content: AboutContent; store: StoreSettings }) {
  const { intro, story, values, process, visit } = content;
  const photos = process.photos;
  return (
    <main>
      {/* Intro */}
      <section className="border-b border-line bg-sand/60">
        <div className="container-site grid items-center gap-8 py-8 lg:grid-cols-2 lg:gap-[clamp(2rem,4vw,5rem)] lg:py-14">
          <div>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
            {intro.eyebrow && <p className={`mt-6 ${eyebrow}`}>{intro.eyebrow}</p>}
            <h1 className="mt-2 max-w-[18ch] font-serif text-h1 font-semibold text-balance">{intro.title}</h1>
            {intro.text && <p className="mt-5 whitespace-pre-line text-ink">{intro.text}</p>}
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
          {/* Shown whole at its own shape, never cropped. */}
          <Image
            src={intro.image.src}
            alt={intro.image.alt}
            width={1536}
            height={1024}
            sizes="(max-width: 1023px) 100vw, 50vw"
            loading="eager"
            fetchPriority="high"
            className="h-auto w-full rounded-xl"
          />
        </div>
      </section>

      {story.show && story.paragraphs.length > 0 && (
        <section aria-labelledby="story-title" className="section-y bg-white">
          <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              {story.eyebrow && <p className={eyebrow}>{story.eyebrow}</p>}
              <h2 id="story-title" className="mt-2 font-serif text-h2 font-semibold">
                {story.title}
              </h2>
            </div>
            <div className="space-y-4 text-ink lg:col-span-7">
              {story.paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>
      )}

      {values.show && values.items.length > 0 && (
        <section aria-labelledby="values-title" className="section-y">
          <div className="container-site">
            {values.eyebrow && <p className={eyebrow}>{values.eyebrow}</p>}
            <h2 id="values-title" className="mt-2 font-serif text-h2 font-semibold">
              {values.title}
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
              {values.items.map(({ icon, title, text }, i) => (
                <li
                  key={i}
                  className={`h-full rounded-xl border border-line bg-white p-4 sm:p-6 ${values.items.length % 2 === 1 && i === values.items.length - 1 ? "col-span-2 lg:col-span-1" : ""}`}
                >
                  <ContentIcon name={icon} className="size-10 text-leather sm:size-12" strokeWidth={1.3} />
                  <h3 className="mt-4 text-base font-semibold sm:text-lg">{title}</h3>
                  {text && <p className="mt-1.5 text-sm text-muted sm:text-base">{text}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {process.show && process.steps.length > 0 && (
        <section id="process" aria-labelledby="process-title" className="section-y scroll-mt-28 bg-white">
          <div className={`container-site grid gap-8 ${photos.length ? "lg:grid-cols-2 lg:gap-[clamp(2rem,4vw,5rem)]" : ""}`}>
            {photos.length > 0 && (
              // Collage: one tall photo + two stacked (or fewer, side by side); stretches to the height of the steps.
              <div
                className={`grid aspect-[4/3] gap-3 sm:gap-4 lg:aspect-auto lg:min-h-[28rem] ${photos.length === 3 ? "grid-cols-2 grid-rows-2" : photos.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}
              >
                {photos.map((img, i) => (
                  <div
                    key={`${img.src}-${i}`}
                    className={`relative overflow-hidden rounded-xl bg-sand ${photos.length === 3 && i === 0 ? "row-span-2" : ""}`}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes={i === 0 ? "(max-width: 1023px) 75vw, 35vw" : "(max-width: 1023px) 50vw, 25vw"}
                      className="object-cover object-center"
                    />
                  </div>
                ))}
              </div>
            )}
            <div>
              {process.eyebrow && <p className={eyebrow}>{process.eyebrow}</p>}
              <h2 id="process-title" className="mt-2 font-serif text-h2 font-semibold">
                {process.title}
              </h2>
              <ol className="mt-6 space-y-5">
                {process.steps.map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-forest font-serif text-lg font-semibold text-gold">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold sm:text-lg">{s.title}</h3>
                      {s.text && <p className="mt-1 text-muted">{s.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      {visit.show && store.address && (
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
            {visit.eyebrow && (
              <p className="text-xs font-semibold tracking-[0.25em] text-gold uppercase sm:text-sm">{visit.eyebrow}</p>
            )}
            <h2 id="visit-title" className="mt-2 max-w-[20ch] font-serif text-h2 font-semibold">
              {visit.title}
            </h2>
            <p className="mt-4 flex max-w-[50ch] gap-3 text-white/90">
              <MapPinIcon className="mt-1 size-5 shrink-0 text-gold" />
              {store.address}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={mapsLink(store.address)}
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
      )}
    </main>
  );
}
