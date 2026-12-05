"use client";

import { useState, type FormEvent } from "react";
import { MailIcon } from "./Icons";
import { useStore } from "./StoreContext";

export default function Newsletter({ title, text }: { title: string; text: string }) {
  const [email, setEmail] = useState("");
  const { store } = useStore();

  // No mailing-list service yet: this opens the visitor's email app with a
  // ready-made subscribe request. Replace with a real provider later.
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent("Newsletter subscription");
    const body = encodeURIComponent(`Please add ${email} to the Art Emporium newsletter.`);
    window.location.href = `mailto:${store.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section aria-labelledby="newsletter-title" className="py-8 lg:py-12">
      <div className="container-site">
        <div className="flex flex-col gap-5 rounded-xl border border-line bg-sand p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex items-start gap-4">
            <MailIcon className="size-10 shrink-0 text-ink" strokeWidth={1.3} />
            <div>
              <h2 id="newsletter-title" className="font-serif text-xl font-semibold">
                {title}
              </h2>
              {text && <p className="text-sm text-muted">{text}</p>}
            </div>
          </div>

          <form onSubmit={onSubmit} className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="min-h-12 flex-1 rounded-md border border-line bg-white px-4 text-base outline-none placeholder:text-muted/80 focus:border-forest focus:ring-2 focus:ring-forest/20"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-forest px-6 text-base font-semibold text-white transition-colors hover:bg-forest-dark"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
