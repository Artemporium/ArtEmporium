"use client";

import { useState, type FormEvent } from "react";
import { isEmail, normalisePhone } from "@/lib/cart";
import { telHref } from "@/lib/data";
import { useStore } from "@/app/components/StoreContext";
import Dropdown from "@/app/components/Dropdown";
import { CheckIcon } from "@/app/components/Icons";

const topics = [
  { value: "product", label: "Product question" },
  { value: "order", label: "Help with an order" },
  { value: "custom", label: "Custom or bulk order" },
  { value: "other", label: "Something else" },
];

type Fields = { name: string; phone: string; email: string; message: string };
const EMPTY: Fields = { name: "", phone: "", email: "", message: "" };

export default function ContactForm() {
  const { store } = useStore();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [topic, setTopic] = useState(topics[0].value);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (!fields.name.trim()) found.name = "Please enter your name.";
    if (fields.phone.trim() && !normalisePhone(fields.phone)) found.phone = "Enter a valid 10-digit mobile number.";
    if (fields.email.trim() && !isEmail(fields.email)) found.email = "Enter a valid email address.";
    if (!fields.phone.trim() && !fields.email.trim()) found.phone = "Please give a phone number or an email so we can reply.";
    if (fields.message.trim().length < 10) found.message = "Please write at least 10 characters.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`ct-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, topic }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="rounded-xl border border-line bg-white p-6 text-center sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#dcebd9] text-forest">
          <CheckIcon className="size-7" strokeWidth={2.2} />
        </span>
        <h2 className="mt-4 font-serif text-xl font-semibold">Thank you, {fields.name.trim().split(" ")[0]}!</h2>
        <p className="mx-auto mt-2 text-muted">Your message has been sent. We&apos;ll get back to you soon.</p>
        <button
          type="button"
          onClick={() => {
            setFields(EMPTY);
            setStatus("idle");
          }}
          className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-forest underline underline-offset-2"
        >
          Send another message
        </button>
      </div>
    );
  }

  const input =
    "mt-1 block min-h-12 w-full rounded-md border border-line bg-white px-3.5 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-red-600";
  const err = (k: keyof Fields) =>
    errors[k] && (
      <p id={`ct-${k}-err`} className="mt-1 text-sm text-red-700">
        {errors[k]}
      </p>
    );
  const a11y = (k: keyof Fields) => ({
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `ct-${k}-err` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-xl border border-line bg-white p-5 sm:p-6 lg:p-8">
      <h2 className="font-serif text-xl font-semibold">Send us a message</h2>
      <p className="mt-1 text-sm text-muted">Give us a phone number or an email so we can reply.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="ct-name" className="text-sm font-semibold">
            Your name
          </label>
          <input id="ct-name" autoComplete="name" value={fields.name} onChange={set("name")} className={input} {...a11y("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="ct-phone" className="text-sm font-semibold">
            Mobile number
          </label>
          <input
            id="ct-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={fields.phone}
            onChange={set("phone")}
            className={input}
            {...a11y("phone")}
          />
          {err("phone")}
        </div>
        <div>
          <label htmlFor="ct-email" className="text-sm font-semibold">
            Email
          </label>
          <input
            id="ct-email"
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={set("email")}
            className={input}
            {...a11y("email")}
          />
          {err("email")}
        </div>
        <div className="sm:col-span-2">
          <Dropdown label="Topic" value={topic} onChange={setTopic} options={topics} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ct-message" className="text-sm font-semibold">
            Message
          </label>
          <textarea
            id="ct-message"
            rows={5}
            value={fields.message}
            onChange={set("message")}
            className={`${input} py-3`}
            {...a11y("message")}
          />
          {err("message")}
        </div>
      </div>

      {status === "error" && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
          Sorry, we couldn&apos;t send your message. Please try again, or call us on{" "}
          <a href={telHref(store.phone)} className="font-semibold underline">
            {store.phone}
          </a>
          .
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
