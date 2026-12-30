import { ON_REQUEST } from "./international";
import "server-only";
import { cache } from "react";
import { and, arrayContains, asc, desc, eq, gte, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db, t } from "./db";
import { fillTokens, hasTokens } from "./price-tokens";

const today = () => new Date().toISOString().slice(0, 10);

/** Christmas & New Year pricing season: 1 Dec to 3 Jan. While it runs, "Starting from" shows a trip's lowest festive
 *  departure price (the per-date prices set in admin on departures labelled Christmas / New Year). Null outside it. */
export function festiveSeason(now = new Date()) {
  const d = now.toISOString().slice(0, 10), y = now.getUTCFullYear();
  if (d >= `${y}-12-01`) return { from: `${y}-12-01`, to: `${y + 1}-01-03` };
  if (d <= `${y}-01-03`) return { from: `${y - 1}-12-01`, to: `${y}-01-03` };
  return null;
}

/** A trip's lowest festive per-date price still bookable, as SQL (null outside the season). 0 means "option not offered
 *  that date", so it is skipped. */
const holidayPriceSql = () => {
  const fs = festiveSeason();
  return fs ? sql<number | null>`(
    select min(e.value::numeric)::int from ${t.tripBatches} b, jsonb_each_text(b.tier_prices) e
    where b.trip_id = ${t.trips.id} and b.label is not null and b.status not in ('closed', 'sold_out')
      and b.start_date >= ${today()} and b.start_date <= ${fs.to} and e.value::numeric > 0
  )` : sql<number | null>`null::int`;
};

/** Fills {{price:…}} in written text with today's regular prices. Content without a token costs nothing extra. */
const pricedTrips = cache(async () => new Map((await db.select({ slug: t.trips.slug, basePrice: t.trips.basePrice, pricing: t.trips.pricing })
  .from(t.trips).where(eq(t.trips.status, "published"))).map((x) => [x.slug, x])));
const withPrices = async <T>(content: T): Promise<T> => (hasTokens(content) ? fillTokens(content, await pricedTrips()) : content);

/** Card-sized trip + its URL parts + next departures. */
export type TripCardData = Awaited<ReturnType<typeof getTrips>>[number];

export const getTrips = cache(async (f: {
  category?: string; region?: string; destination?: string; tag?: string; sale?: boolean; featured?: boolean; q?: string;
  ids?: number[]; excludeId?: number; limit?: number;
} = {}) => {
  const where: SQL[] = [eq(t.trips.status, "published")];
  if (f.category) where.push(eq(t.categories.slug, f.category));
  if (f.region) where.push(eq(t.destinations.region, f.region as "india" | "international"));
  if (f.destination) where.push(eq(t.destinations.slug, f.destination));
  if (f.tag) where.push(arrayContains(t.trips.tags, [f.tag]));
  if (f.featured) where.push(eq(t.trips.featured, true));
  if (f.sale) where.push(sql`${t.trips.salePrice} is not null`);
  if (f.ids) where.push(inArray(t.trips.id, f.ids.length ? f.ids : [-1]));
  if (f.excludeId) where.push(sql`${t.trips.id} <> ${f.excludeId}`);
  if (f.q) where.push(or(ilike(t.trips.title, `%${f.q}%`), ilike(t.destinations.name, `%${f.q}%`), sql`${f.q.toLowerCase()} = any(${t.trips.tags})`)!);

  const rows = await db
    .select({
      holidayPrice: holidayPriceSql(),
      id: t.trips.id, slug: t.trips.slug, title: t.trips.title, coverImage: t.trips.coverImage, gallery: t.trips.gallery,
      basePrice: t.trips.basePrice, salePrice: t.trips.salePrice, durationDays: t.trips.durationDays, durationNights: t.trips.durationNights,
      startLocation: t.trips.startLocation, endLocation: t.trips.endLocation, tags: t.trips.tags, featured: t.trips.featured,
      categorySlug: t.categories.slug, categoryName: t.categories.name, updatedAt: t.trips.updatedAt,
      destinationSlug: t.destinations.slug, destinationName: t.destinations.name, region: t.destinations.region,
      batches: sql<{ start: string; status: string }[]>`coalesce((
        select json_agg(json_build_object('start', b.start_date, 'status', b.status) order by b.start_date)
        from ${t.tripBatches} b where b.trip_id = ${t.trips.id} and b.start_date >= ${today()} and b.status <> 'closed'
      ), '[]')`,
    })
    .from(t.trips)
    .leftJoin(t.categories, eq(t.categories.id, t.trips.categoryId))
    .leftJoin(t.destinations, eq(t.destinations.id, t.trips.destinationId))
    .where(and(...where))
    .orderBy(asc(t.trips.sort), desc(t.trips.featured), asc(t.trips.basePrice))
    .limit(f.limit ?? 1000);
  return rows;
});

