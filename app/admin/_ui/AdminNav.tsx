"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type SVGProps } from "react";
import { HideIcon, MailIcon, StarIcon } from "@/app/components/Icons";
import { adminLogout } from "../_actions/content";

type IconProps = SVGProps<SVGSVGElement>;
const Svg = ({ children, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
const icons = {
  overview: (p: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </Svg>
  ),
  orders: (p: IconProps) => (
    <Svg {...p}>
      <path d="M6 3h12l1 4H5l1-4Z" />
      <path d="M5 7h14v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7Z" />
      <path d="M9 11h6" />
    </Svg>
  ),
  products: (p: IconProps) => (
    <Svg {...p}>
      <path d="M6 8h12l-1 12H7L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </Svg>
  ),
  categories: (p: IconProps) => (
    <Svg {...p}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
    </Svg>
  ),
  coupons: (p: IconProps) => (
    <Svg {...p}>
      <path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9-9-9Z" />
      <circle cx="8" cy="8" r="1.5" />
    </Svg>
  ),
  customers: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" />
    </Svg>
  ),
  reviews: (p: IconProps) => <StarIcon {...p} />,
  inquiries: (p: IconProps) => <MailIcon {...p} />,
  hero: (p: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 16-5-5-9 9" />
    </Svg>
  ),
  pages: (p: IconProps) => (
    <Svg {...p}>
      <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </Svg>
  ),
  settings: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </Svg>
  ),
  menu: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </Svg>
  ),
  shop: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 9 5.5 4h13L20 9" />
      <path d="M4 9h16v2a3 3 0 0 1-5.3 1.9A3 3 0 0 1 12 14a3 3 0 0 1-2.7-1.1A3 3 0 0 1 4 11V9Z" />
      <path d="M5.5 13.5V20h13v-6.5M10 20v-4h4v4" />
    </Svg>
  ),
  logout: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 3v8" />
      <path d="M6.6 6.6a7.5 7.5 0 1 0 10.8 0" />
    </Svg>
  ),
  sidebar: (p: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </Svg>
  ),
  close: (p: IconProps) => (
    <Svg {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  ),
};

export type Badges = { orders: number; inquiries: number; reviews: number } | null;

