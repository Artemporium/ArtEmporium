"use client";

import { HeartIcon } from "./Icons";
import { useWishlist } from "./WishlistContext";

const sizes = {
  // Product cards: small circle tucked into the corner (6px from the edges), 48px tap area.
  card: {
    button: "size-12 p-1.5",
    circle: "size-7 sm:size-8",
    icon: "size-4 sm:size-[1.125rem]",
  },
  // Product page gallery: a little larger, same corner placement.
  large: {
    button: "p-2.5 sm:p-3", // sized by the circle: 56px tap area on phones, 64px above
    circle: "size-9 sm:size-10",
    icon: "size-5",
  },
};

/** Round white wishlist button for the top-right corner of a product image. */
export default function WishlistHeart({
  slug,
  name,
  size = "card",
}: {
  slug: string;
  name: string;
  size?: keyof typeof sizes;
}) {
  const wishlist = useWishlist();
  const liked = wishlist.has(slug);
  const s = sizes[size];

  return (
    <button
      type="button"
      onClick={() => wishlist.toggle(slug)}
      aria-pressed={liked}
      aria-label={liked ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className={`group/heart absolute right-0 top-0 z-10 flex items-start justify-end ${s.button}`}
    >
      <span
        className={`grid place-items-center rounded-full bg-white/95 text-ink shadow-[0_1px_4px_rgba(31,41,55,0.18)] transition-transform group-hover/heart:scale-110 group-active/heart:scale-95 ${s.circle}`}
      >
        <HeartIcon
          className={`transition-colors ${s.icon} ${liked ? "fill-leather text-leather" : ""}`}
          strokeWidth={1.8}
        />
      </span>
    </button>
  );
}
