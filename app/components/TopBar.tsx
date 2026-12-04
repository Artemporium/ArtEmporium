import { contact } from "@/lib/data";
import { MailIcon, MapPinIcon, PhoneIcon } from "./Icons";

export default function TopBar() {
  return (
    <div className="bg-forest text-xs text-white/90">
      <div className="container-site flex min-h-9 items-center justify-between gap-4 py-1.5">
        <p className="hidden min-w-0 flex-1 items-center gap-2 md:flex">
          <MapPinIcon className="size-4 shrink-0" />
          <span className="truncate">{contact.address}</span>
        </p>
        <div className="flex w-full min-w-0 items-center justify-between gap-6 md:w-auto md:shrink-0 md:justify-end">
          <a
            href={`mailto:${contact.email}`}
            className="flex min-w-0 items-center gap-2 hover:text-gold"
          >
            <MailIcon className="size-4 shrink-0" />
            <span className="truncate">{contact.email}</span>
          </a>
          <a
            href={`tel:+${contact.phoneIntl}`}
            className="flex shrink-0 items-center gap-2 hover:text-gold"
          >
            <PhoneIcon className="size-4" />
            {contact.phone}
          </a>
        </div>
      </div>
    </div>
  );
}
