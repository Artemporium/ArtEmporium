import type { Metadata } from "next";
import CartView from "./CartView";

export const metadata: Metadata = {
  title: "Your Cart | Art Emporium",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <main>
      <CartView />
    </main>
  );
}