export const getTrip = cache(async (slug: string) => {
  const [row] = await db
    .select({ trip: t.trips, category: t.categories, destination: t.destinations })
    .from(t.trips)
    .leftJoin(t.categories, eq(t.categories.id, t.trips.categoryId))
    .leftJoin(t.destinations, eq(t.destinations.id, t.trips.destinationId))
    .where(and(eq(t.trips.slug, slug), eq(t.trips.status, "published")));
  if (!row) return null;
  const batches = await db.select().from(t.tripBatches)
    .where(and(eq(t.tripBatches.tripId, row.trip.id), gte(t.tripBatches.startDate, today()), sql`${t.tripBatches.status} <> 'closed'`))
    .orderBy(asc(t.tripBatches.startDate));
  return { ...(await withPrices(row)), batches };
});

/** Every published trip's departures on one date (home page "Leaving this Friday"). */
export const getDeparturesOn = cache((date: string) =>
  db.select({ tripId: t.tripBatches.tripId, status: t.tripBatches.status, seats: t.tripBatches.seats, priceOverride: t.tripBatches.priceOverride, tierPrices: t.tripBatches.tierPrices })
    .from(t.tripBatches).where(and(eq(t.tripBatches.startDate, date), sql`${t.tripBatches.status} <> 'closed'`)));

/** What the cards for trips abroad need beyond the card itself: prices and booking details per departure. */
export const getAbroadDetails = cache(async (ids: number[]) => {
  if (!ids.length) return [];
  const [trips, batches] = await Promise.all([
    db.select({ id: t.trips.id, pricing: t.trips.pricing, basePrice: t.trips.basePrice, salePrice: t.trips.salePrice, bookingAmount: t.trips.bookingAmount, highlights: t.trips.highlights, itineraryPdf: t.trips.itineraryPdf })
      .from(t.trips).where(inArray(t.trips.id, ids)),
    db.select({ id: t.tripBatches.id, tripId: t.tripBatches.tripId, startDate: t.tripBatches.startDate, endDate: t.tripBatches.endDate, status: t.tripBatches.status, priceOverride: t.tripBatches.priceOverride, tierPrices: t.tripBatches.tierPrices })
      .from(t.tripBatches).where(and(inArray(t.tripBatches.tripId, ids), gte(t.tripBatches.startDate, today()), sql`${t.tripBatches.status} <> 'closed'`)).orderBy(asc(t.tripBatches.startDate)),
  ]);
  return trips.map((x) => ({ ...x, batches: batches.filter((b) => b.tripId === x.id) }));
});

/** Trip ids departing in a given month (1-12), any year ahead. */
export async function tripIdsDepartingIn(month?: number) {
  const rows = await db.selectDistinct({ id: t.tripBatches.tripId }).from(t.tripBatches)
    .where(and(gte(t.tripBatches.startDate, today()), sql`${t.tripBatches.status} <> 'closed'`,
      month ? sql`extract(month from ${t.tripBatches.startDate}) = ${month}` : undefined));
  return rows.map((r) => r.id);
}

export const getCategories = cache(async () => withPrices(await db.select().from(t.categories).orderBy(asc(t.categories.sort))));
export const getCategory = cache(async (slug: string) => withPrices((await db.select().from(t.categories).where(eq(t.categories.slug, slug)))[0] ?? null));
export const getDestination = cache(async (slug: string) => withPrices((await db.select().from(t.destinations).where(eq(t.destinations.slug, slug)))[0] ?? null));

/** Destinations that have published trips, with trip count and a fallback image. */
export const getDestinationsWithTrips = cache(() =>
  db.select({
    slug: t.destinations.slug, name: t.destinations.name, region: t.destinations.region, heroImage: t.destinations.heroImage,
    trips: sql<number>`count(${t.trips.id})::int`,
    // same "Starting from" as the trip cards: festive price in season, else sale price, else list price
    fromPrice: sql<number | null>`min(coalesce(${holidayPriceSql()}, ${t.trips.salePrice}, ${t.trips.basePrice}))`,
    cover: sql<string | null>`(array_agg(${t.trips.coverImage} order by ${t.trips.featured} desc) filter (where ${t.trips.coverImage} is not null))[1]`,
    categories: sql<string[]>`array_agg(distinct ${t.categories.slug})`,
  })
    .from(t.destinations)
    .innerJoin(t.trips, and(eq(t.trips.destinationId, t.destinations.id), eq(t.trips.status, "published")))
    .leftJoin(t.categories, eq(t.categories.id, t.trips.categoryId))
    .groupBy(t.destinations.id)
    .orderBy(desc(sql`count(${t.trips.id})`), asc(t.destinations.name)),
);

/** International destinations, with or without trips yet (the International Packages waitlist shows them all). */
export const getInternationalDestinations = cache(async () =>
  withPrices(await db.select({ slug: t.destinations.slug, name: t.destinations.name, intro: t.destinations.intro, heroImage: t.destinations.heroImage })
    .from(t.destinations).where(eq(t.destinations.region, "international")).orderBy(asc(t.destinations.name))));

/** Every country the quote form offers. */
export const countriesAbroad = async () => [...new Set([...(await getInternationalDestinations()), ...ON_REQUEST].map((d) => d.name))].sort();

