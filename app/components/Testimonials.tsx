"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { testimonials } from "@/lib/data";
import { ChevronLeftIcon, ChevronRightIcon, StarIcon } from "./Icons";

const AUTOPLAY_MS = 5000;
/** After someone touches or scrolls the carousel, wait this long before moving again. */
const RESUME_AFTER_MS = 8000;

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function Testimonials() {
  const track = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const holdUntil = useRef(0);

  // Width of one card plus the gap: one "step" of the carousel.
  const step = () => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return 0;
    return card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
  };

  const measure = useCallback(() => {
    const el = track.current;
    const s = step();
    if (!el || !s) return;
    const perView = Math.max(1, Math.round((el.clientWidth + 1) / s));
    setPages(Math.max(1, testimonials.length - perView + 1));
    setPage(Math.round(el.scrollLeft / s));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => setReduceMotion(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    // Only rotate while the section is actually on screen.
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.5 });
    if (track.current) io.observe(track.current);
    return () => {
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", onMq);
      io.disconnect();
    };
  }, [measure]);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * step(), behavior: reduceMotion ? "auto" : "smooth" });
  };

  const hold = () => {
    holdUntil.current = Date.now() + RESUME_AFTER_MS;
  };

  // Auto-advance, looping back to the first card at the end.
  const paused = hovered || focused || !onScreen || reduceMotion || pages <= 1;
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      if (Date.now() < holdUntil.current) return;
      const el = track.current;
      const s = step();
      if (!el || !s) return;
      const current = Math.round(el.scrollLeft / s);
      el.scrollTo({ left: (current + 1 >= pages ? 0 : current + 1) * s, behavior: "smooth" });
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, pages]);

  const arrow =
    "hidden size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-ink shadow-sm transition-opacity hover:bg-sand disabled:opacity-30 sm:grid";

  return (
    <section aria-labelledby="testimonials-title" className="section-y pb-6!">
      <div className="container-site">
        <h2 id="testimonials-title" className="font-serif text-h3 font-semibold">
          What Our Customers Say
        </h2>

        <div
          className="mt-5 flex items-center gap-3"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
        >
          {pages > 1 && (
            <button
              type="button"
              className={arrow}
              onClick={() => {
                hold();
                goTo(page - 1);
              }}
              disabled={page <= 0}
              aria-label="Previous reviews"
            >
              <ChevronLeftIcon className="size-5" />
            </button>
          )}

          <ul
            ref={track}
            onScroll={measure}
            onTouchStart={hold}
            onWheel={hold}
            aria-label="Customer reviews"
            className="no-scrollbar flex flex-1 snap-x snap-mandatory gap-4 overflow-x-auto"
          >
            {testimonials.map((t, i) => (
              <li
                key={t.name}
                aria-label={`Review ${i + 1} of ${testimonials.length}`}
                className="w-full shrink-0 snap-start rounded-xl border border-line bg-white p-4 sm:w-[calc(50%-0.5rem)] sm:p-5 lg:w-[calc((100%-2rem)/3)]"
              >
                <figure className="flex h-full gap-4">
                  <span
                    aria-hidden="true"
                    className="grid size-14 shrink-0 place-items-center rounded-full bg-sand font-serif text-lg font-semibold text-leather"
                  >
                    {initials(t.name)}
                  </span>
                  <div className="min-w-0">
                    <figcaption className="font-semibold">{t.name}</figcaption>
                    <span className="mt-0.5 flex text-[#e0a526]" role="img" aria-label={`Rated ${t.rating} out of 5`}>
                      {Array.from({ length: t.rating }, (_, j) => (
                        <StarIcon key={j} className="size-4" />
                      ))}
                    </span>
                    <blockquote className="mt-2 text-sm text-ink">“{t.quote}”</blockquote>
                  </div>
                </figure>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <button
              type="button"
              className={arrow}
              onClick={() => {
                hold();
                goTo(page + 1);
              }}
              disabled={page >= pages - 1}
              aria-label="Next reviews"
            >
              <ChevronRightIcon className="size-5" />
            </button>
          )}
        </div>

        {/* Dots: one per position; tap to jump */}
        {pages > 1 && (
          <div className="mt-4 flex justify-center gap-1">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  hold();
                  goTo(i);
                }}
                aria-label={`Show review ${i + 1} of ${pages}`}
                aria-current={i === page ? "true" : undefined}
                className="group grid size-6 place-items-center"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === page ? "w-6 bg-forest" : "w-2 bg-line group-hover:bg-muted"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
