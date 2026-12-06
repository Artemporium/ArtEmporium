import "server-only";
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { env } from "./env";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const ADMIN_COOKIE = "ae_admin";
export const CUSTOMER_COOKIE = "ae_customer";

const ADMIN_DAYS = 7;
const CUSTOMER_DAYS = 30;

const key = () => new TextEncoder().encode(env.jwtSecret);

async function sign(payload: Record<string, unknown>, days: number) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${days}d`)
    .sign(key());
}

async function verify(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

const cookieOptions = (days: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: days * 24 * 60 * 60,
});

// ---------- passwords ----------

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function checkPassword(password: string, stored: string) {
  const [algo, saltHex, hashHex] = stored.split("$");
  if (algo !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

/** Constant-time string compare (for the admin password from .env). */
export function sameText(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// ---------- admin ----------

export async function startAdminSession() {
  const token = await sign({ role: "admin", sub: env.adminEmail }, ADMIN_DAYS);
  (await cookies()).set(ADMIN_COOKIE, token, cookieOptions(ADMIN_DAYS));
}

export async function endAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdmin() {
  const payload = await verify((await cookies()).get(ADMIN_COOKIE)?.value);
  return payload?.role === "admin";
}

/** Call first in every admin Server Action and admin API route. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Please log in to the admin panel again.");
}

// ---------- customers ----------

export async function startCustomerSession(customerId: string) {
  const token = await sign({ role: "customer", sub: customerId }, CUSTOMER_DAYS);
  (await cookies()).set(CUSTOMER_COOKIE, token, cookieOptions(CUSTOMER_DAYS));
}

export async function endCustomerSession() {
  (await cookies()).delete(CUSTOMER_COOKIE);
}

/** The customer login cookie: whose it is and when it was issued (seconds). */
export async function customerSession(): Promise<{ id: string; issuedAt: number } | null> {
  const payload = await verify((await cookies()).get(CUSTOMER_COOKIE)?.value);
  if (payload?.role !== "customer" || typeof payload.sub !== "string") return null;
  return { id: payload.sub, issuedAt: typeof payload.iat === "number" ? payload.iat : 0 };
}

/**
 * The customer id in the login cookie, or null. Doesn't check the database:
 * use activeCustomer() (lib/server/customer.ts) for anything that matters.
 */
export async function customerId(): Promise<string | null> {
  return (await customerSession())?.id ?? null;
}
