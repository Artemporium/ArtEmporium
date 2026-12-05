"use client";

import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import type { AboutContent, ContactContent, HomeContent } from "@/lib/content";
import { cartLines, cartTotals } from "@/lib/cart";
import type { Category, HeroSlide, Product, StoreData, Testimonial } from "@/lib/types";
import { OrderSummary } from "@/app/(store)/cart/CartView";
import AboutView from "@/app/components/AboutView";
import ContactView from "@/app/components/ContactView";
import HomeView from "@/app/components/HomeView";
import { CartProvider } from "@/app/components/CartContext";
import CategoriesView from "@/app/components/CategoriesView";
import FooterView from "@/app/components/FooterView";
import HeroView from "@/app/components/HeroView";
import ProductCard from "@/app/components/ProductCard";
import ProductDetail from "@/app/components/ProductDetail";
import { StoreProvider } from "@/app/components/StoreContext";
import TopBar from "@/app/components/TopBar";
import { WishlistProvider } from "@/app/components/WishlistContext";

/** What an admin form sends to the preview. */
export type PreviewMessage =
  | { kind: "product"; store: StoreData; product: Product }
  | { kind: "categories"; store: StoreData; categories: Category[] }
  | { kind: "hero"; store: StoreData; slides: HeroSlide[] }
  | { kind: "store"; store: StoreData }
  | { kind: "summary"; store: StoreData; coupon: { code: string; discount: number } | null }
  | { kind: "home"; store: StoreData; content: HomeContent; slides: HeroSlide[]; testimonials: Testimonial[] }
  | { kind: "about"; store: StoreData; content: AboutContent }
  | { kind: "contact"; store: StoreData; content: ContactContent };

// Links inside the preview must not navigate the frame away, and forms
// (contact, newsletter) must not send anything.
const stopLinks = (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest("a")) e.preventDefault();
};
const stopSubmit = (e: FormEvent) => {
  e.preventDefault();
  e.stopPropagation();
};

export default function PreviewFrame() {
  const [msg, setMsg] = useState<PreviewMessage | null>(null);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== "ae-preview") return;
      setMsg(e.data.message);
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "ae-preview-ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  if (!msg) return <div className="grid min-h-screen place-items-center text-sm text-muted">Loading preview…</div>;

  return (
    <StoreProvider value={msg.store}>
      <CartProvider persist={false}>
        <WishlistProvider persist={false}>
          <div onClickCapture={stopLinks} onSubmitCapture={stopSubmit}>
            <Body msg={msg} />
          </div>
        </WishlistProvider>
      </CartProvider>
    </StoreProvider>
  );
}

function Body({ msg }: { msg: PreviewMessage }) {
  switch (msg.kind) {
    case "product": {
      const p = msg.product;
      const category = msg.store.categories.find((c) => c.id === p.categoryId);
      const others = msg.store.products.filter((x) => x.id !== p.id).slice(0, 3);
      return (
        <main>
          <div className="container-site py-5 lg:py-8">
            <ProductDetail key={p.colors.map((c) => c.id).join()} product={p} category={category} />
          </div>
          <section className="section-y">
            <div className="container-site">
              <h2 className="font-serif text-h2 font-semibold">How it looks in the shop</h2>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
                {[p, ...others].map((x) => (
                  <li key={x.id || "draft"}>
                    <ProductCard product={x} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>
      );
    }
    case "categories":
      return (
        <main className="pb-12">
          <CategoriesView categories={msg.categories} />
        </main>
      );
    case "hero":
      return msg.slides.length ? (
        <HeroView slides={msg.slides} />
      ) : (
        <p className="p-10 text-center text-muted">No active slides: the home page shows no banner.</p>
      );
    case "store":
      return (
        <>
          <TopBar store={msg.store.store} />
          <div className="container-site py-10 text-center text-sm text-muted">Page content</div>
          <FooterView store={msg.store.store} categories={msg.store.categories} year={new Date().getFullYear()} />
        </>
      );
    case "home":
      return (
        <HomeView
          content={msg.content}
          store={msg.store.store}
          categories={msg.store.categories}
          products={msg.store.products}
          slides={msg.slides}
          testimonials={msg.testimonials}
        />
      );
    case "about":
      return <AboutView content={msg.content} store={msg.store.store} />;
    case "contact":
      return <ContactView content={msg.content} store={msg.store.store} />;
    case "summary": {
      const sample = Object.fromEntries(msg.store.products.slice(0, 2).map((p) => [p.slug, 1]));
      const lines = cartLines(sample, (s) => msg.store.products.find((p) => p.slug === s));
      const totals = cartTotals(lines, msg.store.delivery, msg.coupon);
      return (
        <main className="container-site py-8">
          <p className="mb-4 text-sm text-muted">Sample cart with {lines.length} products</p>
          <div className="max-w-md">
            <OrderSummary totals={totals} delivery={msg.store.delivery} />
          </div>
        </main>
      );
    }
  }
}
