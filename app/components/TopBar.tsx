import { telHref } from "@/lib/data";
import type { StoreSettings } from "@/lib/types";
import { MailIcon, MapPinIcon, PhoneIcon } from "./Icons";

export default function TopBar({ store }: { store: StoreSettings }) {
  return (
    <div className="bg-forest text-xs text-white/90">
      <div className="container-site flex min-h-9 items-center justify-between gap-4 py-1.5">
        <p className="hidden min-w-0 flex-1 items-center gap-2 md:flex">
          <MapPinIcon className="size-4 shrink-0" />
          <span className="truncate">{store.address}</span>
        </p>
        <div className="flex w-full min-w-0 items-center justify-between gap-6 md:w-auto md:shrink-0 md:justify-end">
          <a
            href={`mailto:${store.email}`}
            className="flex min-w-0 items-center gap-2 hover:text-gold"
          >
            <MailIcon className="size-4 shrink-0" />
            <span className="truncate">{store.email}</span>
          </a>
          <a
            href={telHref(store.phone)}
            className="flex shrink-0 items-center gap-2 hover:text-gold"
          >
            <PhoneIcon className="size-4" />
            {store.phone}
          </a>
        </div>
      </div>
    </div>
  );
}
