import type { Metadata } from "next";
import WishlistView from "./WishlistView";

export const metadata: Metadata = {
  title: "Wishlist | Art Emporium",
  robots: { index: false },
};

export default function WishlistPage() {
  return (
    <main>
      <WishlistView />
    </main>
  );
}
