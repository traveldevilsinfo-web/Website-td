import Link from "next/link";
import { dateDay, durationLabel, inr, tripHref } from "@/lib/format";
import { seasonLine } from "@/lib/season";
import { withGst } from "@/lib/trip-answer";
import { TRIP_FIT } from "@/lib/trip-fit";
import type { CardTrip } from "./ui";

/** Side-by-side facts for a list of trips. Prices and dates are the same ones the trip cards show.
 *  With `gst` (a percent) it shows price with GST and the walking involved instead of the starting city. */
export function PlaceTable({ name, trips, gst }: { name: string; trips: CardTrip[]; gst?: number }) {
  if (trips.length < 2) return null;
  const cell = "px-4 py-3.5 align-top";
  return (
    <section className="mx-auto max-w-7xl px-4 pb-12" aria-labelledby="compare">
      <h2 id="compare" className="headline text-2xl sm:text-3xl">Compare {name} trips</h2>
      <div className="mt-5 overflow-x-auto rounded-[1.5rem] ring-1 ring-line" tabIndex={0} role="region" aria-labelledby="compare">
        <table className={`w-full text-left text-[15px] ${gst ? "min-w-[64rem]" : "min-w-[42rem]"}`}>
          <thead className="bg-surface text-sm font-extrabold">
            <tr>{["Trip", "Length", ...(gst ? ["Price per person", `With ${gst}% GST`, "Walking", "Next departure"] : ["Starts from", "Next departure", "Price per person"])].map((h) => <th key={h} scope="col" className={cell}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {trips.map((t) => {
              const next = t.batches.find((b) => b.status !== "sold_out");
              const regular = t.salePrice ?? t.basePrice, price = gst ? regular : t.holidayPrice ?? regular;
              // Beside the regular price, not instead of it
              const festive = (n: number) => t.holidayPrice ? <span className="block text-sm font-semibold text-muted">Xmas &amp; New Year {inr(n)}</span> : null;
              const cost = <td className={`${cell} whitespace-nowrap font-bold`}>{price ? `from ${inr(price)}` : "On request"}{gst && festive(t.holidayPrice!)}</td>;
              const gstCost = <td className={`${cell} whitespace-nowrap`}>{price && gst ? inr(withGst(price, gst)) : "On request"}{gst && festive(withGst(t.holidayPrice!, gst))}</td>;
              const leaves = <td className={`${cell} whitespace-nowrap`}>{next ? dateDay(next.start) : t.batches.length ? "Sold out" : seasonLine(t.slug).season ?? "Ask for dates"}</td>;
              return (
                <tr key={t.id} className="border-t border-line">
                  <th scope="row" className={`${cell} font-extrabold`}><Link href={tripHref(t)} className="text-brand-dark hover:underline">{t.title}</Link></th>
                  <td className={`${cell} whitespace-nowrap`}>{durationLabel(t.durationDays, t.durationNights)}</td>
                  {gst ? <>{cost}{gstCost}<td className={cell}>{TRIP_FIT[t.slug]?.walk ?? "Ask us"}</td>{leaves}</> : <><td className={cell}>{t.startLocation ?? "Ask us"}</td>{leaves}{cost}</>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
