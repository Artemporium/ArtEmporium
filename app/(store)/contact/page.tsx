import type { Metadata } from "next";
import ContactView from "@/app/components/ContactView";
import { getPageContent, getSettings } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Contact Us | Art Emporium",
  description:
    "Get in touch with Art Emporium, Udaipur. Call, WhatsApp, email or send us a message about products, orders or custom pieces.",
};

export default async function ContactPage() {
  const [{ contact }, { store }] = await Promise.all([getPageContent(), getSettings()]);
  return <ContactView content={contact} store={store} />;
}
