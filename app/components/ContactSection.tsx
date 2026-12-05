import type { HomeContent } from "@/lib/content";
import type { StoreSettings } from "@/lib/types";
import ContactChannels from "./ContactChannels";
import ContactForm from "./ContactForm";

/** "Get in touch" on the home page: contact cards, and the message form if switched on. */
export default function ContactSection({ store, content }: { store: StoreSettings; content: HomeContent["contact"] }) {
  return (
    <section id="contact" aria-labelledby="home-contact-title" className="section-y scroll-mt-28 bg-sand/50">
      <div className="container-site">
        {content.eyebrow && (
          <p className="text-xs font-semibold tracking-[0.25em] text-gold-dark uppercase sm:text-sm">{content.eyebrow}</p>
        )}
        <h2 id="home-contact-title" className="mt-2 max-w-[24ch] font-serif text-h2 font-semibold text-balance">
          {content.title}
        </h2>
        {content.text && <p className="mt-3 text-ink">{content.text}</p>}

        {content.showForm ? (
          <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
            <ContactChannels store={store} />
            <ContactForm />
          </div>
        ) : (
          <div className="mt-6 lg:mt-8">
            <ContactChannels store={store} wide />
          </div>
        )}
      </div>
    </section>
  );
}
