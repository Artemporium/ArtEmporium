"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ComponentType, type SVGProps } from "react";
import { useCart } from "./CartContext";
import { CartIcon, GridIcon, HeartIcon, HomeIcon, SearchIcon } from "./Icons";
import SearchDialog from "./SearchDialog";
import { useWishlist } from "./WishlistContext";

/**
 * The bar is left out where a page has its own bottom bar or needs focus:
 * product pages (sticky Add to Cart / Buy Now) and checkout.
 */
export const showsTabBar = (pathname: string) =>
  !pathname.startsWith("/shop/") && !pathname.startsWith("/checkout");

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const item =
  "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-medium transition-colors";

function TabIcon({ icon: Icon, badge, active }: { icon: Icon; badge?: number; active: boolean }) {
  return (
    <span className="relative">
      <Icon className="size-6" strokeWidth={active ? 2 : 1.6} />
      {!!badge && (
        <span className="absolute -right-2.5 -top-1.5 grid min-w-[1.125rem] place-items-center rounded-full bg-leather px-1 text-[0.65rem] font-semibold leading-[1.125rem] text-white tabular-nums">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </span>
  );
}

/** App-style bottom navigation for phones and small tablets (below 768px). */
export default function MobileTabBar() {
  return (
    <Suspense fallback={null}>
      <MobileTabBarWithPath />
    </Suspense>
  );
}

function MobileTabBarWithPath() {
  return <MobileTabBarView pathname={usePathname()} />;
}

function MobileTabBarView({ pathname }: { pathname: string }) {
  const { count } = useCart();
  const wishlist = useWishlist();
  const [searchOpen, setSearchOpen] = useState(false);

  if (!showsTabBar(pathname)) return null;

  const links: { href: string; label: string; icon: Icon; badge?: number; active: boolean }[] = [
    { href: "/", label: "Home", icon: HomeIcon, active: pathname === "/" },
    { href: "/shop", label: "Shop", icon: GridIcon, active: pathname === "/shop" },
    { href: "/wishlist", label: "Wishlist", icon: HeartIcon, badge: wishlist.count, active: pathname === "/wishlist" },
    { href: "/cart", label: "Cart", icon: CartIcon, badge: count, active: pathname === "/cart" },
  ];
  const searchActive = searchOpen || pathname === "/search";

  const linkEl = (l: (typeof links)[number]) => (
    <li key={l.href} className="flex flex-1">
      <Link
        href={l.href}
        aria-current={l.active ? "page" : undefined}
        aria-label={l.badge ? `${l.label}, ${l.badge} items` : undefined}
        className={`${item} ${l.active ? "text-forest" : "text-muted hover:text-ink"}`}
      >
        {l.active && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-forest" />}
        <TabIcon icon={l.icon} badge={l.badge} active={l.active} />
        {l.label}
      </Link>
    </li>
  );

  return (
    <>
      {/* Spacer so the end of the footer is not hidden behind the bar */}
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] md:hidden" />

      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-8px_rgba(31,41,55,0.18)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto flex max-w-xl">
          {links.slice(0, 2).map(linkEl)}
          <li className="flex flex-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`${item} ${searchActive ? "text-forest" : "text-muted hover:text-ink"}`}
            >
              {searchActive && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-forest" />}
              <TabIcon icon={SearchIcon} active={searchActive} />
              Search
            </button>
          </li>
          {links.slice(2).map(linkEl)}
        </ul>
      </nav>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
