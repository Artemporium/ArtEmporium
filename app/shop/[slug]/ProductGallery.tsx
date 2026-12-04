"use client";

import Image from "next/image";
import { useState } from "react";
import WishlistHeart from "../../components/WishlistHeart";

export default function ProductGallery({ slug, images, name }: { slug: string; images: string[]; name: string }) {
  const [active, setActive] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line bg-[#f3eee6]">
        <Image
          src={images[active]}
          alt={name}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="object-contain"
        />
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
    </div>
  );
}
