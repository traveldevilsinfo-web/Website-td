"use server";

import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { errorMessage, form, type ActionState } from "@/lib/admin";
import { requireUser } from "@/lib/auth";
import { db, t } from "@/lib/db";
import { CITIES, fareKey, FLIGHTS, type Fares } from "@/lib/flights";
import { istToday } from "@/lib/ops-rules";
import { getFares } from "@/lib/settings";

/** Upcoming departures of the trips that show flights. */
export async function flightDates() {
  await requireUser();
  return db.select({ slug: t.trips.slug, title: t.trips.title, start: t.tripBatches.startDate, end: t.tripBatches.endDate })
    .from(t.tripBatches).innerJoin(t.trips, eq(t.trips.id, t.tripBatches.tripId))
    .where(and(inArray(t.trips.slug, Object.keys(FLIGHTS)), eq(t.trips.status, "published"), gte(t.tripBatches.startDate, istToday())))
    .orderBy(asc(t.tripBatches.startDate));
}

/** A new or changed price is dated today; an untouched one keeps its date unless its row is ticked. Past departures drop out. */
export async function saveFares(_prev: ActionState, f: FormData): Promise<ActionState> {
  await requireUser();
  const r = form(f), today = istToday();
  try {
    const [dates, old] = await Promise.all([flightDates(), getFares()]);
    const value: Fares = {};
    for (const d of dates) for (const c of CITIES) {
      const key = fareKey(d.slug, d.start, c.code), was = old[key];
      const price = f.has(key) ? r.int(key) : was?.price ?? null; // a departure added while the form was open keeps what it had
      if (price == null) continue;
      if (price < 3000 || price > 300000) return { ok: false, message: `${d.title}, ${c.name}: type the full return price in rupees.` };
      value[key] = { price, on: was?.price === price && !r.bool(`same|${d.slug}|${d.start}`) ? was.on : today };
    }
    await db.insert(t.settings).values({ key: "flights", value }).onConflictDoUpdate({ target: t.settings.key, set: { value } });
  } catch (e) {
    return { ok: false, message: errorMessage(e) };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Flight prices saved ✓" };
}
