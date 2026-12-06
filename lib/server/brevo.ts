import "server-only";
import { env } from "./env";

// Transactional email through Brevo's API (https://developers.brevo.com).

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendEmail(to: { email: string; name?: string }, subject: string, html: string, text: string) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.brevoApiKey, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: env.brevoSender,
      to: [{ email: to.email, ...(to.name ? { name: to.name } : {}) }],
      subject,
      htmlContent: html,
      textContent: text,
      // BREVO_SANDBOX=1: Brevo checks the request but sends nothing (for testing).
      ...(process.env.BREVO_SANDBOX === "1" ? { headers: { "X-Sib-Sandbox": "drop" } } : {}),
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Brevo send failed (HTTP ${res.status}): ${body.slice(0, 300)}`);
  }
}

type CodeCopy = { subject: string; intro: string; textIntro: string; ignore: string };

/** The sign-up email with the 6-digit code. */
export const sendSignupCode = (email: string, name: string, code: string, minutes: number) =>
  sendCode(email, name, code, minutes, {
    subject: `${code} is your Art Emporium verification code`,
    intro: "Use this code to verify your email and create your account:",
    textIntro: "Enter it on the sign-up page to create your account.",
    ignore: "If you didn't try to create an account, you can ignore this email.",
  });

/** The "forgot password" email with the 6-digit code. */
export const sendResetCode = (email: string, name: string, code: string, minutes: number) =>
  sendCode(email, name, code, minutes, {
    subject: `${code} is your Art Emporium password reset code`,
    intro: "Use this code to set a new password for your account:",
    textIntro: "Enter it on the password reset page to choose a new password.",
    ignore: "If you didn't ask to reset your password, you can ignore this email. Your password stays the same.",
  });

function sendCode(email: string, name: string, code: string, minutes: number, copy: CodeCopy) {
  const first = name.trim().split(/\s+/)[0] || "there";
  const text = [
    `Hi ${first},`,
    "",
    `Your Art Emporium code is ${code}.`,
    `${copy.textIntro} It expires in ${minutes} minutes.`,
    "",
    copy.ignore,
  ].join("\n");
  const html = `<!doctype html>
<html><body style="margin:0;background:#f6f1e9;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1e9;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px 28px">
<tr><td style="font-family:Georgia,serif;font-size:22px;font-weight:bold;color:#1f3d2b">Art Emporium</td></tr>
<tr><td style="padding-top:20px;font-size:16px;line-height:1.6">Hi ${esc(first)},<br>${copy.intro}</td></tr>
<tr><td align="center" style="padding:24px 0">
<div style="display:inline-block;font-size:32px;letter-spacing:8px;font-weight:bold;color:#1f3d2b;background:#f6f1e9;border-radius:8px;padding:14px 22px">${code}</div>
</td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#4b5563">The code expires in ${minutes} minutes. ${copy.ignore}</td></tr>
</table>
</td></tr></table>
</body></html>`;
  return sendEmail({ email, name }, copy.subject, html, text);
}
