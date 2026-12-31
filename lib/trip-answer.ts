import { addDays, byDuration } from "./format";

type Batch = { startDate: string; endDate: string; status: string; label: string | null; tierPrices: Record<string, number> | null };

/** Price with GST added, rounded the way checkout does it. */
export const withGst = (price: number, percent: number) => price + Math.round((price * percent) / 100);

/** Lowest bookable price per holiday label until the season ends: [["New Year", 6899]]. 0 = option not offered that date. */
export function holidayPrices(batches: Batch[], seasonEnd: string | null): [string, number][] {
  const low = new Map<string, number>();
  for (const b of batches) {
    if (!seasonEnd || !b.label || b.status === "sold_out" || b.startDate > seasonEnd) continue;
    const prices = Object.values(b.tierPrices ?? {}).filter((v) => v > 0);
    if (prices.length) low.set(b.label, Math.min(low.get(b.label) ?? Infinity, ...prices));
  }
  return [...low];
}

/**
 * The day a departure is back, or null when the saved end date doesn't fit the itinerary.
 * An itinerary with one entry more than the trip's days opens with the overnight journey, so it ends a day later.
 */
export function returnDate(b: { startDate: string; endDate: string }, days: number, itineraryLength: number) {
  const back = addDays(b.startDate, itineraryLength > days ? days + 1 : days - 1);
  return back === b.endDate ? back : null;
}

/** Safety facts, only from the trip's own inclusions. A coordinator or a phone line alone isn't enough for a section. */
const GEAR = /oxygen|first.?aid|medical kit|safety gear|helmet|mechanic|crampon|certified/i;
const PEOPLE = /24x7|(captain|leader) throughout/i;
export function safetyFacts(includes: string[]) {
  return includes.some((x) => GEAR.test(x)) ? includes.filter((x) => GEAR.test(x) || PEOPLE.test(x)) : [];
}

/** Next Friday in India (today counts), as yyyy-mm-dd. */
export function thisFriday(now = new Date()) {
  const today = new Date(now.getTime() + 5.5 * 36e5).toISOString().slice(0, 10);
  return addDays(today, (5 - new Date(today + "T00:00:00Z").getUTCDay() + 7) % 7);
}

type Leaving = { tripId: number; status: string; priceOverride: number | null; tierPrices: Record<string, number> | null };
type Leaver = { id: number; startLocation: string | null; salePrice: number | null; basePrice: number | null; durationDays: number; durationNights: number };

/** Trips from Delhi NCR leaving on one date, shortest first, each with its price for that date. */
export function leavingFrom<T extends Leaver, D extends Leaving>(trips: T[], departures: D[]) {
  return trips.filter((t) => /^(delhi|noida|gurugram|gurgaon|ghaziabad)/i.test(t.startLocation ?? "")).sort(byDuration).flatMap((t) => {
    const d = departures.find((x) => x.tripId === t.id);
    if (!d) return [];
    const special = Object.values(d.tierPrices ?? {}).filter((v) => v > 0);
    return [{ t, d, price: special.length ? Math.min(...special) : d.priceOverride ?? t.salePrice ?? t.basePrice }];
  });
}
