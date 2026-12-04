import { getProduct, type Product } from "./data";

export type CartLine = { product: Product; qty: number; lineTotal: number; lineMrp: number };

/** Turns { slug: qty } into priced lines, skipping unknown products. */
export function cartLines(items: Record<string, number>): CartLine[] {
  return Object.entries(items).flatMap(([slug, qty]) => {
    const product = getProduct(slug);
    if (!product || !Number.isInteger(qty) || qty < 1) return [];
    return [{ product, qty, lineTotal: product.price * qty, lineMrp: product.mrp * qty }];
  });
}

export function cartTotals(lines: CartLine[]) {
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const mrp = lines.reduce((s, l) => s + l.lineMrp, 0);
  return { subtotal, mrp, savings: mrp - subtotal, count: lines.reduce((s, l) => s + l.qty, 0) };
}

/** Indian mobile number: 10 digits starting 6–9, optional +91 / 0 prefix. */
export const normalisePhone = (raw: string) => {
  const digits = raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
};

export const isPincode = (raw: string) => /^[1-9]\d{5}$/.test(raw.trim());
