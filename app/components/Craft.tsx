import Image from "next/image";
import Link from "next/link";
import type { HomeContent } from "@/lib/content";
import ContentIcon from "./ContentIcon";

export default function Craft({ content }: { content: HomeContent["craft"] }) {
  return (
    <section id="craft" aria-labelledby="craft-title" className="bg-white">
      <div className="container-site grid items-center gap-6 py-[clamp(1.75rem,3vw,3.5rem)] lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6 xl:col-span-5">
          {/* Shown whole at its own shape, never cropped. */}
          <Image
            src={content.image.src}
            alt={content.image.alt}
            width={1536}
            height={1024}
            sizes="(max-width: 1023px) 100vw, 42vw"
            className="h-auto w-full rounded-xl"
          />
        </div>

        <div className={content.points.length ? "lg:col-span-6 xl:col-span-4" : "lg:col-span-6 xl:col-span-7"}>
          {content.eyebrow && (
            <p className="text-xs font-semibold tracking-[0.25em] text-gold-dark uppercase sm:text-sm">{content.eyebrow}</p>
          )}
          <h2 id="craft-title" className="mt-2 font-serif text-h2 font-semibold">
            {content.title}
          </h2>
          <p className="mt-4 whitespace-pre-line text-base text-ink">{content.text}</p>
          {content.buttonLabel && (
            <Link
              href="/about"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark"
            >
              {content.buttonLabel}
            </Link>
          )}
        </div>

        {content.points.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-3 lg:col-span-12 xl:col-span-3 xl:grid-cols-1 xl:border-l xl:border-line xl:py-4 xl:pl-8">
            {content.points.map(({ icon, title, text }, i) => (
              <li key={i} className="flex items-start gap-3">
                <ContentIcon name={icon} className="size-9 shrink-0 text-ink" strokeWidth={1.3} />
                <div>
                  <p className="text-sm font-semibold leading-snug sm:text-base">{title}</p>
                  {text && <p className="text-xs leading-snug text-muted sm:text-sm">{text}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
