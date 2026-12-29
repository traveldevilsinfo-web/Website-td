import Link from "next/link";
import { BATCH_LABEL, byDuration, dateDay, durationLabel, inr, tripHref } from "@/lib/format";
import type { getDeparturesOn, getTrips } from "@/lib/queries";
import { SectionHead } from "./ui";

type Trip = Awaited<ReturnType<typeof getTrips>>[number];
type Departure = Awaited<ReturnType<typeof getDeparturesOn>>[number];

const ROWS = 10;

/** "Leaving this Friday": trip, price for that date, seats, link. Trips from Delhi NCR only, shortest first. Hidden when none leave. */
export function FridayTable({ date, trips, departures }: { date: string; trips: Trip[]; departures: Departure[] }) {
  const rows = trips.filter((t) => /^(delhi|noida|gurugram|gurgaon|ghaziabad)/i.test(t.startLocation ?? "")).sort(byDuration)
    .flatMap((t) => { const d = departures.find((x) => x.tripId === t.id); return d ? [{ t, d }] : []; });
  if (!rows.length) return null;
  const cell = "py-3.5 align-top sm:px-4";
  return (
    <section className="pt-14" aria-label="Leaving this Friday">
      <SectionHead eyebrow={dateDay(date)} title="Leaving this Friday"
        subtitle={rows.length > ROWS ? `${rows.length} trips leave from Delhi NCR. Here are the ${ROWS} shortest.` : undefined} href="/upcoming-trips" hrefLabel="All departures" />
      <div className="mx-auto max-w-7xl px-4">
        <table className="w-full text-left text-[15px]">
          <thead className="border-b border-line text-sm font-bold text-muted">
            <tr>
              <th scope="col" className={cell}>Trip</th><th scope="col" className={`${cell} px-3`}>Price</th><th scope="col" className={cell}>Seats</th>
              <th scope="col" className={`${cell} max-sm:hidden`}><span className="sr-only">Link</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, ROWS).map(({ t, d }) => {
              const special = Object.values(d.tierPrices ?? {}).filter((v) => v > 0);
              const price = special.length ? Math.min(...special) : d.priceOverride ?? t.salePrice ?? t.basePrice;
              const off = d.status === "sold_out", few = !off && d.seats > 0 && d.seats <= 5;
              return (
                <tr key={t.id} className="border-b border-line">
                  <th scope="row" className={`${cell} font-extrabold`}>
                    <Link href={tripHref(t)} className="hover:text-brand-dark hover:underline">{t.title.replace(/\s*\(\d+N\/\d+D\)$/, "")}</Link>
                    <span className="block text-sm font-semibold text-muted">{durationLabel(t.durationDays, t.durationNights)} from {t.startLocation}</span>
                  </th>
                  <td className={`${cell} whitespace-nowrap px-3 font-bold`}>{price ? inr(price) : "On request"}</td>
                  <td className={`${cell} font-bold ${off ? "text-muted" : few || d.status === "filling_fast" ? "text-amber-700" : "text-green-700"}`}>{off ? "Sold out" : few ? `Only ${d.seats} left` : BATCH_LABEL[d.status]}</td>
                  <td className={`${cell} text-right max-sm:hidden`}><Link href={tripHref(t)} aria-label={`See ${t.title}`} className="press inline-block whitespace-nowrap rounded-full border border-line px-4 py-1.5 text-sm font-extrabold hover:border-ink">See trip</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-sm font-semibold text-muted">Prices are per person, before 5% GST.</p>
      </div>
    </section>
  );
}
