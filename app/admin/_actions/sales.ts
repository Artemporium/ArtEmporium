"use server";

import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { TAGS } from "@/lib/server/catalog";
import { hashPassword, requireAdmin } from "@/lib/server/session";
import { db, must } from "@/lib/server/supabase";
import { ORDER_STATUSES, PAYMENT_STATUSES, type OrderStatus, type PaymentStatus } from "@/lib/types";
import { attempt, fail, int, text, type ActionResult } from "./shared";

// ---------- orders ----------

export async function setOrderStatus(id: string, status: OrderStatus): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    if (!ORDER_STATUSES.includes(status)) return fail("Unknown status.");
    // Cancelling puts the stock back; reopening takes it out again.
    must(await db().rpc("set_order_status", { p_order: id, p_status: status }));
    updateTag(TAGS.catalog);
    return { ok: true };
  });
}

export async function setPaymentStatus(id: string, status: PaymentStatus): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    if (!PAYMENT_STATUSES.includes(status)) return fail("Unknown payment status.");
    must(await db().from("orders").update({ payment_status: status }).eq("id", id));
    refresh();
    return { ok: true };
  });
}

export async function saveOrderNote(id: string, note: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    must(await db().from("orders").update({ admin_note: text(note, 2000) }).eq("id", id));
    refresh();
    return { ok: true };
  });
}

/**
 * Deletes an order for good. With `restock`, an order that is not already
 * cancelled is cancelled first, so its items go back into stock.
 */
export async function deleteOrder(id: string, restock: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const order = must(await db().from("orders").select("status").eq("id", id).maybeSingle());
    if (!order) return fail("This order no longer exists.");
    const putBack = restock && order.status !== "Cancelled";
    if (putBack) must(await db().rpc("set_order_status", { p_order: id, p_status: "Cancelled" }));
    must(await db().from("orders").delete().eq("id", id));
    if (putBack) updateTag(TAGS.catalog);
    return { ok: true };
  });
}

// ---------- coupons ----------

export type CouponInput = {
  id?: string;
  code: string;
  description: string;
  kind: "percent" | "flat";
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  isActive: boolean;
  showAtCheckout: boolean;
};

const dateOrNull = (v: string | null) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
};

export async function saveCoupon(input: CouponInput): Promise<ActionResult<{ id: string }>> {
  return attempt<{ id: string }>(async () => {
    await requireAdmin();
    const code = text(input.code, 30).toUpperCase();
    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return fail("The code needs 3–30 letters or numbers, with no spaces.");
    if (input.kind !== "percent" && input.kind !== "flat") return fail("Choose percent or flat amount.");
    const value = int(input.value, 1, input.kind === "percent" ? 100 : 10_000_000);
    if (value === null) {
      return fail(input.kind === "percent" ? "Percent off must be between 1 and 100." : "Enter the amount off.");
    }
    const minOrder = int(input.minOrder ?? 0);
    if (minOrder === null) return fail("Enter a valid minimum order.");
    const maxDiscount = input.maxDiscount == null ? null : int(input.maxDiscount, 1);
    if (input.maxDiscount != null && maxDiscount === null) return fail("Enter a valid maximum discount.");
    const usageLimit = input.usageLimit == null ? null : int(input.usageLimit, 1);
    if (input.usageLimit != null && usageLimit === null) return fail("Enter a valid usage limit.");
    const startsAt = dateOrNull(input.startsAt);
    const expiresAt = dateOrNull(input.expiresAt);
    if (startsAt === undefined || expiresAt === undefined) return fail("Please check the dates.");
    if (startsAt && expiresAt && startsAt >= expiresAt) return fail("The end date must be after the start date.");

    const row = {
      code,
      description: text(input.description, 200),
      kind: input.kind,
      value,
      min_order: minOrder,
      max_discount: input.kind === "percent" ? maxDiscount : null,
      starts_at: startsAt,
      expires_at: expiresAt,
      usage_limit: usageLimit,
      is_active: !!input.isActive,
      show_at_checkout: !!input.showAtCheckout,
    };
    const res = input.id
      ? await db().from("coupons").update(row).eq("id", input.id).select("id").single()
      : await db().from("coupons").insert(row).select("id").single();
    const saved = must(res);
    refresh();
    return { ok: true, data: saved };
  });
}

export async function setCouponActive(id: string, active: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    must(await db().from("coupons").update({ is_active: !!active }).eq("id", id));
    refresh();
    return { ok: true };
  });
}

export async function deleteCoupon(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    must(await db().from("coupons").delete().eq("id", id));
    refresh();
    return { ok: true };
  });
}

// ---------- customers ----------

export async function setCustomerBlocked(id: string, blocked: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    must(await db().from("customers").update({ is_blocked: !!blocked }).eq("id", id));
    refresh();
    return { ok: true };
  });
}

/** Sets a new random password and returns it, so it can be sent to the customer. */
export async function resetCustomerPassword(id: string): Promise<ActionResult<{ password: string }>> {
  return attempt<{ password: string }>(async () => {
    await requireAdmin();
    const password = randomBytes(6).toString("base64url");
    must(await db().from("customers").update({ password_hash: await hashPassword(password) }).eq("id", id));
    return { ok: true, data: { password } };
  });
}
