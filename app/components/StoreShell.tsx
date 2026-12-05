import type { ReactNode } from "react";
import { getStoreData } from "@/lib/server/catalog";
import { CartProvider } from "./CartContext";
import Footer from "./Footer";
import MobileTabBar from "./MobileTabBar";
import Navbar from "./Navbar";
import { StoreProvider } from "./StoreContext";
import TopBar from "./TopBar";
import { WishlistProvider } from "./WishlistContext";

/** The storefront frame: data providers, top bar, navbar, footer and tab bar. */
export default async function StoreShell({ children }: { children: ReactNode }) {
  const data = await getStoreData();
  return (
    <StoreProvider value={data}>
      <CartProvider>
        <WishlistProvider>
          <TopBar store={data.store} />
          <Navbar />
          {children}
          <Footer store={data.store} categories={data.categories} />
          <MobileTabBar />
        </WishlistProvider>
      </CartProvider>
    </StoreProvider>
  );
}
