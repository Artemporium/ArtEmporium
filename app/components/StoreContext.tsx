"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Category, Product, StoreData } from "@/lib/types";

type StoreContextValue = StoreData & {
  getProduct: (slug: string) => Product | undefined;
  getCategory: (slug: string) => Category | undefined;
};

const StoreContext = createContext<StoreContextValue | null>(null);

/** Gives client components the catalogue and settings loaded on the server. */
export function StoreProvider({ value, children }: { value: StoreData; children: ReactNode }) {
  const ctx = useMemo<StoreContextValue>(() => {
    const bySlug = new Map(value.products.map((p) => [p.slug, p]));
    const catBySlug = new Map(value.categories.map((c) => [c.slug, c]));
    return {
      ...value,
      getProduct: (slug) => bySlug.get(slug),
      getCategory: (slug) => catBySlug.get(slug),
    };
  }, [value]);
  return <StoreContext.Provider value={ctx}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
