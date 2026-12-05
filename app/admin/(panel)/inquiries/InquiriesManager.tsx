"use client";

import { useState, useTransition } from "react";
import { telHref, whatsappLink } from "@/lib/data";
import type { AdminInquiry } from "@/lib/server/admin";
import { deleteInquiry, setInquiryStatus } from "../../_actions/content";
import { useRunAction } from "../../_ui/Toast";
import { Badge, btn, EmptyState, formatDate } from "../../_ui/ui";

const TOPICS: Record<string, string> = {
  product: "Product question",
  order: "Help with an order",
  custom: "Custom or bulk order",
  other: "Something else",
};

const TABS = [
  { key: "unresolved", label: "New" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
] as const;

export default function InquiriesManager({ inquiries }: { inquiries: AdminInquiry[] }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("unresolved");
  const list = tab === "all" ? inquiries : inquiries.filter((i) => i.status === tab);
  const count = (k: string) => (k === "all" ? inquiries.length : inquiries.filter((i) => i.status === k).length);

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => void (await run(fn, msg)));

  return (
    <>
      <div role="tablist" aria-label="Inquiry status" className="-mx-1 mb-4 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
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
        <EmptyState title={tab === "unresolved" ? "No new messages." : "Nothing here."}>
          Messages sent from the Contact page land here.
        </EmptyState>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map((m) => (
            <li key={m.id} className="flex flex-col rounded-xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-xs text-muted">
                    {TOPICS[m.topic] ?? m.topic} · {formatDate(m.createdAt, true)}
                  </p>
                </div>
                <Badge tone={m.status === "resolved" ? "green" : "amber"}>{m.status === "resolved" ? "Resolved" : "New"}</Badge>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm">{m.message}</p>
              <p className="mt-3 text-sm text-muted">
                {[m.phone, m.email].filter(Boolean).join(" · ")}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                {m.phone && (
                  <>
                    <a href={telHref(m.phone)} className={btn.secondary}>
                      Call
                    </a>
                    <a
                      href={whatsappLink(`91${m.phone}`, `Hi ${m.name}, this is Art Emporium replying to your message.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={btn.secondary}
                    >
                      WhatsApp
                    </a>
                  </>
                )}
                {m.email && (
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Art Emporium")}`} className={btn.secondary}>
                    Email
                  </a>
                )}
                {m.status === "unresolved" ? (
                  <button type="button" disabled={pending} onClick={() => act(() => setInquiryStatus(m.id, "resolved"), "Marked resolved")} className={btn.primary}>
                    Mark resolved
                  </button>
                ) : (
                  <button type="button" disabled={pending} onClick={() => act(() => setInquiryStatus(m.id, "unresolved"), "Moved back to New")} className={btn.secondary}>
                    Reopen
                  </button>
                )}
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => confirm("Delete this message?") && act(() => deleteInquiry(m.id), "Message deleted")}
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
