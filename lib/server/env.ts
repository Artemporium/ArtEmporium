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
};
