import type { Metadata } from "next";
import { contact, mapsLink, whatsappLink } from "@/lib/data";
import Breadcrumbs from "../components/Breadcrumbs";
import { MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "../components/Icons";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Art Emporium",
  description:
    "Get in touch with Art Emporium, Udaipur. Call, WhatsApp, email or send us a message about products, orders or custom pieces.",
};

const channels = [
  {
    icon: PhoneIcon,
    title: "Call Us",
    value: contact.phone,
    href: `tel:+${contact.phoneIntl}`,
    action: "Call now",
  },
  {
    icon: WhatsAppIcon,
    title: "WhatsApp",
    value: contact.phone,
    href: whatsappLink("Hi Art Emporium, I have a question."),
    action: "Chat on WhatsApp",
    external: true,
  },
  {
    icon: MailIcon,
    title: "Email",
    value: contact.email,
    href: `mailto:${contact.email}`,
    action: "Send an email",
  },
  {
    icon: MapPinIcon,
    title: "Visit Us",
    value: contact.address,
    href: mapsLink,
    action: "Get directions",
    external: true,
  },
];

export default function ContactPage() {
  return (
    <main>
      <div className="border-b border-line bg-sand/60">
        <div className="container-site py-6 lg:py-10">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />
          <h1 className="mt-3 font-serif text-h2 font-semibold">Contact Us</h1>
          <p className="mt-2 text-muted">
            Questions about a product, an order or a custom piece? We&apos;re happy to help.
          </p>
        </div>
      </div>

      <div className="container-site grid items-start gap-6 py-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10 lg:py-10">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {channels.map(({ icon: Icon, title, value, href, action, external }) => (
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
                  <span className="mt-2 text-sm font-semibold text-forest group-hover:underline">{action}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <ContactForm />
      </div>
    </main>
  );
}
