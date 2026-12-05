"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { categoryHref, navLinks } from "@/lib/data";
import type { Category, Product } from "@/lib/types";
import { useCart } from "./CartContext";
import {
  CartIcon,
  ChevronDownIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./Icons";
import Logo from "./Logo";
import { showsTabBar } from "./MobileTabBar";
import SearchDialog from "./SearchDialog";
import { useStore } from "./StoreContext";
import { useWishlist } from "./WishlistContext";

const iconBtn =
  "size-11 items-center justify-center rounded-full lg:size-12 text-ink transition-colors hover:bg-sand";

const activeLine =
  "aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-0.5 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-gold-dark";

type ShopItem = { name: string; href: string; images: string[]; count: number };

const countLabel = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

function shopMenuItems(categories: Category[], products: Product[]) {
  const categoryItems: ShopItem[] = categories.map((c) => ({
    name: c.name,
    href: categoryHref(c.slug),
    images: c.image ? [c.image] : [],
    count: products.filter((p) => p.category === c.slug).length,
  }));
  const shopMenu: ShopItem[] = [
    {
      name: "All Products",
      href: "/shop",
      images: categories
        .map((c) => c.image)
        .filter(Boolean)
        .slice(0, 4),
      count: products.length,
    },
    ...categoryItems,
  ];
  return { categoryItems, shopMenu };
}

/** Small product photo; "All Products" gets a 2×2 collage. */
function MenuThumb({ images, className }: { images: string[]; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 overflow-hidden rounded-lg border border-line bg-[#f3eee6] ${className} ${
        images.length > 1 ? "grid-cols-2 gap-px" : ""
      }`}
    >
      {images.map((src) => (
        <span key={src} className="relative">
          <Image src={src} alt="" fill sizes={images.length > 1 ? "32px" : "64px"} className="object-contain" />
        </span>
      ))}
    </span>
  );
}

/** The URL is only known at request time on some routes, so it streams in behind a Suspense fallback. */
export default function Navbar() {
  return (
    <Suspense fallback={<NavbarView pathname="" />}>
      <NavbarWithPath />
    </Suspense>
  );
}

function NavbarWithPath() {
  return <NavbarView pathname={usePathname()} />;
}

function NavbarView({ pathname }: { pathname: string }) {
  const { categories, products } = useStore();
  const { categoryItems, shopMenu } = shopMenuItems(categories, products);
  const { count } = useCart();
  const wishlist = useWishlist();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const shopRef = useRef<HTMLLIElement>(null);
  const shopBtnRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A link is active on its own page (hash links like /about#process are not).
  const isActive = (href: string) =>
    href.includes("#") ? false : href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Close the mobile menu if the screen grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Esc closes either menu; a click outside closes the Shop dropdown.
  useEffect(() => {
    if (!shopOpen && !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (shopOpen) shopBtnRef.current?.focus();
      setShopOpen(false);
      setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (shopOpen && !shopRef.current?.contains(e.target as Node)) setShopOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [shopOpen, open]);

  // Hover opens the dropdown only for a real mouse (touch uses tap), with a
  // short delay on leave so moving onto the panel doesn't close it.
  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    setShopOpen(true);
  };
  const onLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => setShopOpen(false), 150);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/95 backdrop-blur">
      <div className="container-site flex h-[clamp(72px,6vw,108px)] items-center justify-between gap-2">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-[clamp(1rem,2vw,2.5rem)] text-[clamp(1rem,0.88rem+0.4vw,1.3rem)] font-medium">
            {navLinks.map((link) =>
              link.hasMenu ? (
                <li
                  key={link.label}
                  ref={shopRef}
                  className="relative"
                  onPointerEnter={onEnter}
                  onPointerLeave={onLeave}
                >
                  <button
                    ref={shopBtnRef}
                    type="button"
                    className={`relative flex items-center gap-1 py-2 hover:text-leather ${activeLine} ${shopOpen ? "text-leather" : ""}`}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    aria-expanded={shopOpen}
                    aria-controls="shop-menu"
                    onClick={() => setShopOpen((v) => !v)}
                  >
                    {link.label}
                    <ChevronDownIcon
                      className={`size-4 transition-transform ${shopOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {shopOpen && (
                    // pt-3 bridges the gap so the pointer can travel to the panel
                    <div className="absolute left-1/2 top-full z-10 -translate-x-1/2 pt-3">
                      <ul
                        id="shop-menu"
                        className="grid max-h-[calc(100dvh-clamp(72px,6vw,108px)-1.5rem)] w-[clamp(28rem,32vw,38rem)] grid-cols-2 gap-x-1 overflow-y-auto overscroll-contain rounded-xl border border-line bg-white p-2 text-ink shadow-xl"
                      >
                        {shopMenu.map((item, i) => (
                          <li key={item.name} className={i === 0 ? "col-span-2 mb-1 border-b border-line pb-1" : ""}>
                            <Link
                              href={item.href}
                              onClick={() => setShopOpen(false)}
                              className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-cream focus-visible:bg-cream"
                            >
                              <MenuThumb
                                images={item.images}
                                className="size-[clamp(2.75rem,2.4rem+0.6vw,3.5rem)]"
                              />
                              <span className="flex min-w-0 flex-col leading-tight">
                                <span className="truncate text-[clamp(0.95rem,0.88rem+0.2vw,1.1rem)] font-medium">
                                  {item.name}
                                </span>
                                <span className="mt-0.5 text-xs font-normal text-muted">
                                  {countLabel(item.count)}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ) : (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`relative block py-2 hover:text-leather ${activeLine}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center sm:gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            // Below 768px search and wishlist are in the bottom tab bar and the menu.
            className={`${iconBtn} hidden md:inline-flex`}
            aria-label="Search products"
          >
            <SearchIcon className="size-6 lg:size-7" />
          </button>
          <Link
            href="/wishlist"
            className={`${iconBtn} relative hidden md:inline-flex`}
            aria-label={`Wishlist, ${wishlist.count} items`}
          >
            <HeartIcon className="size-6 lg:size-7" />
            {wishlist.count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-leather px-1 text-[0.7rem] font-semibold leading-5 text-white tabular-nums">
                {wishlist.count}
              </span>
            )}
          </Link>
          <Link
            href="/account"
            className={`${iconBtn} hidden md:inline-flex`}
            aria-label="My account"
          >
            <UserIcon className="size-6 lg:size-7" />
          </Link>
          <Link
            href="/cart"
            // Below 768px the cart lives in the bottom tab bar, except on pages without it.
            className={`${iconBtn} relative ${showsTabBar(pathname) ? "hidden md:inline-flex" : "inline-flex"}`}
            aria-label={`Cart, ${count} items`}
          >
            <CartIcon className="size-6 lg:size-7" />
            <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-forest px-1 text-[0.7rem] font-semibold leading-5 text-white tabular-nums">
              {count}
            </span>
          </Link>
          <button
            type="button"
            className={`${iconBtn} inline-flex lg:hidden`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-line bg-cream lg:hidden"
        >
          <div className="container-site pt-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearchOpen(true);
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-lg border border-line bg-white px-4 text-left text-muted"
            >
              <SearchIcon className="size-5" />
              Search products
            </button>
          </div>
          <ul className="container-site flex flex-col py-3 text-base font-medium">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className="flex min-h-12 items-center border-b border-line/70 aria-[current=page]:text-leather"
                >
                  {link.label}
                </Link>
                {link.hasMenu && (
                  <ul className="grid grid-cols-2 gap-2 py-3 sm:grid-cols-3">
                    {categoryItems.map((item, i) => (
                      <li
                        key={item.name}
                        className={
                          categoryItems.length % 2 === 1 && i === categoryItems.length - 1
                            ? "max-sm:col-span-2"
                            : ""
                        }
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex min-h-14 items-center gap-2.5 rounded-lg border border-line bg-white p-1.5 pr-2 hover:bg-sand"
                        >
                          <MenuThumb images={item.images} className="size-11" />
                          <span className="flex min-w-0 flex-col leading-tight">
                            <span className="text-sm font-medium">{item.name}</span>
                            <span className="mt-0.5 text-xs font-normal text-muted">
                              {countLabel(item.count)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <li>
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                aria-current={isActive("/wishlist") ? "page" : undefined}
                className="flex min-h-12 items-center justify-between border-b border-line/70 aria-[current=page]:text-leather"
              >
                <span className="flex items-center gap-2">
                  <HeartIcon className="size-5" />
                  Wishlist
                </span>
                {wishlist.count > 0 && (
                  <span className="grid min-w-6 place-items-center rounded-full bg-leather px-1.5 text-xs font-semibold leading-6 text-white tabular-nums">
                    {wishlist.count}
                  </span>
                )}
              </Link>
            </li>
            <li>
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                aria-current={isActive("/account") ? "page" : undefined}
                className="flex min-h-12 items-center gap-2 border-b border-line/70 aria-[current=page]:text-leather"
              >
                <UserIcon className="size-5" />
                My Account
              </Link>
            </li>
          </ul>
        </nav>
      )}

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
