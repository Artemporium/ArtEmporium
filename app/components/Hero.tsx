import { getImageProps } from "next/image";
import Link from "next/link";

export default function Hero() {
  const common = {
    alt: "Handcrafted brown leather duffle bag, tote, sling bag and diary on a marble stand",
    sizes: "(min-width: 1024px) 90vw, 100vw",
  };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: "/images/hero-desktop.png", width: 1672, height: 941 });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: "/images/hero-mobile.png", width: 1086, height: 1448 });

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden bg-forest text-white lg:flex lg:min-h-[clamp(480px,40vw,820px)] lg:items-center"
    >
      {/* Text */}
      <div className="container-site relative z-10 pt-10 pb-4 sm:pt-14 lg:py-12">
        <div className="max-w-[34rem] lg:max-w-[30rem] xl:max-w-[34rem] 3xl:max-w-[40rem]">
          <p className="text-xs font-semibold tracking-[0.25em] text-gold sm:text-sm">
            HANDCRAFTED LEATHER GOODS
          </p>
          <h1 className="mt-4 font-serif text-h1 font-medium lg:text-[3.25rem] xl:text-h1">
            Timeless Leather For Everyday Life
          </h1>
          <span
            aria-hidden="true"
            className="mt-5 block h-0.5 w-40 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent sm:w-56"
          />
          <p className="mt-5 text-base text-white/90 sm:text-lg">
            Premium leather bags, diaries and travel essentials — handcrafted
            with care, designed for style, and built to last.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center gap-2 rounded-md bg-gold px-[1.4em] text-base font-semibold text-forest transition-colors hover:bg-[#ecd197]"
            >
              Shop Collection
            </Link>
          </div>
        </div>
      </div>

      {/* Image: portrait crop on phones, wide crop from 640px.
          Below 1024px it sits under the text; from 1024px it fills the right side. */}
      <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:aspect-[1672/941] lg:max-w-[70%]">
        <picture>
          <source media="(min-width: 640px)" srcSet={desktop} width={1672} height={941} />
          <img
            {...rest}
            srcSet={mobile}
            alt={common.alt}
            loading="eager"
            fetchPriority="high"
            className="w-full object-contain lg:h-full lg:object-cover lg:object-right"
          />
        </picture>
        {/* Blend the image's edge into the green background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-forest to-transparent lg:inset-y-0 lg:left-0 lg:right-auto lg:h-full lg:w-1/2 lg:bg-gradient-to-r"
        />
      </div>
    </section>
  );
}
