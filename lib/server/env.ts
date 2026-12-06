import "server-only";

// Server-only settings. Each one also accepts the older name used in .env.
const read = (...names: string[]) => {
  for (const n of names) {
    const v = process.env[n]?.trim();
    if (v) return v;
  }
  return "";
};

const required = (label: string, value: string) => {
  if (!value) throw new Error(`Missing environment variable: ${label} (see .env.example)`);
  return value;
};

export const env = {
  get supabaseUrl() {
    return required("NEXT_PUBLIC_SUPABASE_URL", read("NEXT_PUBLIC_SUPABASE_URL"));
  },
  get supabaseSecretKey() {
    return required("SUPABASE_SECRET_KEY", read("SUPABASE_SECRET_KEY", "SUPABASE_Secret_key"));
  },
  get imagekitPrivateKey() {
    return required("IMAGEKIT_PRIVATE_KEY", read("IMAGEKIT_PRIVATE_KEY"));
  },
  get imagekitPublicKey() {
    return required("NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY", read("NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY"));
  },
  get imagekitUrlEndpoint() {
    return required("NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT", read("NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT"));
  },
  /** Signs admin and customer login cookies. At least 32 characters. */
  get jwtSecret() {
    const s = required("JWT_SECRET", read("JWT_SECRET"));
    if (s.length < 32) throw new Error("JWT_SECRET must be at least 32 characters long.");
    return s;
  },
  get adminEmail() {
    return required("ADMIN_EMAIL", read("ADMIN_EMAIL")).toLowerCase();
  },
  get adminPassword() {
    return required("ADMIN_PASSWORD", read("ADMIN_PASSWORD"));
  },
  /** Online payment is offered only when both Razorpay keys are set. */
  get razorpayEnabled() {
    return Boolean(read("RAZORPAY_KEY_ID") && read("RAZORPAY_KEY_SECRET"));
  },
  get razorpayKeyId() {
    return required("RAZORPAY_KEY_ID", read("RAZORPAY_KEY_ID"));
  },
  get razorpayKeySecret() {
    return required("RAZORPAY_KEY_SECRET", read("RAZORPAY_KEY_SECRET"));
  },
  /** Shipping via Shiprocket is offered only when its API user and pickup address are set. */
  get shiprocketEnabled() {
    return Boolean(read("SHIPROCKET_EMAIL") && read("SHIPROCKET_PASSWORD") && read("SHIPROCKET_PICKUP_LOCATION"));
  },
  /** The API user from Shiprocket > Settings > API (not the main login). */
  get shiprocketEmail() {
    return required("SHIPROCKET_EMAIL", read("SHIPROCKET_EMAIL"));
  },
  get shiprocketPassword() {
    return required("SHIPROCKET_PASSWORD", read("SHIPROCKET_PASSWORD"));
  },
  /** The pickup address nickname in Shiprocket > Settings > Pickup Addresses. */
  get shiprocketPickupLocation() {
    return required("SHIPROCKET_PICKUP_LOCATION", read("SHIPROCKET_PICKUP_LOCATION"));
  },
  /** Optional: the Shiprocket channel orders are filed under. */
  get shiprocketChannelId() {
    const n = Number(read("SHIPROCKET_CHANNEL_ID"));
    return Number.isInteger(n) && n > 0 ? n : null;
  },
  /** The "Secret Key" set on the Shiprocket webhook; it comes back in the x-api-key header. */
  get shiprocketWebhookSecret() {
    return required("SHIPROCKET_WEBHOOK_SECRET", read("SHIPROCKET_WEBHOOK_SECRET"));
  },
  get brevoApiKey() {
    return required("BREVO_API_KEY", read("BREVO_API_KEY"));
  },
  /** A sender verified in Brevo > Senders, Domains & Dedicated IPs. */
  get brevoSender() {
    return {
      email: required("BREVO_SENDER_EMAIL", read("BREVO_SENDER_EMAIL")),
      name: read("BREVO_SENDER_NAME") || "Art Emporium",
    };
  },
  /** The secret typed in Razorpay Dashboard > Webhooks; signs every webhook call. */
  get razorpayWebhookSecret() {
    return required("RAZORPAY_WEBHOOK_SECRET", read("RAZORPAY_WEBHOOK_SECRET"));
  },
};
