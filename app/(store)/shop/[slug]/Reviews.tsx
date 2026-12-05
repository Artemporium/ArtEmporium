"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PublicReview } from "@/lib/types";
import { CheckIcon, ReviewIcon, StarIcon } from "@/app/components/Icons";

type Fields = { title: string; text: string };
const EMPTY: Fields = { title: "", text: "" };
// What the server says about this visitor and this product (GET /api/reviews).
type Access = "checking" | "login" | "not-delivered" | "reviewed" | "ok";
const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

const SHOW_FIRST = 5;

const reviewDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function StarRow({ value, className }: { value: number; className: string }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} className={`${className} ${n <= Math.round(value) ? "text-[#e0a526]" : "text-[#e8dcc4]"}`} />
      ))}
    </span>
  );
}

// Approved reviews are listed here; new ones wait for approval in the admin panel.
export default function Reviews({
  productSlug,
  productName,
  reviews,
  average,
}: {
  productSlug: string;
  productName: string;
  reviews: PublicReview[];
  average: number;
}) {
  const [showAll, setShowAll] = useState(false);
  const shownReviews = showAll ? reviews : reviews.slice(0, SHOW_FIRST);
  const [mode, setMode] = useState<"idle" | "form" | "done">("idle");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<"rating" | keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [access, setAccess] = useState<Access>("checking");
  const [reviewer, setReviewer] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const writeRef = useRef<HTMLButtonElement>(null);

  // Only logged-in customers who have received this product can review it, once.
  useEffect(() => {
    let live = true;
    fetch(`/api/reviews?product=${encodeURIComponent(productSlug)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!live) return;
        // Anything unexpected keeps "checking", which shows no review action.
        const known: Access[] = ["login", "not-delivered", "reviewed", "ok"];
        if (known.includes(d?.state)) setAccess(d.state);
        setReviewer(typeof d?.name === "string" ? d.name : "");
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [productSlug]);

  // Move focus into the panel whenever it changes (form opened / review sent).
  useEffect(() => {
    if (mode === "idle") return;
    const target = panelRef.current?.querySelector<HTMLElement>(mode === "form" ? "input" : "h3");
    target?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [mode]);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const close = () => {
    setMode("idle");
    setRating(0);
    setFields(EMPTY);
    setErrors({});
    setStatus("idle");
    requestAnimationFrame(() => writeRef.current?.focus());
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (!rating) found.rating = "Please choose a star rating.";
    if (fields.text.trim().length < 10) found.text = "Please write at least 10 characters.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      panelRef.current?.querySelector<HTMLElement>(first === "rating" ? "input[name=rating]" : `#rv-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    setServerError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: productSlug, rating, ...fields }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerError(typeof data.error === "string" ? data.error : "");
        if (["login", "not-delivered", "reviewed"].includes(data.state)) setAccess(data.state);
        throw new Error();
      }
      setMode("done");
      setAccess("reviewed");
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  const shown = hover || rating;
  const input =
    "mt-1 block min-h-12 w-full rounded-md border border-line bg-white px-3.5 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-red-600";
  const err = (k: keyof typeof errors) =>
    errors[k] && (
      <p id={`rv-${k}-err`} className="mt-1 text-sm text-red-700">
        {errors[k]}
      </p>
    );

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="pt-[clamp(2rem,4vw,4rem)]">
      <div className="container-site">
        <h2 id="reviews-title" className="font-serif text-h2 font-semibold">
          Customer Reviews
        </h2>

        <div className="mt-6 grid overflow-hidden rounded-xl border border-line bg-white lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          {/* Summary */}
          <div className="flex flex-col items-center gap-3 border-b border-line p-6 text-center sm:p-8 lg:items-start lg:border-r lg:border-b-0 lg:text-left">
            {reviews.length > 0 ? (
              <>
                <p className="text-[clamp(2.25rem,2rem+1vw,3rem)] font-bold leading-none tabular-nums">
                  {average.toFixed(1)}
                </p>
                <StarRow value={average} className="size-7" />
                <p className="text-muted">
                  Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </p>
              </>
            ) : (
              <>
                <span className="flex gap-1 text-[#e8dcc4]" role="img" aria-label="No ratings yet">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon key={n} className="size-7" />
                  ))}
                </span>
                <p className="text-muted">No ratings yet</p>
              </>
            )}
            {mode === "idle" && access === "ok" && (
              <button
                type="button"
                onClick={() => setMode("form")}
                ref={writeRef}
                className="mt-2 inline-flex min-h-12 items-center justify-center rounded-md border-2 border-forest px-6 font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
              >
                Write a Review
              </button>
            )}
            {mode === "idle" && access === "login" && (
              <div className="mt-2 flex flex-col items-center gap-2 lg:items-start">
                <Link
                  href={`/account?next=${encodeURIComponent(`/shop/${productSlug}#reviews`)}`}
                  className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-forest px-6 font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
                >
                  Log In to Write a Review
                </Link>
                <p className="text-sm text-muted">Reviews are open to customers who have bought this product.</p>
              </div>
            )}
            {mode === "idle" && access === "not-delivered" && (
              <p className="mt-2 text-sm text-muted">
                You can review this product once your order of it has been delivered.
              </p>
            )}
            {mode === "idle" && access === "reviewed" && (
              <p className="mt-2 text-sm text-muted">Thank you, you have already reviewed this product.</p>
            )}
          </div>

          {/* Empty state / form / thank you */}
          <div id="reviews-panel" ref={panelRef} className="p-6 sm:p-8">
            {mode === "idle" && reviews.length > 0 && (
              <div>
                <ul className="divide-y divide-line">
                  {shownReviews.map((r) => (
                    <li key={r.id} className="py-5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <StarRow value={r.rating} className="size-4" />
                        {r.title && <p className="font-semibold">{r.title}</p>}
                      </div>
                      <p className="mt-2 whitespace-pre-line">{r.body}</p>
                      <p className="mt-2 text-sm text-muted">
                        {r.name} · {reviewDate(r.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
                {reviews.length > SHOW_FIRST && (
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-forest underline underline-offset-2"
                  >
                    {showAll ? "Show fewer reviews" : `Show all ${reviews.length} reviews`}
                  </button>
                )}
              </div>
            )}

            {mode === "idle" && reviews.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center py-4 text-center">
                <ReviewIcon className="size-12 text-leather" strokeWidth={1.3} />
                <p className="mx-auto mt-4 text-lg font-semibold">No reviews yet</p>
                <p className="mx-auto mt-1 text-muted">Be the first to share your experience with this product.</p>
              </div>
            )}

            {mode === "done" && (
              <div className="flex h-full flex-col items-center justify-center py-4 text-center" role="status">
                <span className="grid size-14 place-items-center rounded-full bg-[#dcebd9] text-forest">
                  <CheckIcon className="size-7" strokeWidth={2.2} />
                </span>
                <h3 tabIndex={-1} className="mt-4 text-lg font-semibold outline-none">
                  Thank you for your review!
                </h3>
                <p className="mx-auto mt-1 text-muted">It will appear here once it has been approved.</p>
              </div>
            )}

            {mode === "form" && (
              <form onSubmit={onSubmit} noValidate aria-label={`Review ${productName}`}>
                <fieldset aria-describedby={errors.rating ? "rv-rating-err" : undefined}>
                  <legend className="text-sm font-semibold">Your rating</legend>
                  <div className="mt-1 flex items-center gap-3">
                    <div className="flex" onMouseLeave={() => setHover(0)}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <label
                          key={n}
                          onMouseEnter={() => setHover(n)}
                          className="grid size-11 cursor-pointer place-items-center rounded-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-forest"
                        >
                          <input
                            type="radio"
                            name="rating"
                            value={n}
                            checked={rating === n}
                            onChange={() => {
                              setRating(n);
                              setErrors((er) => ({ ...er, rating: undefined }));
                            }}
                            className="sr-only"
                          />
                          <span className="sr-only">
                            {n} {n === 1 ? "star" : "stars"}, {LABELS[n]}
                          </span>
                          <StarIcon
                            className={`size-8 transition-colors ${n <= shown ? "text-[#e0a526]" : "text-[#e8dcc4]"}`}
                          />
                        </label>
                      ))}
                    </div>
                    <span className="text-sm font-medium text-muted" aria-hidden="true">
                      {LABELS[shown]}
                    </span>
                  </div>
                  {err("rating")}
                </fieldset>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="rv-title" className="text-sm font-semibold">
                      Review title <span className="font-normal text-muted">(optional)</span>
                    </label>
                    <input id="rv-title" value={fields.title} onChange={set("title")} className={input} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="rv-text" className="text-sm font-semibold">
                      Your review
                    </label>
                    <textarea
                      id="rv-text"
                      rows={4}
                      value={fields.text}
                      onChange={set("text")}
                      aria-invalid={!!errors.text}
                      aria-describedby={errors.text ? "rv-text-err" : undefined}
                      placeholder="What did you like? How is the leather, stitching and finish?"
                      className={`${input} py-3`}
                    />
                    {err("text")}
                  </div>
                </div>

                {status === "error" && (
                  <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
                    {serverError || "Sorry, we couldn't send your review. Please try again."}
                  </p>
                )}

                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={close}
                    className="inline-flex min-h-12 items-center justify-center rounded-md px-6 font-semibold text-ink hover:bg-sand"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex min-h-12 items-center justify-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark disabled:opacity-60"
                  >
                    {status === "sending" ? "Submitting…" : "Submit Review"}
                  </button>
                </div>
                <p className="mt-3 text-xs text-muted sm:text-right">
                  {reviewer ? `Posting as ${reviewer}. ` : ""}Reviews are checked before they appear.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
