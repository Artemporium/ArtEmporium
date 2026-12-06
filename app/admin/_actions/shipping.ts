"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/server/session";
import { refreshShipment, sendToShiprocket } from "@/lib/server/shiprocket";
import type { Parcel } from "@/lib/shipping";
import { attempt, fail, type ActionResult } from "./shared";

const shiprocketError = (e: unknown) => fail(`Shiprocket: ${e instanceof Error ? e.message : "request failed"}`);

export async function shipWithShiprocket(id: string, parcel: Parcel): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const dims = [parcel?.length, parcel?.breadth, parcel?.height, parcel?.weight];
    if (dims.some((v) => typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > 500)) {
      return fail("Enter the parcel length, breadth, height (cm) and weight (kg), all above 0.");
    }
    try {
      const error = await sendToShiprocket(id, parcel);
      if (error) return fail(error);
    } catch (e) {
      return shiprocketError(e);
    }
    refresh();
    return { ok: true };
  });
}

export async function refreshShiprocket(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    try {
      await refreshShipment(id);
    } catch (e) {
      return shiprocketError(e);
    }
    refresh();
    return { ok: true };
  });
}
