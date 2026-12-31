import { destinationHref, durationLabel, inr, tripHref } from "@/lib/format";
import { guideFaqs } from "@/lib/guide";
import { getDeparturesOn, getDestinationsWithTrips, getTrips } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { leavingFrom, thisFriday } from "@/lib/trip-answer";

type Item = { label: string; href: string; image: string | null; meta: string };
export type GuideData = { friday: Item[]; countries: Item[]; faqs: { q: string; a: string }[] };

/** What the mascot's guide shows, read when a visitor first opens it. Same Friday trips and prices as the home page row, without the sold-out ones. */
export async function GET() {
  const [trips, departures, dests, settings] = await Promise.all([getTrips(), getDeparturesOn(thisFriday()), getDestinationsWithTrips(), getSettings()]);
  const body: GuideData = {
    friday: leavingFrom(trips, departures).filter((x) => x.d.status !== "sold_out").slice(0, 3).map(({ t, price }) => ({
      label: t.title.replace(/\s*\(\d+N\/\d+D\)$/, ""), href: tripHref(t), image: t.coverImage,
      meta: `${durationLabel(t.durationDays, t.durationNights)} · ${price ? `${inr(price)} per person` : "Price on request"}`,
    })),
    countries: dests.filter((d) => d.region === "international").map((d) => ({
      label: d.name, href: destinationHref(d), image: d.heroImage ?? d.cover, meta: `${d.trips} trip${d.trips === 1 ? "" : "s"}`,
    })),
    faqs: guideFaqs(settings.faqs),
  };
  return Response.json(body, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
