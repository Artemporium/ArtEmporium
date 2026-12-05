"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import WishlistHeart from "@/app/components/WishlistHeart";

export default function ProductGallery({ slug, images, name }: { slug: string; images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const zoomRef = useRef<HTMLDivElement>(null);

  // Hover zoom: the zoom follows the cursor. The scale itself is applied by CSS
  // and only on devices that can hover, so touch screens are not affected.
  const moveZoom = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = zoomRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.transformOrigin = `${x}% ${y}%`;
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line bg-[#f3eee6]">
        <button
          type="button"
          onClick={() => setViewerOpen(true)}
          onMouseMove={moveZoom}
          aria-label={`View ${name} full screen`}
          className="group absolute inset-0 block cursor-zoom-in"
        >
          <div
            ref={zoomRef}
            className="relative h-full w-full transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:scale-[1.8]"
          >
            {images[active] && (
            <Image
              src={images[active]}
              alt={name}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-contain"
            />
            )}
          </div>
        </button>
        <WishlistHeart slug={slug} name={name} size="large" />
      </div>

      {images.length > 1 && (
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className="relative block aspect-square w-full overflow-hidden rounded-lg border-2 border-transparent bg-[#f3eee6] aria-[current=true]:border-forest"
              >
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewerOpen && (
        <Viewer
          images={images}
          name={name}
          start={active}
          onClose={(index) => {
            setActive(index);
            setViewerOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** Full-screen image viewer on a black background. Swipe on touch, buttons or arrow keys on desktop. */
function Viewer({
  images,
  name,
  start,
  onClose,
}: {
  images: string[];
  name: string;
  start: number;
  onClose: (index: number) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const indexRef = useRef(start);

  useEffect(() => {
    const dialog = dialogRef.current;
    const track = trackRef.current;
    if (!dialog || !track) return;
    // showModal gives us Esc to close, a focus trap, and returns focus to the thumbnail on close.
    if (!dialog.open) dialog.showModal();
    track.scrollLeft = start * track.clientWidth;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [start]);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.min(Math.max(i, 0), images.length - 1);
    track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    indexRef.current = i;
    setIndex(i);
  };

  const buttonClass =
    "inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-white/40 px-5 text-base font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30";

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${name} images`}
      onClose={() => onClose(indexRef.current)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(indexRef.current + 1);
        if (e.key === "ArrowLeft") goTo(indexRef.current - 1);
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-black p-0 text-white backdrop:bg-black"
    >
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 sm:p-5">
        <p className="text-base font-medium tabular-nums" aria-live="polite">
          {index + 1} / {images.length}
        </p>
        <button type="button" onClick={() => dialogRef.current?.close()} className={buttonClass}>
          Close
        </button>
      </div>

      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => (
          <div key={src} className="relative h-full w-full shrink-0 snap-center snap-always">
            <Image
              src={src}
              alt={`${name}, image ${i + 1} of ${images.length}`}
              fill
              sizes="100vw"
              className="object-contain p-3 pt-20 pb-20 sm:p-8 sm:pt-24 sm:pb-24"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-10 hidden items-center justify-center gap-3 p-5 sm:flex">
          <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} className={buttonClass}>
            Previous
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === images.length - 1}
            className={buttonClass}
          >
            Next
          </button>
        </div>
      )}
    </dialog>
  );
}
