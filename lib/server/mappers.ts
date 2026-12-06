import "server-only";
import { DEFAULT_DELIVERY, DEFAULT_STORE } from "../data";
import type {
  Category,
  Coupon,
  DeliverySettings,
  HeroSlide,
  Order,
  Product,
  ProductColor,
  StoreSettings,
} from "../types";

/* eslint-disable @typescript-eslint/no-explicit-any -- rows come untyped from Supabase */

export const PRODUCT_COLUMNS =
  "id, slug, name, category_id, images, price, mrp, stock, low_stock_at, colors, description, highlights, is_featured, is_new, is_active, sort_order, categories(slug)";

export const toCategory = (r: any): Category => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  image: r.image ?? "",
  sortOrder: r.sort_order ?? 0,
  isActive: !!r.is_active,
});

const toColor = (c: any): ProductColor => ({
  id: String(c?.id ?? ""),
  name: String(c?.name ?? ""),
  hex: String(c?.hex ?? "#8b4a2b"),
  images: Array.isArray(c?.images) ? c.images.filter((x: unknown) => typeof x === "string") : [],
  stock: Math.max(0, Number(c?.stock) || 0),
});

export const toProduct = (r: any, stats?: { rating: number; reviews: number }): Product => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  category: r.categories?.slug ?? "",
  categoryId: r.category_id ?? null,
  images: r.images ?? [],
  price: r.price,
  mrp: r.mrp,
  stock: r.stock ?? 0,
  lowStockAt: r.low_stock_at ?? 3,
  colors: Array.isArray(r.colors) ? r.colors.map(toColor).filter((c: ProductColor) => c.id) : [],
  description: r.description ?? "",
  highlights: r.highlights ?? [],
  featured: !!r.is_featured,
  isNew: !!r.is_new,
  isActive: !!r.is_active,
  sortOrder: r.sort_order ?? 0,
  rating: stats?.rating ?? 0,
  reviews: stats?.reviews ?? 0,
});

export const toHeroSlide = (r: any): HeroSlide => ({
  id: r.id,
  eyebrow: r.eyebrow ?? "",
  title: r.title ?? "",
  subtitle: r.subtitle ?? "",
  buttonLabel: r.button_label ?? "",
  buttonHref: r.button_href ?? "",
  imageDesktop: r.image_desktop ?? "",
  imageMobile: r.image_mobile ?? "",
  imageAlt: r.image_alt ?? "",
  sortOrder: r.sort_order ?? 0,
  isActive: !!r.is_active,
});

export const toOrder = (r: any): Order => ({
  id: r.id,
  orderNumber: r.order_number,
  customerId: r.customer_id ?? null,
  customerName: r.customer_name,
  phone: r.phone,
  email: r.email ?? "",
  address: r.address,
  city: r.city,
  state: r.state,
  pincode: r.pincode,
  notes: r.notes ?? "",
  items: r.items ?? [],
  subtotal: r.subtotal,
  discount: r.discount ?? 0,
  couponCode: r.coupon_code ?? null,
  deliveryFee: r.delivery_fee ?? 0,
  total: r.total,
  paymentMethod: r.payment_method === "Online" ? "Online" : "COD",
  paymentStatus: r.payment_status,
  razorpayPaymentId: r.razorpay_payment_id ?? null,
  shipment: r.shiprocket_order_id
    ? {
        shiprocketOrderId: r.shiprocket_order_id,
        shipmentId: r.shiprocket_shipment_id ?? null,
        awb: r.awb_code ?? null,
        courier: r.courier_name ?? null,
        status: r.shipment_status ?? null,
        trackingUrl: r.awb_code ? `https://shiprocket.co/tracking/${encodeURIComponent(r.awb_code)}` : null,
        updatedAt: r.shipment_updated_at ?? null,
      }
    : null,
  status: r.status,
  adminNote: r.admin_note ?? "",
  createdAt: r.created_at,
});

export const toCoupon = (r: any): Coupon => ({
  id: r.id,
  code: r.code,
  description: r.description ?? "",
  kind: r.kind,
  value: r.value,
  minOrder: r.min_order ?? 0,
  maxDiscount: r.max_discount ?? null,
  startsAt: r.starts_at ?? null,
  expiresAt: r.expires_at ?? null,
  usageLimit: r.usage_limit ?? null,
  usedCount: r.used_count ?? 0,
  isActive: !!r.is_active,
  showAtCheckout: !!r.show_at_checkout,
});

export const toStore = (v: any): StoreSettings => ({ ...DEFAULT_STORE, ...(v ?? {}) });
export const toDelivery = (v: any): DeliverySettings => ({ ...DEFAULT_DELIVERY, ...(v ?? {}) });