/** Destinations with published trips matching a menu filter (for mega-menu tiles). */
export const getDestinationsFor = cache(async (category: string, region: string, tag: string) => {
  const where: SQL[] = [eq(t.trips.status, "published")];
  if (category) where.push(eq(t.categories.slug, category));
  if (region) where.push(eq(t.destinations.region, region as "india" | "international"));
  if (tag) where.push(arrayContains(t.trips.tags, [tag]));
  return db.select({
    slug: t.destinations.slug, name: t.destinations.name, region: t.destinations.region,
    image: sql<string | null>`coalesce(${t.destinations.heroImage}, (array_agg(${t.trips.coverImage} order by ${t.trips.featured} desc) filter (where ${t.trips.coverImage} is not null))[1])`,
  })
    .from(t.destinations)
    .innerJoin(t.trips, eq(t.trips.destinationId, t.destinations.id))
    .leftJoin(t.categories, eq(t.categories.id, t.trips.categoryId))
    .where(and(...where))
    .groupBy(t.destinations.id)
    .orderBy(desc(sql`count(${t.trips.id})`), asc(t.destinations.name));
});

export const getPosts = cache(async (limit = 50) =>
  withPrices(await db.select().from(t.posts).where(eq(t.posts.status, "published")).orderBy(desc(t.posts.publishedAt)).limit(limit)));
export const getPost = cache(async (slug: string) =>
  withPrices((await db.select().from(t.posts).where(and(eq(t.posts.slug, slug), eq(t.posts.status, "published"))))[0] ?? null));
export const getPage = cache(async (slug: string) =>
  withPrices((await db.select().from(t.pages).where(and(eq(t.pages.slug, slug), eq(t.pages.status, "published"))))[0] ?? null));

/** Slugs of live CMS pages (so links to drafts aren't shown). */
export const getPublishedPageSlugs = cache(async () =>
  new Set((await db.select({ slug: t.pages.slug }).from(t.pages).where(eq(t.pages.status, "published"))).map((p) => p.slug)));

/** Months (1-12) that have an upcoming, open departure. */
export async function monthsWithDepartures() {
  const rows = await db.selectDistinct({ m: sql<number>`extract(month from ${t.tripBatches.startDate})::int` }).from(t.tripBatches)
    .where(and(gte(t.tripBatches.startDate, today()), sql`${t.tripBatches.status} <> 'closed'`));
  return rows.map((r) => r.m);
}

/** The coming (or current) holiday season. Its departures are the ones labelled in admin (Christmas, New Year…). */
export function holidayWindow(now = new Date()) {
  const y = now.getMonth() === 0 && now.getDate() <= 3 ? now.getFullYear() - 1 : now.getFullYear();
  return { from: `${y}-12-20`, to: `${y + 1}-01-05`, newYear: y + 1 };
}

/** Published trips with a departure in the holiday window, each with those departures (start/end) and its holiday "from" price. */
export const getHolidayTrips = cache(async () => {
  const w = holidayWindow();
  const deps = await db.select({ tripId: t.tripBatches.tripId, start: t.tripBatches.startDate, end: t.tripBatches.endDate, status: t.tripBatches.status, label: t.tripBatches.label, tierPrices: t.tripBatches.tierPrices })
    .from(t.tripBatches)
    .where(and(gte(t.tripBatches.startDate, w.from > today() ? w.from : today()), sql`${t.tripBatches.startDate} <= ${w.to}`,
      sql`${t.tripBatches.label} is not null`, sql`${t.tripBatches.status} <> 'closed'`))
    .orderBy(asc(t.tripBatches.startDate));
  const ids = [...new Set(deps.map((d) => d.tripId))];
  if (!ids.length) return { window: w, trips: [] };
  const [cards, prices] = await Promise.all([
    getTrips({ ids, limit: 200 }),
    db.select({ id: t.trips.id, pricing: t.trips.pricing }).from(t.trips).where(inArray(t.trips.id, ids)),
  ]);
  const holidayFrom = (id: number) => {
    // a departure's own holiday prices (set in admin) win over the trip's Christmas price group
    const own = deps.filter((d) => d.tripId === id).flatMap((d) => Object.values(d.tierPrices ?? {})).filter((v) => v > 0); // 0 = not offered
    if (own.length) return Math.min(...own);
    const p = prices.find((x) => x.id === id)?.pricing ?? [];
    const tiers = p.filter((o) => o.from && o.from <= w.to && (o.to ?? o.from) >= w.from).flatMap((o) => o.tiers.map((x) => x.salePrice ?? x.price));
    return tiers.length ? Math.min(...tiers) : null;
  };
  return {
    window: w,
    trips: cards.map((c) => ({ ...c, holidayPrice: holidayFrom(c.id), holidayDates: deps.filter((d) => d.tripId === c.id).map(({ start, end, status, label }) => ({ start, end, status, label })) })),
  };
});
export type HolidayTrip = Awaited<ReturnType<typeof getHolidayTrips>>["trips"][number];
