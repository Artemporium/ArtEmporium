import type { Metadata } from "next";
import AboutView from "@/app/components/AboutView";
import { getPageContent, getSettings } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "About Us | Art Emporium",
  description:
    "Art Emporium makes handcrafted leather bags, totes, sling bags, diaries and travel goods in Udaipur, Rajasthan. Meet the craft behind every piece.",
};

// The text and photos are edited in the admin panel under Pages.
export default async function AboutPage() {
  const [{ about }, { store }] = await Promise.all([getPageContent(), getSettings()]);
  return <AboutView content={about} store={store} />;
}
