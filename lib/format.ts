export const inr = (n: number | null | undefined) => (n == null ? "" : `₹${n.toLocaleString("en-IN")}`);

export const durationLabel = (d: number, n: number) => (n ? `${n}N/${d}D` : `${d} Day${d > 1 ? "s" : ""}`);
/** Sort order for trip lists: shortest first (1N, 2N, 3N…), then cheapest. */
export const byDuration = <T extends { durationNights: number; durationDays: number; basePrice: number | null; salePrice: number | null }>(a: T, b: T) =>
  a.durationNights - b.durationNights || a.durationDays - b.durationDays || (a.salePrice ?? a.basePrice ?? 0) - (b.salePrice ?? b.basePrice ?? 0);

export const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
export const monthShort = (iso: string) => new Date(iso + "T00:00:00").toLocaleString("en-IN", { month: "short" });
export const dateShort = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
/** "Fri, 26 Sep" */
export const dateDay = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

// ---- Departure dates. ISO yyyy-mm-dd strings, computed in UTC so the server's timezone can't shift a day.
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const utc = (iso: string) => new Date(iso + "T00:00:00Z");
export const addDays = (iso: string, n: number) => new Date(utc(iso).getTime() + n * 864e5).toISOString().slice(0, 10);
export const weekdayOf = (iso: string) => utc(iso).getUTCDay();

/** Every `weekday` (0 = Sunday) strictly after `after`, up to and including `until`. */
export function weeklyDates(weekday: number, after: string, until: string): string[] {
  let d = addDays(after, ((weekday - weekdayOf(after) + 6) % 7) + 1);
  const out: string[] = [];
  for (; d <= until; d = addDays(d, 7)) out.push(d);
  return out;
}

/** "Every Friday" when the upcoming departures all fall on one weekday (3+ of them, two weeks apart or less on average), else null. */
export function repeatLabel(starts: string[]): string | null {
  if (starts.length < 3) return null;
  const w = weekdayOf(starts[0]);
  const days = (utc(starts[starts.length - 1]).getTime() - utc(starts[0]).getTime()) / 864e5;
  return days / (starts.length - 1) <= 14 && starts.every((s) => weekdayOf(s) === w) ? `Every ${WEEKDAYS[w]}` : null;
}

type TripPath = { slug: string; categorySlug: string | null; region: string | null; destinationSlug: string | null };
/** /{category}/{india|international}/{destination}/{trip}. Falls back to /trips/{slug} for unassigned trips. */
export const tripHref = (t: TripPath) =>
  t.categorySlug && t.region && t.destinationSlug ? `/${t.categorySlug}/${t.region}/${t.destinationSlug}/${t.slug}` : `/trips/${t.slug}`;

/** A destination whose trips all sit in one category shares that category's page; the rest have /destinations/{slug}. */
export const destinationHref = (d: { slug: string; region: string; categories: (string | null)[] }) => {
  const cats = d.categories.filter(Boolean);
  return cats.length === 1 ? `/${cats[0]}/${d.region}/${d.slug}` : `/destinations/${d.slug}`;
};

/** Trips abroad take only the advance online. Checkout adds GST but not TCS, so the team collects the balance and TCS. */
export const isAbroad = (region?: string | null) => region === "international";

/** Can this departure be booked online? Trips abroad stop 10 days before they leave, when the full balance is due. */
export const openOnline = (startDate: string, region?: string | null, now = new Date()) => {
  if (!isAbroad(region)) return true;
  const todayIst = new Date(now.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
  return (Date.parse(startDate) - Date.parse(todayIst)) / 864e5 > 10;
};

export const BATCH_LABEL: Record<string, string> = { available: "Available", filling_fast: "Filling fast", sold_out: "Sold out", closed: "Closed" };

/** Tag-driven collection pages (JW-style landing URLs). */
export const COLLECTIONS: Record<string, { tag?: string; sale?: boolean; title: string; intro: string }> = {
  "1n2d-trips": { tag: "1n2d", title: "1N/2D Trips", intro: "One-night weekend trips from Delhi: leave on Friday night, back early Monday morning." },
  "2n3d-trips": { tag: "2n3d", title: "2N/3D Trips", intro: "Two-night trips and treks from Delhi: leave on Friday night, back early Tuesday morning." },
  "3n4d-trips": { tag: "3n4d", title: "3N/4D Trips", intro: "Three-night trips and treks: most leave Delhi on Friday evening and are back on Wednesday morning." },
  "long-trips": { tag: "long", title: "5 Days & Longer", intro: "Longer trips: Ladakh road trips and multi-day Himalayan treks of five days or more." },
  "spiritual-trips": { tag: "spiritual", title: "Spiritual Trips", intro: "Group trips to temples and pilgrimage places in the Himalayas: Kedarnath, Tungnath, Kainchi Dham, Gangotri, Haridwar and more." },
  "best-sellers": { tag: "best-seller", title: "Best Sellers", intro: "Our most-booked group trips. Loved by travellers, run on repeat." },
  "early-bird-offers": { sale: true, title: "Early Bird Offers", intro: "Book early, pay less. Every trip currently running a discounted price." },
  "all-girls-trips": { tag: "all-girls", title: "All Girls Trips", intro: "Women-only group trips with female trip captains, safe stays and a squad you'll keep for life." },
  "honeymoon-trips": { tag: "honeymoon", title: "Honeymoon Trips", intro: "Private, unhurried escapes for two. Tell us your dates and we'll handle the rest." },
  "new-launches": { tag: "new-launch", title: "New Launches", intro: "Fresh routes we've just scouted. Be the first batch to go." },
  "long-weekend-trips": { tag: "long-weekend", title: "Long Weekend Trips", intro: "Make every long weekend count with quick, well-planned getaways." },
  "christmas-and-new-year-trips-and-treks": { tag: "xmas-new-year", title: "Christmas & New Year Trips", intro: "Ring in the new year in the mountains with bonfires, snow and your new favourite people." },
};

// Place tags whose display name isn't just the tag in title case.
const PLACE_NAMES: Record<string, string> = { mcleodganj: "McLeodganj", "valley-of-flowers": "Valley of Flowers", ladakh: "Leh Ladakh" };
export const placeName = (tag: string) => PLACE_NAMES[tag] ?? tag.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
