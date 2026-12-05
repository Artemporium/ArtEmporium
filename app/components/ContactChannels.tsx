import { mapsLink, telHref, whatsappLink } from "@/lib/data";
import type { StoreSettings } from "@/lib/types";
import { MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "./Icons";

const channelsFor = (contact: StoreSettings) =>
  [
    { icon: PhoneIcon, title: "Call Us", value: contact.phone, href: telHref(contact.phone), action: "Call now" },
    {
      icon: WhatsAppIcon,
      title: "WhatsApp",
      value: contact.phone,
      href: whatsappLink(contact.whatsapp, "Hi Art Emporium, I have a question."),
      action: "Chat on WhatsApp",
      external: true,
      skip: !contact.whatsapp,
    },
    { icon: MailIcon, title: "Email", value: contact.email, href: `mailto:${contact.email}`, action: "Send an email", skip: !contact.email },
    {
      icon: MapPinIcon,
      title: "Visit Us",
      value: contact.address,
      href: mapsLink(contact.address),
      action: "Get directions",
      external: true,
      skip: !contact.address,
    },
  ].filter((c) => !c.skip);

/**
 * Call, WhatsApp, email and address cards from the store details in Settings.
 * `wide` puts all four in one row from laptop width up (when there is no form beside them).
 */
export default function ContactChannels({ store, wide = false }: { store: StoreSettings; wide?: boolean }) {
  return (
    <ul className={`grid gap-3 sm:grid-cols-2 ${wide ? "lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]" : "lg:grid-cols-1"}`}>
      {channelsFor(store).map(({ icon: Icon, title, value, href, action, external }) => (
        <li key={title}>
          <a
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group flex h-full gap-4 rounded-xl border border-line bg-white p-4 transition-colors hover:border-forest/50 sm:p-5"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sand text-leather">
              <Icon className="size-6" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold">{title}</span>
              <span className="mt-0.5 break-words text-sm text-muted">{value}</span>
              <span className="mt-auto pt-2 text-sm font-semibold text-forest group-hover:underline">{action}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
