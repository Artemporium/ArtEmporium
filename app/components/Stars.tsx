import { StarIcon } from "./Icons";

export default function Stars({ rating, size = "size-3.5 sm:size-4" }: { rating: number; size?: string }) {
  return (
    <span className="flex text-[#e0a526]" role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, rating - (n - 1)));
        return (
          <span key={n} className={`relative ${size}`}>
            <StarIcon className="absolute inset-0 size-full text-[#e8dcc4]" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <StarIcon className={size} />
            </span>
          </span>
        );
      })}
    </span>
  );
}
