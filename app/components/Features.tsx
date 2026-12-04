import { GiftIcon, HandsIcon, HideIcon, ShieldIcon } from "./Icons";

const features = [
  { icon: HideIcon, title: "Premium Leather", text: "Genuine & high quality" },
  { icon: HandsIcon, title: "Handcrafted", text: "By skilled artisans" },
  { icon: ShieldIcon, title: "Durable & Long Lasting", text: "Made for everyday use" },
  { icon: GiftIcon, title: "Perfect for Gifting", text: "Elegant & timeless" },
];

export default function Features() {
  return (
    <section aria-label="Why Art Emporium" className="border-b border-line bg-cream">
      <ul className="container-site grid grid-cols-2 gap-y-6 py-6 sm:py-8 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {features.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3 px-2 lg:justify-center lg:px-4">
            <Icon className="size-9 shrink-0 text-ink sm:size-10" strokeWidth={1.3} />
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug">{title}</p>
              <p className="text-xs leading-snug text-muted sm:text-sm">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
