import Link from "next/link";
import { HideIcon } from "./Icons";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5" aria-label="Art Emporium home">
      <HideIcon
        className={`h-[clamp(42px,3.8vw,64px)] w-auto shrink-0 ${light ? "text-gold" : "text-ink"}`}
        strokeWidth={1.3}
      />
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span
          className={`font-serif text-[clamp(1.5rem,1.15rem+1.3vw,2.6rem)] font-semibold ${light ? "text-white" : "text-ink"}`}
        >
          Art Emporium
        </span>
        <span
          className={`mt-1.5 text-[0.6rem] font-medium tracking-[0.22em] sm:text-[0.7rem] sm:tracking-[0.32em] lg:text-[clamp(0.7rem,0.55rem+0.25vw,0.85rem)] ${light ? "text-white/80" : "text-muted"}`}
        >
          PREMIUM LEATHER GOODS
        </span>
      </span>
    </Link>
  );
}
