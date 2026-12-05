import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Small building blocks shared by the admin pages. Same palette and type
// scale as the storefront (globals.css), tuned for a work tool.

export const inputCls =
  "block min-h-11 w-full min-w-0 rounded-md border border-line bg-white px-3 text-base text-ink outline-none placeholder:text-muted/70 focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-red-600 disabled:bg-sand/50";

export const selectCls = `${inputCls} pr-8`;

const btnBase =
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";

export const btn = {
  primary: `${btnBase} bg-forest text-white hover:bg-forest-dark`,
  secondary: `${btnBase} border border-line bg-white text-ink hover:border-forest hover:text-forest`,
  danger: `${btnBase} border border-red-200 bg-white text-red-700 hover:bg-red-50`,
  ghost: `${btnBase} text-ink hover:bg-sand`,
};

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 lg:mb-7">
      <div className="min-w-0">
        <h1 className="font-serif text-h3 font-semibold">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className = "", children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={`rounded-xl border border-line bg-white ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CardTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="text-base font-semibold">{children}</h2>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  optional,
  children,
  className = "",
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-semibold">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

/** On/off switch. A real checkbox underneath, so it works with the keyboard. */
export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-3 ${disabled ? "opacity-50" : ""}`}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-[#d6cfc2] transition-colors peer-checked:bg-forest peer-focus-visible:ring-2 peer-focus-visible:ring-forest peer-focus-visible:ring-offset-2 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
    </label>
  );
}

const badgeTones = {
  green: "bg-[#dcebd9] text-forest",
  amber: "bg-[#fdf0d5] text-[#7a4f00]",
  blue: "bg-[#dde8f5] text-[#1f4b80]",
  red: "bg-red-50 text-red-800",
  grey: "bg-sand text-muted",
  brown: "bg-sand text-leather",
};

export type BadgeTone = keyof typeof badgeTones;

export function Badge({ tone = "grey", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeTones[tone]}`}>
      {children}
    </span>
  );
}

export const orderStatusTone: Record<string, BadgeTone> = {
  Confirmed: "brown",
  Processing: "amber",
  Shipped: "blue",
  Delivered: "green",
  Cancelled: "red",
};

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
      <p className="mx-auto font-semibold">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</div>}
    </div>
  );
}

export function FilterTabs({
  items,
  label,
}: {
  items: { href: string; label: string; count?: number; active: boolean }[];
  label: string;
}) {
  return (
    <nav aria-label={label} className="-mx-1 mb-4 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-muted hover:text-ink aria-[current=page]:border-forest aria-[current=page]:bg-forest aria-[current=page]:text-white"
        >
          {t.label}
          {t.count !== undefined && <span className="tabular-nums opacity-80">{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

export const formatDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  });

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-label="Loading">
      <div className="h-8 w-48 animate-pulse rounded bg-sand" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-sand/70" />
      ))}
    </div>
  );
}
