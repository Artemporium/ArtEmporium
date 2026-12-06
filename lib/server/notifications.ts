import "server-only";
import { formatINR } from "../data";
import { PAYMENT_METHOD_LABEL, type Order } from "../types";
import { sendEmail } from "./brevo";
import { toOrder } from "./mappers";
import { db } from "./supabase";

// "New order" emails to the shop. The address is set in Admin > Settings and
// kept under its own settings key, so it never reaches the storefront.

export type NotificationSettings = { orderEmail: string; orderEmailsOn: boolean };

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  orderEmail: "Artemporium1111@gmail.com",
  orderEmailsOn: true,
};

export async function getNotificationSettings(): Promise<NotificationSettings> {
  const { data } = await db().from("settings").select("value").eq("key", "notifications").maybeSingle();
  const v = (data?.value ?? {}) as Partial<NotificationSettings>;
  return {
    orderEmail: typeof v.orderEmail === "string" && v.orderEmail ? v.orderEmail : DEFAULT_NOTIFICATIONS.orderEmail,
    orderEmailsOn: typeof v.orderEmailsOn === "boolean" ? v.orderEmailsOn : DEFAULT_NOTIFICATIONS.orderEmailsOn,
  };
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function orderEmail(o: Order, adminUrl: string | null) {
  const paid = o.paymentMethod === "Online" ? `Paid online (${o.razorpayPaymentId ?? "Razorpay"})` : "Cash on Delivery";
  const subject = `New order ${o.orderNumber}: ${formatINR(o.total)}, ${o.paymentMethod === "Online" ? "Paid Online" : "COD"}`;
  const line = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:4px 0;color:#4b5563">${label}</td><td align="right" style="padding:4px 0;${bold ? "font-weight:bold" : ""}">${value}</td></tr>`;

  const items = o.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)}${i.colorName ? ` <span style="color:#4b5563">(${esc(i.colorName)})</span>` : ""}<br><span style="color:#4b5563">Qty ${i.qty} × ${formatINR(i.price)}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #eee;white-space:nowrap">${formatINR(i.price * i.qty)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html><body style="margin:0;background:#f6f1e9;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1e9;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;padding:28px 24px;font-size:15px;line-height:1.5">
<tr><td style="font-family:Georgia,serif;font-size:20px;font-weight:bold;color:#1f3d2b">New order ${esc(o.orderNumber)}</td></tr>
<tr><td style="padding-top:4px;color:#4b5563">${esc(paid)} · ${o.items.reduce((s, i) => s + i.qty, 0)} item(s)</td></tr>
<tr><td style="padding-top:18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table></td></tr>
<tr><td style="padding-top:10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${line("Subtotal", formatINR(o.subtotal))}
${o.discount > 0 ? line(`Coupon ${esc(o.couponCode ?? "")}`, `− ${formatINR(o.discount)}`) : ""}
${line("Delivery", o.deliveryFee ? formatINR(o.deliveryFee) : "Free")}
${line("Total", formatINR(o.total), true)}
</table></td></tr>
<tr><td style="padding-top:18px;font-weight:bold">Customer</td></tr>
<tr><td style="padding-top:4px">${esc(o.customerName)}<br>${esc(o.phone)}${o.email ? `<br>${esc(o.email)}` : ""}<br>${esc(o.address)}<br>${esc(o.city)}, ${esc(o.state)} ${esc(o.pincode)}</td></tr>
${o.notes ? `<tr><td style="padding-top:12px"><strong>Customer note:</strong> ${esc(o.notes)}</td></tr>` : ""}
${adminUrl ? `<tr><td style="padding-top:22px"><a href="${esc(adminUrl)}" style="display:inline-block;background:#1f3d2b;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:6px">Open in Admin</a></td></tr>` : ""}
</table></td></tr></table></body></html>`;

  const text = [
    `New order ${o.orderNumber}`,
    `${paid}`,
    "",
    ...o.items.map((i) => `${i.name}${i.colorName ? ` (${i.colorName})` : ""} x ${i.qty} = ${formatINR(i.price * i.qty)}`),
    "",
    `Total: ${formatINR(o.total)} (${PAYMENT_METHOD_LABEL[o.paymentMethod]})`,
    "",
    `${o.customerName}, ${o.phone}${o.email ? `, ${o.email}` : ""}`,
    `${o.address}, ${o.city}, ${o.state} ${o.pincode}`,
    ...(o.notes ? ["", `Note: ${o.notes}`] : []),
    ...(adminUrl ? ["", adminUrl] : []),
  ].join("\n");

  return { subject, html, text };
}

/**
 * Emails the shop about a new order. Never throws: a failed email must not
 * break checkout. `origin` (e.g. https://example.com) adds an admin link.
 */
export async function notifyNewOrder(orderId: string, origin?: string | null) {
  try {
    const settings = await getNotificationSettings();
    if (!settings.orderEmailsOn || !settings.orderEmail) return;
    const { data } = await db().from("orders").select("*").eq("id", orderId).maybeSingle();
    if (!data) return;
    const order = toOrder(data);
    const msg = orderEmail(order, origin ? `${origin}/admin/orders/${order.id}` : null);
    await sendEmail({ email: settings.orderEmail, name: "Art Emporium" }, msg.subject, msg.html, msg.text);
  } catch (err) {
    console.error(`[notify] Could not email the shop about order ${orderId}`, err);
  }
}

/** A sample email to check the address works (Admin > Settings). */
export async function sendTestOrderEmail(to: string) {
  await sendEmail(
    { email: to, name: "Art Emporium" },
    "Test: Art Emporium order emails are working",
    `<p style="font-family:Arial,sans-serif;font-size:15px">This is a test. New order emails from your website will arrive at this address.</p>`,
    "This is a test. New order emails from your website will arrive at this address.",
  );
}
