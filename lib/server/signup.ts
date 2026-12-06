import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "./env";

// Email codes (sign-up and password reset): 6 digits, stored only as an HMAC.
export const CODE_MINUTES = 10;
export const MAX_ATTEMPTS = 5;
/** Wait this long before another code can be sent. */
export const RESEND_SECONDS = 60;
/** At most this many codes per email per hour. */
export const MAX_SENDS = 5;

export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

export type CodePurpose = "signup" | "reset";

export const codeHash = (email: string, code: string, purpose: CodePurpose = "signup") =>
  createHmac("sha256", env.jwtSecret).update(`${purpose}:${email}:${code}`).digest("hex");

export function codeMatches(email: string, code: string, stored: string, purpose: CodePurpose = "signup") {
  const a = Buffer.from(codeHash(email, code, purpose));
  const b = Buffer.from(stored);
  return a.length === b.length && timingSafeEqual(a, b);
}
