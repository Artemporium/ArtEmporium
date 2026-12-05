import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Art Emporium | Handcrafted Leather Goods from Udaipur",
  description:
    "Premium handcrafted leather bags, totes, sling bags, diaries and travel essentials from Udaipur, Rajasthan.",
};

// The storefront frame is in app/(store)/layout.tsx; the admin panel has its own.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen">{children}
      </body>
    </html>
  );
}
