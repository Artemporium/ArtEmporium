import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { categoryHref, navLinks, telHref } from "@/lib/data";
import type { Category, StoreSettings } from "@/lib/types";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
  MapPinIcon,
  MinusIcon,
  PhoneIcon,
  PlusIcon,
  YoutubeIcon,
} from "./Icons";
import Logo from "./Logo";

const socialLinks = (s: StoreSettings) =>
  [
    { label: "Instagram", url: s.instagram, icon: InstagramIcon },
    { label: "Facebook", url: s.facebook, icon: FacebookIcon },
    { label: "YouTube", url: s.youtube, icon: YoutubeIcon },
    { label: "LinkedIn", url: s.linkedin, icon: LinkedinIcon },
  ].filter((x) => x.url);

// Online payments (Razorpay) come later; for now every order is Cash on Delivery.
const payments = ["Cash on Delivery"];

const heading = "mb-3 font-semibold text-white";
const link = "inline-flex min-h-9 items-center text-white/85 hover:text-gold";

type FooterLink = { label: string; href: string };

/** A footer link list: an accordion on phones, an always-open column from 640px up. */
function LinkGroup({ title, links }: { title: string; links: FooterLink[] }) {
  const list = (
    <ul>
      {links.map((l) => (
        <li key={l.label}>
          <Link href={l.href} className={link}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <nav aria-label={title}>
      <details className="group sm:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-white [&::-webkit-details-marker]:hidden">
          {title}
          <PlusIcon className="size-5 group-open:hidden" />
          <MinusIcon className="hidden size-5 group-open:block" />
        </summary>
        <div className="pb-3">{list}</div>
      </details>
      <div className="hidden sm:block">
        <h2 className={heading}>{title}</h2>
        {list}
      </div>
    </nav>
  );
}

export type FooterProps = { store: StoreSettings; categories: Category[] };

/** The footer itself, without data loading, so the admin preview can render it too. */
export default function FooterView({ store, categories, year }: FooterProps & { year: ReactNode }) {
  const socials = socialLinks(store);
  return (
    <footer id="contact" className="relative isolate overflow-hidden bg-forest-dark text-sm text-white/85">
      <Image
        src="/images/footer-udaipur.png"
        alt=""
        width={1774}
        height={887}
        sizes="50vw"
        className="pointer-events-none absolute bottom-8 right-0 -z-10 w-[min(55%,760px)] opacity-25"
      />

      <div className="container-site grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:py-14">
        <div>
          <Logo light />
          <p className="mt-4 text-white/85">
            Handcrafted leather bags, totes, sling bags, diaries and travel
            essentials from Udaipur, Rajasthan.
          </p>
          {socials.length > 0 && (
            <ul className="mt-4 flex gap-2">
              {socials.map(({ label, url, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-11 place-items-center rounded-full hover:bg-white/10 hover:text-gold"
                  >
                    <Icon className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="divide-y divide-white/15 border-y border-white/15 sm:contents sm:divide-y-0">
          <LinkGroup title="Quick Links" links={navLinks} />
          <LinkGroup
            title="Categories"
            links={categories.map((c) => ({ label: c.name, href: categoryHref(c.slug) }))}
          />
        </div>

        <address className="not-italic">
          <h2 className={heading}>Contact Us</h2>
          <ul className="space-y-3">
            <li className="flex gap-3">
              <MapPinIcon className="mt-0.5 size-5 shrink-0" />
              <span>{store.address}</span>
            </li>
            <li>
              <a href={`mailto:${store.email}`} className="flex gap-3 break-all hover:text-gold">
                <MailIcon className="mt-0.5 size-5 shrink-0" />
                {store.email}
              </a>
            </li>
            <li>
              <a href={telHref(store.phone)} className="flex gap-3 hover:text-gold">
                <PhoneIcon className="mt-0.5 size-5 shrink-0" />
                {store.phone}
              </a>
            </li>
          </ul>
        </address>
      </div>

      <div className="border-t border-white/15">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-4 text-xs sm:flex-row">
          <p>© {year} Art Emporium. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span>Payment Accepted:</span>
            <ul className="flex gap-1.5">
              {payments.map((p) => (
                <li key={p} className="rounded bg-white px-1.5 py-0.5 text-[0.7rem] font-bold text-forest">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
