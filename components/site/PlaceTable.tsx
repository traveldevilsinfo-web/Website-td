import Link from "next/link";
import { dateDay, durationLabel, inr, tripHref } from "@/lib/format";
import { seasonLine } from "@/lib/season";
import type { CardTrip } from "./ui";

/** Side-by-side facts for one place's trips. Prices and dates are the same ones the trip cards show. */
export function PlaceTable({ name, trips }: { name: string; trips: CardTrip[] }) {
  if (trips.length < 2) return null;
  const cell = "px-4 py-3.5 align-top";
  return (
    <section className="mx-auto max-w-7xl px-4 pb-12" aria-labelledby="compare">
      <h2 id="compare" className="headline text-2xl sm:text-3xl">Compare {name} trips</h2>
      <div className="mt-5 overflow-x-auto rounded-[1.5rem] ring-1 ring-line" tabIndex={0} role="region" aria-labelledby="compare">
        <table className="w-full min-w-[42rem] text-left text-[15px]">
          <thead className="bg-surface text-sm font-extrabold">
            <tr>{["Trip", "Length", "Starts from", "Next departure", "Price per person"].map((h) => <th key={h} scope="col" className={cell}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {trips.map((t) => {
              const next = t.batches.find((b) => b.status !== "sold_out");
              const price = t.holidayPrice ?? t.salePrice ?? t.basePrice;
              return (
                <tr key={t.id} className="border-t border-line">
                  <th scope="row" className={`${cell} font-extrabold`}><Link href={tripHref(t)} className="text-brand-dark hover:underline">{t.title}</Link></th>
                  <td className={`${cell} whitespace-nowrap`}>{durationLabel(t.durationDays, t.durationNights)}</td>
                  <td className={cell}>{t.startLocation ?? "Ask us"}</td>
                  <td className={cell}>{next ? dateDay(next.start) : t.batches.length ? "Sold out" : seasonLine(t.slug).season ?? "Ask for dates"}</td>
                  <td className={`${cell} whitespace-nowrap font-bold`}>{price ? `from ${inr(price)}` : "On request"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