const NAV: { href: string; label: string; icon: keyof typeof icons; badge?: keyof NonNullable<Badges> }[] = [
  { href: "/admin", label: "Overview", icon: "overview" },
  { href: "/admin/orders", label: "Orders", icon: "orders", badge: "orders" },
  { href: "/admin/products", label: "Products", icon: "products" },
  { href: "/admin/categories", label: "Categories", icon: "categories" },
  { href: "/admin/coupons", label: "Coupons", icon: "coupons" },
  { href: "/admin/customers", label: "Customers", icon: "customers" },
  { href: "/admin/reviews", label: "Reviews", icon: "reviews", badge: "reviews" },
  { href: "/admin/inquiries", label: "Inquiries", icon: "inquiries", badge: "inquiries" },
  { href: "/admin/pages", label: "Pages", icon: "pages" },
  { href: "/admin/hero", label: "Hero Slides", icon: "hero" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

// Laptop sidebar collapsed to icons; remembered in this browser.
const COLLAPSE_KEY = "admin-sidebar-collapsed";
const collapseListeners = new Set<() => void>();
const subscribeCollapse = (fn: () => void) => {
  collapseListeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    collapseListeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};
const readCollapse = () => {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
};
const writeCollapse = (v: boolean) => {
  try {
    localStorage.setItem(COLLAPSE_KEY, v ? "1" : "0");
  } catch {}
  collapseListeners.forEach((fn) => fn());
};

export default function AdminNav({ badges }: { badges: Badges }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const collapsed = useSyncExternalStore(subscribeCollapse, readCollapse, () => false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = NAV.find((n) => isActive(n.href));

  // Close the drawer after navigating, and on Esc.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- route change closes the menu
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const links = (mini: boolean) => (
    <ul className="space-y-0.5">
      {NAV.map((n) => {
        const Icon = icons[n.icon];
        const count = n.badge && badges ? badges[n.badge] : 0;
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              title={mini ? (count > 0 ? `${n.label} (${count})` : n.label) : undefined}
              className={`relative flex min-h-11 items-center gap-3 rounded-lg text-[0.95rem] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/15 aria-[current=page]:text-white ${
                mini ? "justify-center px-0" : "px-3"
              }`}
            >
              <Icon className="size-5 shrink-0" />
              <span className={mini ? "sr-only" : "flex-1 truncate"}>{n.label}</span>
              {count > 0 &&
                (mini ? (
                  <span className="absolute right-2 top-2 size-2.5 rounded-full bg-gold">
                    <span className="sr-only">{count} new</span>
                  </span>
                ) : (
                  <span className="grid min-w-6 place-items-center rounded-full bg-gold px-1.5 text-xs font-bold leading-6 text-forest-dark tabular-nums">
                    {count > 99 ? "99+" : count}
                  </span>
                ))}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const footerItem = (mini: boolean) =>
    `flex min-h-11 w-full items-center gap-3 rounded-lg text-left text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white ${
      mini ? "justify-center px-0" : "px-3"
    }`;
  const footer = (mini: boolean) => (
    <div className="space-y-1 border-t border-white/15 pt-3">
      <a href="/" target="_blank" rel="noopener noreferrer" title={mini ? "View Shop" : undefined} className={footerItem(mini)}>
        <icons.shop className="size-5 shrink-0" />
        <span className={mini ? "sr-only" : ""}>View Shop</span>
      </a>
      <form action={adminLogout}>
        <button type="submit" title={mini ? "Log Out" : undefined} className={footerItem(mini)}>
          <icons.logout className="size-5 shrink-0" />
          <span className={mini ? "sr-only" : ""}>Log Out</span>
        </button>
      </form>
    </div>
  );

  const brand = (mini = false) => (
    <Link href="/admin" title={mini ? "Art Emporium Admin" : undefined} className="flex items-center gap-2 text-white">
      <HideIcon className="h-9 w-auto shrink-0 text-gold" strokeWidth={1.3} />
      <span className={mini ? "sr-only" : "leading-tight"}>
        <span className="block font-serif text-lg font-semibold">Art Emporium</span>
        <span className="block text-[0.65rem] tracking-[0.25em] text-white/70">ADMIN</span>
      </span>
    </Link>
  );

  return (
    <>
      {/* Laptop and up: fixed sidebar */}
      <aside
        className={`thin-scrollbar sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto overflow-x-hidden bg-forest-dark py-4 transition-[width] duration-200 lg:flex print:hidden ${
          collapsed ? "w-[4.75rem] px-3" : "w-64 px-4"
        }`}
      >
        <div className={`flex items-center gap-2 pt-1 ${collapsed ? "flex-col" : "justify-between pl-2"}`}>
          {brand(collapsed)}
          <button
            type="button"
            onClick={() => writeCollapse(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
          >
            <icons.sidebar className="size-5" />
          </button>
        </div>
        <nav aria-label="Admin" className="flex-1">
          {links(collapsed)}
        </nav>
        {footer(collapsed)}
      </aside>

      {/* Phones and tablets: top bar with a menu drawer */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 bg-forest-dark px-3 text-white lg:hidden print:hidden">
        {brand()}
        <div className="flex items-center gap-2">
          <span className="truncate text-sm text-white/80">{current?.label}</span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="admin-drawer"
            className="relative grid size-11 place-items-center rounded-lg hover:bg-white/10"
          >
            <icons.menu className="size-6" />
            {badges && badges.orders + badges.inquiries + badges.reviews > 0 && (
              <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-gold" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/40" />
          <div id="admin-drawer" className="thin-scrollbar absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col gap-5 overflow-y-auto bg-forest-dark p-4">
            <div className="flex items-center justify-between">
              {brand()}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-lg text-white hover:bg-white/10"
              >
                <icons.close className="size-6" />
              </button>
            </div>
            <nav aria-label="Admin" className="flex-1">
              {links(false)}
            </nav>
            {footer(false)}
          </div>
        </div>
      )}
    </>
  );
}
