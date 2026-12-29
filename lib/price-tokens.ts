import type { PricingOption } from "@/db/schema";
import { inr } from "./format";

/**
 * Live prices inside written text, so guides never go out of date:
 *   {{price:chakrata}}                → the trip's regular "starting from" price
 *   {{price:chakrata:double}}         → that sharing option; every word must match the package or option name,
 *   {{price:leh-to-leh-turtuk-5n6d:suv triple}}   and they must point at one single price
 * Regular prices only: no sale or Christmas / New Year prices.
 */
export type PricedTrip = { slug: string; basePrice: number | null; pricing: PricingOption[] };

const TOKEN = /\{\{([^{}]*)\}\}/g;

/** Price text for the inside of a token, or null when it can't be resolved (typo, unpublished trip, ambiguous option). */
export function resolveToken(body: string, trips: Map<string, PricedTrip>): string | null {
  const m = body.trim().match(/^price:([a-z0-9-]+)(?::(.+))?$/i);
  const trip = m && trips.get(m[1].toLowerCase());
  if (!trip) return null;
  if (!m[2]) return trip.basePrice ? inr(trip.basePrice) : null;
  const words = m[2].toLowerCase().split(/\s+/).filter(Boolean);
  const hits = new Set(trip.pricing.filter((p) => !p.from) // dated groups are holiday prices
    .flatMap((p) => p.tiers.filter((t) => words.every((w) => `${p.name} ${t.label}`.toLowerCase().includes(w))).map((t) => t.price)));
  return hits.size === 1 ? inr([...hits][0]) : null;
}

/** Every token in the value (deep) that can't be resolved. `npm run build` stops if there are any. */
export function badTokens(value: unknown, trips: Map<string, PricedTrip>): string[] {
  return [...(JSON.stringify(value) ?? "").matchAll(TOKEN)].filter((m) => m[1].includes("price") && resolveToken(m[1], trips) === null).map((m) => m[0]);
}

export const hasTokens = (value: unknown) => /\{\{[^{}]*price/.test(JSON.stringify(value) ?? "");

/** Copy of the value with every price token filled in. A bad one reads "price on request", never the raw token. */
export function fillTokens<T>(value: T, trips: Map<string, PricedTrip>): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") return v.replace(TOKEN, (raw, body: string) => (body.includes("price") ? resolveToken(body, trips) ?? "price on request" : raw));
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object" && !(v instanceof Date)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}
