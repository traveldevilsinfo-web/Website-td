// Stops the build if a {{price:…}} token in the live content can't be resolved. Read-only.
import pg from "pg";
import { badTokens, type PricedTrip } from "../lib/price-tokens";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const rows = async (q: string) => (await db.query(q)).rows;
const trips = await rows("select * from trips where status = 'published'");
const priced = new Map<string, PricedTrip>(trips.map((t) => [t.slug, { slug: t.slug, basePrice: t.base_price, pricing: t.pricing }]));
let bad = 0;
for (const [kind, list] of Object.entries({
  trip: trips,
  post: await rows("select * from posts where status = 'published'"),
  page: await rows("select * from pages where status = 'published'"),
  destination: await rows("select * from destinations"),
  category: await rows("select * from categories"),
})) for (const r of list) for (const token of badTokens(r, priced)) { bad++; console.error(`${kind} ${r.slug}: can't resolve ${token}`); }
await db.end();
if (bad) process.exit(1);
console.log("price tokens ok");
