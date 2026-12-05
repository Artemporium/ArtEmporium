import type { IconItem } from "@/lib/content";
import ContentIcon from "./ContentIcon";

export default function Features({ items }: { items: IconItem[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-label="Why Art Emporium" className="border-b border-line bg-cream">
      <ul className="container-site grid grid-cols-2 gap-y-6 py-6 sm:py-8 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {items.map(({ icon, title, text }, i) => (
          <li
            key={i}
            className={`flex items-center gap-3 px-2 lg:justify-center lg:px-4 ${items.length % 2 === 1 && i === items.length - 1 ? "col-span-2 lg:col-span-1" : ""}`}
          >
            <ContentIcon name={icon} className="size-9 shrink-0 text-ink sm:size-10" strokeWidth={1.3} />
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug">{title}</p>
              {text && <p className="text-xs leading-snug text-muted sm:text-sm">{text}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
