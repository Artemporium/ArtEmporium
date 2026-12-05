import type { Metadata } from "next";
import CheckoutView from "./CheckoutView";

export const metadata: Metadata = {
  title: "Checkout | Art Emporium",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <main>
      <CheckoutView />
    </main>
  );
}
