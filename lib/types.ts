// Shapes shared by the storefront, the admin panel and the API.
// Safe to import from client components (no server code here).

export type Category = {
  id: string;
  slug: string;
  name: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
};

export type ProductColor = {
  /** Stable id, kept in carts and orders (e.g. "tan"). */
  id: string;
  name: string;
  /** Swatch colour, e.g. "#8b4a2b". */
  hex: string;
  /** Photos of this colour. Empty means "use the product photos". */
  images: string[];
  stock: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Category slug ("" if the product has no category). */
  category: string;
  categoryId: string | null;
  /** First image is the main one. */
  images: string[];
  price: number;
  mrp: number;
  /** Used only when the product has no colours. */
  stock: number;
  lowStockAt: number;
  colors: ProductColor[];
  description: string;
  highlights: string[];
  featured: boolean;
  isNew: boolean;
  isActive: boolean;
  sortOrder: number;
  /** Average of approved reviews (0 when there are none). */
  rating: number;
  /** Number of approved reviews. */
  reviews: number;
};

export type StoreSettings = {
  phone: string;
  email: string;
  /** WhatsApp number with country code, digits only, e.g. "918290443287". */
  whatsapp: string;
  address: string;
  instagramHandle: string;
  instagram: string;
  facebook: string;
  youtube: string;
  linkedin: string;
};

export type DeliverySettings = {
  /** Flat delivery charge in rupees. */
  flatFee: number;
  /** Delivery is free when the order (after discount) reaches this. 0 = never free. */
  freeAbove: number;
  /** Shown in the cart and checkout, e.g. "Delivered in 5–7 working days". */
  estimate: string;
};

export type HeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  buttonHref: string;
  imageDesktop: string;
  imageMobile: string;
  imageAlt: string;
  sortOrder: number;
  isActive: boolean;
};

export type PublicReview = {
  id: string;
  name: string;
  title: string;
  body: string;
  rating: number;
  createdAt: string;
};

export type Testimonial = { name: string; rating: number; quote: string };

export const ORDER_STATUSES = ["Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["Pending", "Paid", "Refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type PaymentMethod = "COD" | "Online";

/** The order's Shiprocket booking, once the admin has sent it. */
export type Shipment = {
  shiprocketOrderId: string;
  shipmentId: string | null;
  awb: string | null;
  courier: string | null;
  /** Shiprocket's own wording, e.g. "IN TRANSIT", "DELIVERED". */
  status: string | null;
  trackingUrl: string | null;
  updatedAt: string | null;
};
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  COD: "Cash on Delivery",
  Online: "Paid Online",
};

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  color: string | null;
  colorName: string | null;
  image: string;
  qty: number;
  price: number;
  mrp: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  customerId: string | null;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  /** Razorpay payment id (pay_...) for online orders. */
  razorpayPaymentId: string | null;
  shipment: Shipment | null;
  status: OrderStatus;
  adminNote: string;
  createdAt: string;
};

export type Coupon = {
  id: string;
  code: string;
  description: string;
  kind: "percent" | "flat";
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  /** Suggested on the checkout page once the cart reaches minOrder. */
  showAtCheckout: boolean;
};

/** What the storefront needs on every page. */
export type StoreData = {
  products: Product[];
  categories: Category[];
  store: StoreSettings;
  delivery: DeliverySettings;
};
