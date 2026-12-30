// Trips abroad: group trips have fixed dates and online booking; private trips are planned on the traveller's own dates
// and start with a quote. A trip is private when it has the "private" tag in admin. No I/O here.
import type { PricingOption } from "@/db/schema";
import { COLLECTIONS, placeName } from "./format";
import { optionsForDate, tiersFor, unitPrice } from "./pricing";

export const PRIVATE_TAG = "private", COUPLE_TAG = "honeymoon", FAMILY_TAG = "family", ADVENTURE_TAG = "adventure", BEST_TAG = "private-best";
type Tagged = { tags: string[] };
export const isPrivate = (t: Tagged) => t.tags.includes(PRIVATE_TAG);

/** One word for who a trip suits, used on cards and in the filter. */
export const kindOf = (t: Tagged) =>
  !isPrivate(t) ? "Group trip" : t.tags.includes(COUPLE_TAG) ? "For two" : t.tags.includes(FAMILY_TAG) ? "Family" : t.tags.includes(ADVENTURE_TAG) ? "Adventure" : "Private trip";

/** Countries we plan on request. Once a country has a published trip, its own page takes over the tile. */
export const ON_REQUEST = [
  { slug: "singapore", name: "Singapore", image: "/uploads/2026/12/singapore-marina-bay.jpg" },
  { slug: "philippines", name: "Philippines", image: "/uploads/2026/12/philippines-lagoon.jpg" },
  { slug: "georgia", name: "Georgia", image: "/uploads/2026/12/georgia-gergeti-church.jpg" },
  { slug: "malaysia", name: "Malaysia", image: "/uploads/2026/12/malaysia-petronas-towers.jpg" },
  { slug: "kazakhstan", name: "Kazakhstan", image: "/uploads/2026/12/kazakhstan-big-almaty-lake.jpg" },
  { slug: "bhutan", name: "Bhutan", image: "/uploads/2026/12/bhutan-tigers-nest.jpg" },
  { slug: "new-zealand", name: "New Zealand", image: "/uploads/2026/12/new-zealand-milford-sound.jpg" },
];

const NOT_PLACES = new Set([PRIVATE_TAG, FAMILY_TAG, ADVENTURE_TAG, BEST_TAG, ...Object.values(COLLECTIONS).map((c) => c.tag)]);
/** "Hanoi · Da Nang · Phu Quoc", from the trip's place tags. The country itself is left out unless that leaves one place. */
export function placesOf(tags: string[], country?: string | null) {
  const all = tags.filter((x) => !NOT_PLACES.has(x)), inside = all.filter((x) => x !== country);
  return (inside.length > 1 ? inside : all).map(placeName);
}

type Batch = { startDate: string; priceOverride: number | null; tierPrices: Record<string, number> | null };
/** The lowest price per person on a departure, the list price it replaces, and the last day it applies. */
export function departurePrice(trip: { pricing: PricingOption[]; basePrice: number | null; salePrice: number | null }, b: Batch, todayIst: string) {
  const offers = optionsForDate(trip.pricing.filter((p) => p.tiers.length), b.startDate).flatMap((o) => {
    const over = !!o.saleUntil && o.saleUntil < todayIst; // the morning cron clears it; don't show it until then
    return tiersFor(o.tiers, b).map((x) => {
      const price = unitPrice(over ? { ...x, salePrice: null } : x, b);
      return { price, label: x.label, was: x.price > price ? x.price : null, until: !over && x.price > price ? o.saleUntil ?? null : null };
    });
  });
  const price = trip.salePrice ?? trip.basePrice;
  return offers.sort((x, y) => x.price - y.price)[0] ?? (price ? { price, label: null, was: trip.salePrice ? trip.basePrice : null, until: null } : null);
}
