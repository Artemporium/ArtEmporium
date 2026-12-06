// Plain constants, safe in the browser (the admin's parcel form uses them).

/** Shiprocket's list of orders waiting for a courier ("Ship Now"). */
export const SHIPROCKET_NEW_ORDERS_URL = "https://app.shiprocket.in/seller/orders/new";

/** Pre-filled parcel size in cm; the admin changes it per order. */
export const DEFAULT_PARCEL_CM = { length: 35, breadth: 30, height: 10 };
const KG_PER_ITEM = 0.5;

export function estimateParcelKg(units: number) {
  return Math.max(0.1, Math.round(Math.max(1, units) * KG_PER_ITEM * 100) / 100);
}

export type Parcel = { length: number; breadth: number; height: number; weight: number };
