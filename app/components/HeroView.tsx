"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { HeroSlide } from "@/lib/types";

const AUTOPLAY_MS = 6000;

// Photos are uploaded at these shapes (see the admin Hero page):
// desktop 16:9, phone 3:4.
const DESKTOP = { width: 1600, height: 900 };
const MOBILE = { width: 1080, height: 1440 };

function SlideImage({ slide, first }: { slide: HeroSlide; first: boolean }) {
  const common = { alt: slide.imageAlt, sizes: "(min-width: 1024px) 90vw, 100vw" };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: slide.imageDesktop, ...DESKTOP });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: slide.imageMobile || slide.imageDesktop, ...(slide.imageMobile ? MOBILE : DESKTOP) });

  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={desktop} width={DESKTOP.width} height={DESKTOP.height} />
      <img
        {...rest}
        srcSet={mobile}
        alt={slide.imageAlt}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : "auto"}
        className="w-full object-contain lg:h-full lg:object-cover lg:object-right"
      />
    </picture>
  );
}

/** The home page hero. One slide shows on its own; more become a slow carousel. */
export default function HeroView({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const active = Math.min(index, Math.max(0, count - 1));
  const slide = slides[active];

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [active, count, paused]);

  if (!slide) return null;

  return (
    <section
      id="top"
      aria-roledescription={count > 1 ? "carousel" : undefined}
      aria-label={count > 1 ? "Highlights" : undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate overflow-hidden bg-forest text-white lg:flex lg:min-h-[clamp(480px,40vw,820px)] lg:items-center"
    >
      {/* Text */}
      <div key={`text-${slide.id}`} className="container-site relative z-10 pt-10 pb-4 sm:pt-14 lg:py-12 motion-safe:animate-[fade_600ms_ease-out]">
        <div className="max-w-[34rem] lg:max-w-[30rem] xl:max-w-[34rem] 3xl:max-w-[40rem]">
          {slide.eyebrow && (
            <p className="text-xs font-semibold tracking-[0.25em] text-gold uppercase sm:text-sm">{slide.eyebrow}</p>
          )}
          <h1 className="mt-4 font-serif text-h1 font-medium lg:text-[3.25rem] xl:text-h1">{slide.title}</h1>
          <span
            aria-hidden="true"
            className="mt-5 block h-0.5 w-40 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent sm:w-56"
          />
          {slide.subtitle && <p className="mt-5 text-base text-white/90 sm:text-lg">{slide.subtitle}</p>}
          {slide.buttonLabel && slide.buttonHref && (
            <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
              <Link
                href={slide.buttonHref}
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-gold px-[1.4em] text-base font-semibold text-forest transition-colors hover:bg-[#ecd197]"
              >
                {slide.buttonLabel}
              </Link>
            </div>
          )}

          {count > 1 && (
            <div className="mt-8 flex gap-1" role="group" aria-label="Choose a slide">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1} of ${count}`}
                  aria-current={i === active}
                  className="grid size-11 place-items-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      i === active ? "w-8 bg-gold" : "w-4 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Image: portrait crop on phones, wide crop from 640px.
          Below 1024px it sits under the text; from 1024px it fills the right side. */}
      <div
        key={`img-${slide.id}`}
        className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:aspect-[16/9] lg:max-w-[70%] motion-safe:animate-[fade_600ms_ease-out]"
      >
        <SlideImage slide={slide} first={active === 0} />
        {/* Blend the image's edge into the green background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-forest to-transparent lg:inset-y-0 lg:left-0 lg:right-auto lg:h-full lg:w-1/2 lg:bg-gradient-to-r"
        />
      </div>
    </section>
  );
}
