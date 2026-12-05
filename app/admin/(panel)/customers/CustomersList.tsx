"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { formatINR, whatsappLink } from "@/lib/data";
import type { AdminCustomer } from "@/lib/server/admin";
import { resetCustomerPassword, setCustomerBlocked } from "../../_actions/sales";
import { useRunAction } from "../../_ui/Toast";
import { Badge, btn, EmptyState, formatDate, inputCls } from "../../_ui/ui";

export default function CustomersList({ customers }: { customers: AdminCustomer[] }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [q, setQ] = useState("");
  const [reset, setReset] = useState<{ customer: AdminCustomer; password: string } | null>(null);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = customers.filter((c) => words.every((w) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(w)));

  const onReset = (c: AdminCustomer) => {
    if (!confirm(`Set a new password for ${c.name}? Their old password stops working.`)) return;
    start(async () => {
      const res = await resetCustomerPassword(c.id);
      if (res.ok && res.data) setReset({ customer: c, password: res.data.password });
      else await run(async () => res);
    });
  };

  return (
    <>
      <div className="mb-4 max-w-md">
        <label htmlFor="c-search" className="sr-only">
          Search customers
        </label>
        <input id="c-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email or phone" className={inputCls} />
      </div>

      {reset && (
        <div role="status" className="mb-4 rounded-xl border-2 border-forest bg-white p-4">
          <p className="font-semibold">New password for {reset.customer.name}</p>
          <p className="mt-2 font-mono text-lg font-bold tracking-wide">{reset.password}</p>
          <p className="mt-1 text-sm text-muted">Send it to them now: it is not shown again. They can log in with it straight away.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {reset.customer.phone && (
              <a
                href={whatsappLink(
                  `91${reset.customer.phone}`,
                  `Hi ${reset.customer.name}, your new Art Emporium password is ${reset.password}. Please log in with your email ${reset.customer.email}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={btn.primary}
              >
                Send on WhatsApp
              </a>
            )}
            <button type="button" onClick={() => setReset(null)} className={btn.secondary}>
              Done
            </button>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <EmptyState title={customers.length ? "No customers match." : "No customer accounts yet."}>
          Customers create an account from My Account on the shop. An account is needed to place an order or write a review.
        </EmptyState>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
          {list.map((c) => (
            <li key={c.id} className="flex flex-col rounded-xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{c.name}</p>
                  <p className="break-all text-sm text-muted">{c.email}</p>
                  {c.phone && <p className="text-sm text-muted">{c.phone}</p>}
                </div>
                {c.isBlocked && <Badge tone="red">Blocked</Badge>}
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <div>
                  <dt className="text-xs text-muted">Orders</dt>
                  <dd className="font-semibold tabular-nums">{c.orders}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Spent</dt>
                  <dd className="truncate font-semibold tabular-nums">{formatINR(c.spent)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Joined</dt>
                  <dd className="font-semibold">{formatDate(c.createdAt)}</dd>
                </div>
              </dl>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Link href={`/admin/orders?q=${encodeURIComponent(c.email)}`} className={btn.secondary}>
                  Orders
                </Link>
                <button type="button" disabled={pending} onClick={() => onReset(c)} className={btn.secondary}>
                  New password
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    if (!c.isBlocked && !confirm(`Block ${c.name}? They won't be able to log in.`)) return;
                    start(async () => void (await run(() => setCustomerBlocked(c.id, !c.isBlocked), c.isBlocked ? "Customer unblocked" : "Customer blocked")));
                  }}
                  className={c.isBlocked ? btn.secondary : btn.danger}
                >
                  {c.isBlocked ? "Unblock" : "Block"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
