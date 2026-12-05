import type { ContactContent } from "@/lib/content";
import type { StoreSettings } from "@/lib/types";
import Breadcrumbs from "./Breadcrumbs";
import ContactChannels from "./ContactChannels";
import ContactForm from "./ContactForm";

/** The Contact page. The heading and intro are edited under Pages; the details come from Settings. */
export default function ContactView({ content, store }: { content: ContactContent; store: StoreSettings }) {
  return (
    <main>
      <div className="border-b border-line bg-sand/60">
        <div className="container-site py-6 lg:py-10">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: content.title }]} />
          <h1 className="mt-3 font-serif text-h2 font-semibold">{content.title}</h1>
          {content.text && <p className="mt-2 text-muted">{content.text}</p>}
        </div>
      </div>

      <div className="container-site grid items-start gap-6 py-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10 lg:py-10">
        <ContactChannels store={store} />
        <ContactForm />
      </div>
    </main>
  );
}
