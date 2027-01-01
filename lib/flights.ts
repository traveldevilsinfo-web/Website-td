// "Flights for this trip" on the group trips abroad: the airports guests fly into and home from, the link to Google Flights,
// and the return fares the team types in (Admin > Flight prices). No I/O here.
export const CITIES = [{ code: "DEL", name: "Delhi" }, { code: "BOM", name: "Mumbai" }, { code: "BLR", name: "Bengaluru" }];

type Airport = { code: string; name: string };
/** `land` is the arrival rule from the trip's own page, so a fare that lands too late is never the one we quote. */
export const FLIGHTS: Record<string, { into: Airport; home: Airport; land: string }> = {
  "thailand-full-moon": { into: { code: "HKT", name: "Phuket" }, home: { code: "KBV", name: "Krabi" }, land: "by 1 PM" },
  "sri-lanka-group-trip": { into: { code: "CMB", name: "Colombo" }, home: { code: "CMB", name: "Colombo" }, land: "by 11 AM" },
  "vietnam-group-trip": { into: { code: "HAN", name: "Hanoi" }, home: { code: "PQC", name: "Phu Quoc" }, land: "in time for the evening plan" },
  "bali-gili-group-trip": { into: { code: "DPS", name: "Bali" }, home: { code: "DPS", name: "Bali" }, land: "in time for the transfer to Ubud" },
  "dubai-group-trip": { into: { code: "DXB", name: "Dubai" }, home: { code: "DXB", name: "Dubai" }, land: "in time for the evening cruise" },
};

/** A typed fare: rupees per adult, there and back, and the day someone checked it. */
export type Fare = { price: number; on: string };
export type Fares = Record<string, Fare>;
export const fareKey = (slug: string, start: string, city: string) => `${slug}|${start}|${city}`;

/** Fares move daily, so one that is over 10 days old is not shown. */
export const FARE_DAYS = 10;
export const freshFare = (f: Fare | undefined, todayIst: string): Fare | null =>
  f && f.price > 0 && f.on <= todayIst && (Date.parse(todayIst) - Date.parse(f.on)) / 864e5 <= FARE_DAYS ? f : null;

/**
 * Google Flights with both flights filled in, in rupees, for one adult. Google's own `tfs` format (a small protobuf message, base64url):
 * it is the only link that can hold a trip home from another city. If Google ever changes it, the page still opens, just empty.
 */
export function googleFlights(city: string, into: string, home: string, out: string, back: string) {
  const field = (n: number, body: number[]) => { const tag = (n << 3) | 2; return [...(tag > 127 ? [(tag & 127) | 128, tag >> 7] : [tag]), body.length, ...body]; };
  const num = (n: number, v: number) => { const tag = n << 3; return [...(tag > 127 ? [(tag & 127) | 128, tag >> 7] : [tag]), v]; };
  const text = (s: string) => [...s].map((c) => c.charCodeAt(0));
  const leg = (day: string, a: string, b: string) => field(3, [...field(2, text(day)), ...field(13, field(2, text(a))), ...field(14, field(2, text(b)))]);
  const bytes = [...leg(out, city, into), ...leg(back, home, city), ...num(8, 1), ...num(9, 1), ...num(19, into === home ? 1 : 3)];
  const tfs = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `https://www.google.com/travel/flights?${new URLSearchParams({ tfs, curr: "INR", gl: "IN", hl: "en" })}`;
}
