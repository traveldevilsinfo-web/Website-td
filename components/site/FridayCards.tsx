import Image from "next/image";
import Link from "next/link";
import { BATCH_LABEL, byDuration, dateDay, durationLabel, inr, tripHref } from "@/lib/format";
import type { getDeparturesOn, getTrips } from "@/lib/queries";
import { Rail } from "./Rail";
import { SectionHead } from "./ui";

type Trip = Awaited<ReturnType<typeof getTrips>>[number];
type Departure = Awaited<ReturnType<typeof getDeparturesOn>>[number];

const CARDS = 10;

/** "Leaving this Friday": a swipeable row of photo cards with the price for that date and seats. Trips from Delhi NCR only, shortest first. Hidden when none leave. */
export function FridayCards({ date, trips, departures }: { date: string; trips: Trip[]; departures: Departure[] }) {
  const rows = trips.filter((t) => /^(delhi|noida|gurugram|gurgaon|ghaziabad)/i.test(t.startLocation ?? "")).sort(byDuration)
    .flatMap((t) => { const d = departures.find((x) => x.tripId === t.id); return d ? [{ t, d }] : []; });
  if (!rows.length) return null;
  return (
    <section className="pt-14" aria-label="Leaving this Friday">
      <SectionHead eyebrow={dateDay(date)} title="Leaving this Friday"
        subtitle={`${rows.length > CARDS ? `The ${CARDS} shortest of ${rows.length} trips from Delhi NCR. ` : ""}Prices per person, before 5% GST.`} href="/upcoming-trips" hrefLabel="All departures" />
      <Rail label="Trips leaving this Friday" size="mini">
        {rows.slice(0, CARDS).map(({ t, d }) => {
          const special = Object.values(d.tierPrices ?? {}).filter((v) => v > 0);
          const price = special.length ? Math.min(...special) : d.priceOverride ?? t.salePrice ?? t.basePrice;
          const off = d.status === "sold_out", few = !off && d.seats > 0 && d.seats <= 5;
          return (
            <Link key={t.id} href={tripHref(t)} className="card group relative isolate flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-ink p-4 text-white">
              {t.coverImage && <Image src={t.coverImage} alt="" fill sizes="(max-width: 640px) 62vw, (max-width: 1024px) 32vw, 240px" className="-z-10 object-cover" />}
              <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 via-50% to-transparent" />
              <span className="glass flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-extrabold text-ink shadow-sm">
                <span className={`size-2 rounded-full ${off ? "bg-gray-400" : few || d.status === "filling_fast" ? "bg-amber-500" : "bg-green-600"}`} aria-hidden />
                {off ? "Sold out" : few ? `Only ${d.seats} left` : BATCH_LABEL[d.status]}
              </span>
              <span>
                <h3 className="headline line-clamp-2 text-lg leading-tight">{t.title.replace(/\s*\(\d+N\/\d+D\)$/, "")}</h3>
                <span className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-lg font-extrabold">{price ? inr(price) : "On request"}</span>
                  <span className="whitespace-nowrap text-sm font-semibold text-white/85">{durationLabel(t.durationDays, t.durationNights)}{/^delhi/i.test(t.startLocation ?? "") ? "" : ` · ${t.startLocation}`}</span>
                </span>
              </span>
            </Link>
          );
        })}
      </Rail>
    </section>
  );
}
