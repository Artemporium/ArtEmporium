import "server-only";
import { env } from "@/lib/server/env";

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

export const fail = (error: string): ActionResult<never> => ({ ok: false, error });

/** Runs an admin action and turns thrown errors into a message for the form. */
export async function attempt<T>(fn: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await fn();
  } catch (e) {
    console.error("Admin action failed", e);
    const msg = e instanceof Error ? e.message : "";
    if (/duplicate key|unique/i.test(msg)) return fail("That name or code is already used. Please choose another.");
    // Messages written for people by the database functions (schema.sql).
    if (msg.startsWith("ORDER: ")) return fail(msg.slice(7));
    return fail(msg.startsWith("Please log in") ? msg : "Something went wrong. Please try again.");
  }
}

export const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export const int = (v: unknown, min = 0, max = 10_000_000) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Only images hosted where next/image is allowed to load them. */
export function isImageUrl(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 1000) return false;
  if (v.startsWith("/images/")) return true;
  try {
    const u = new URL(v);
    const endpoint = new URL(env.imagekitUrlEndpoint);
    return u.protocol === "https:" && (u.hostname === "ik.imagekit.io" || u.hostname === endpoint.hostname);
  } catch {
    return false;
  }
}

export const imageList = (v: unknown, max: number) =>
  Array.isArray(v) ? v.filter(isImageUrl).slice(0, max) : [];
