"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "./StoreContext";

type WishlistContextValue = {
  /** Product slugs, most recently saved first. */
  slugs: string[];
  count: number;
  /** false until the saved wishlist has been read from the browser */
  ready: boolean;
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "art-emporium-wishlist";

// Wishlist kept in the browser (localStorage), like the cart.
/** `persist={false}` keeps the wishlist in memory only (used by the admin preview). */
export function WishlistProvider({ children, persist = true }: { children: ReactNode; persist?: boolean }) {
  const { getProduct } = useStore();
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(!persist);

  useEffect(() => {
    if (!persist) return;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after hydration
        setSlugs(saved.filter((s): s is string => typeof s === "string" && !!getProduct(s)));
      }
    } catch {
      // ignore broken storage
    }
    setReady(true);
    // Read once on load; later catalogue changes don't need a re-read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready && persist) localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  }, [slugs, ready, persist]);

  const value: WishlistContextValue = {
    slugs,
    count: slugs.length,
    ready,
    has: (slug) => slugs.includes(slug),
    toggle: (slug) =>
      setSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev])),
    remove: (slug) => setSlugs((prev) => prev.filter((s) => s !== slug)),
    clear: () => setSlugs([]),
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
