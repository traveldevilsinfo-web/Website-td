import { MONTHS } from "./format";

type Named = { title: string; startLocation: string | null; durationNights: number; durationDays: number };

/** What the trip is called without its "(2N/3D)", and whether it is a trek, a bike trip or a trip. */
function parts(t: Named, category?: string | null) {
  const name = t.title.replace(/\s*\(\d+N\/\d+D\)\s*$/, "").trim();
  const trek = /\btrek\b/i.test(name) || category === "treks";
  return { name, trek, bike: category === "biking-trips", start: t.startLocation?.replace(/\s+airport$/i, "").trim() || null };
}

/** Search title when none is set in admin: "Chakrata Trip from Delhi: 1N/2D Group Trip". Kept to 60 characters before the brand if it can be. */
export function tripTitle(t: Named, category?: string | null) {
  const { name, trek, bike, start } = parts(t, category);
  const short = name.split(":")[0].trim(); // "Meghalaya: Shillong Dawki…" → "Meghalaya"
  const build = (kind: string, tail: string) =>
    `${short}${new RegExp(`\\b${kind}\\b`, "i").test(short) ? "" : ` ${kind}`}${start ? ` from ${start}` : ""}: ${t.durationNights}N/${t.durationDays}D${tail}`;
  const kind = trek ? "Trek" : "Trip";
  const tries = [start === "Delhi" && !bike && build(kind, ` Group ${kind}`), build(bike ? "Bike Trip" : kind, ""), build(kind, "")].filter((x): x is string => !!x);
  return tries.find((x) => x.length <= 60) ?? tries[tries.length - 1];
}

/** The two parts of a trip page's H1: the place name in big type, "group trip from Delhi" in small type. */
export function tripHeading(t: Named, category?: string | null) {
  const { name, trek, bike, start } = parts(t, category);
  return { big: name.replace(/\s+trek$/i, ""), small: `group ${trek ? "trek" : bike ? "bike trip" : "trip"}${start ? ` from ${start}` : ""}` };
}

/** Search title and H1 of the main listing pages. A title set in admin still wins. */
export const LISTING_TITLES: Record<string, { title: string; h1: string }> = {
  "weekend-getaways": { title: "Weekend Trips from Delhi: Friday Group Departures", h1: "Weekend trips from Delhi" },
  "backpacking-trips": { title: "Backpacking Trips from Delhi: Group Departures", h1: "Backpacking trips from Delhi" },
  treks: { title: "Himalayan Group Treks: Dates and Prices", h1: "Himalayan group treks" },
  "corporate-trips": { title: "Corporate Offsites and Team Outings from Delhi NCR", h1: "Corporate offsites and team outings" },
};

/** "Group Trips from Delhi in January 2027": the year comes from the departures listed on that page. */
export function monthTitle(month: string, trips: { startLocation: string | null; batches: { start: string }[] }[]) {
  const mm = `-${String(MONTHS.indexOf(month) + 1).padStart(2, "0")}-`;
  const years = [...new Set(trips.flatMap((t) => t.batches.filter((b) => b.start.slice(4, 8) === mm).map((b) => b.start.slice(0, 4))))].sort();
  const from = trips.some((t) => t.startLocation === "Delhi") ? " from Delhi" : "";
  const tail = `${from} in ${month[0].toUpperCase()}${month.slice(1)}${years.length ? ` ${years.join(" and ")}` : ""}`;
  return { title: `Group Trips${tail}`, h1: `Group trips${tail}` };
}
