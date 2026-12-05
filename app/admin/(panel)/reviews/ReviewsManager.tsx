"use client";

import { useState, useTransition } from "react";
import { StarIcon } from "@/app/components/Icons";
import type { AdminReview } from "@/lib/server/admin";
import { deleteReview, setReviewFeatured, setReviewStatus } from "../../_actions/content";
import { useRunAction } from "../../_ui/Toast";
import { Badge, btn, EmptyState, formatDate, Toggle } from "../../_ui/ui";

const TABS = [
  { key: "pending", label: "To check" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
] as const;

export default function ReviewsManager({ reviews }: { reviews: AdminReview[] }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("pending");
  const list = tab === "all" ? reviews : reviews.filter((r) => r.status === tab);
  const count = (k: string) => (k === "all" ? reviews.length : reviews.filter((r) => r.status === k).length);

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => void (await run(fn, msg)));

  return (
    <>
      <div role="tablist" aria-label="Review status" className="-mx-1 mb-4 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-muted aria-selected:border-forest aria-selected:bg-forest aria-selected:text-white"
          >
            {t.label} <span className="tabular-nums opacity-80">{count(t.key)}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState title={tab === "pending" ? "No reviews waiting. All caught up." : "No reviews here."} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map((r) => (
            <li key={r.id} className="flex flex-col rounded-xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon key={n} className={`size-4 ${n <= r.rating ? "text-[#e0a526]" : "text-[#e8dcc4]"}`} />
                  ))}
                </span>
                <Badge tone={r.status === "approved" ? "green" : r.status === "rejected" ? "red" : "amber"}>
                  {r.status === "pending" ? "To check" : r.status === "approved" ? "Approved" : "Rejected"}
                </Badge>
              </div>
              {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
              <p className="mt-1 whitespace-pre-line text-sm">{r.body}</p>
              <p className="mt-2 text-xs text-muted">
                {r.name} · {formatDate(r.createdAt, true)}
                {r.verified ? (
                  <> · Verified buyer{r.contact && <>, order {r.contact}</>}</>
                ) : (
                  r.contact && <> · Contact: {r.contact}</>
                )}
              </p>
              <p className="text-xs text-muted">
                On{" "}
                {r.productSlug ? (
                  <a href={`/shop/${r.productSlug}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest underline">
                    {r.productName}
                  </a>
                ) : (
                  r.productName
                )}
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                {r.status !== "approved" && (
                  <button type="button" disabled={pending} onClick={() => act(() => setReviewStatus(r.id, "approved"), "Review approved")} className={btn.primary}>
                    Approve
                  </button>
                )}
                {r.status !== "rejected" && (
                  <button type="button" disabled={pending} onClick={() => act(() => setReviewStatus(r.id, "rejected"), "Review rejected")} className={btn.secondary}>
                    Reject
                  </button>
                )}
                {r.status === "approved" && (
                  <Toggle
                    checked={r.isFeatured}
                    disabled={pending}
                    onChange={(v) => act(() => setReviewFeatured(r.id, v), v ? "Shown on the home page" : "Removed from the home page")}
                    label="On home page"
                  />
                )}
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => confirm("Delete this review for good?") && act(() => deleteReview(r.id), "Review deleted")}
                  className={`${btn.danger} ml-auto`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
