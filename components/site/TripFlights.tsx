"use client";

import { useId, useState } from "react";
import { ExternalLink, Plane } from "lucide-react";
import { CITIES, googleFlights, type Fare } from "@/lib/flights";
import { dateShort, inr } from "@/lib/format";

type Airport = { code: string; name: string };
/** `fares` follows the order of CITIES. */
type TripDate = { start: string; end: string; fares: (Fare | null)[] };

function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (i: number) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <label key={o} className="press cursor-pointer rounded-full px-4 py-2.5 text-sm font-extrabold ring-2 ring-white/45 ring-inset transition-colors hover:ring-white has-checked:bg-white has-checked:text-[#1967d2] has-checked:ring-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white">
            <input type="radio" name={name} checked={i === value} onChange={() => onChange(i)} className="sr-only" />{o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Stop({ code, name, right }: Airport & { right?: boolean }) {
  return (
    <div className={right ? "text-right" : ""}>
      <p className="text-4xl font-extrabold leading-none tracking-tight sm:text-6xl">{code}</p>
      <p className="mt-1.5 font-bold">{name}</p>
    </div>
  );
}

/** Trips abroad don't include flights: pick a city and a departure, see the fare our team last checked, open Google Flights filled in.
 *  Drawn as a boarding pass in Google's blue, so it stands out from the rest of the page. */
export function TripFlights({ into, home, land, dates }: { into: Airport; home: Airport; land: string; dates: TripDate[] }) {
  const [city, setCity] = useState(0);
  const [at, setAt] = useState(0);
  const date = dates[at] ?? dates[0], fare = date.fares[city], from = CITIES[city];
  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-[#1a73e8] text-white">
      <div className="p-5 sm:p-7">
        <div className="flex items-start gap-3 sm:gap-6">
          <Stop {...from} />
          <div key={`${city}-${at}`} aria-hidden className="relative h-12 min-w-0 flex-1 sm:h-16">
            <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="size-full overflow-visible" fill="none">
              <path d="M4 54 Q150 -18 296 54" stroke="#fff" strokeWidth="2.5" strokeDasharray="1 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="flight-plane absolute left-1/2 top-[30%] grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#1a73e8] sm:size-12">
              <Plane className="size-5 rotate-45 sm:size-6" fill="currentColor" />
            </span>
          </div>
          <Stop {...into} right />
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <Choice label="Flying from" options={CITIES.map((c) => c.name)} value={city} onChange={setCity} />
          <Choice label="Trip dates" options={dates.map((d) => `${dateShort(d.start)} to ${dateShort(d.end)}`)} value={at} onChange={setAt} />
        </div>
      </div>

      {/* the tear line */}
      <div aria-hidden className="relative mx-6 border-t-2 border-dashed border-white/60 before:absolute before:-left-9 before:-top-3.5 before:size-6 before:rounded-full before:bg-white after:absolute after:-right-9 after:-top-3.5 after:size-6 after:rounded-full after:bg-white" />

      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div aria-live="polite" className="max-w-xl">
            {fare ? (
              <p className="text-3xl font-extrabold tracking-tight">About {inr(fare.price)} <span className="inline-block text-base font-bold">return, per adult</span></p>
            ) : (
              <p className="text-2xl font-extrabold tracking-tight">{from.name} to {into.name} and back</p>
            )}
            {fare && <p className="mt-1 text-sm font-semibold">Seen on Google Flights on {dateShort(fare.on)}. Fares change daily.</p>}
            <p className="mt-2 font-semibold">Land in {into.name} {land} on {dateShort(date.start)}. Fly home from {home.name} on {dateShort(date.end)}, after breakfast.</p>
          </div>
          <a href={googleFlights(from.code, into.code, home.code, date.start, date.end)} target="_blank" rel="noopener noreferrer"
            className="press inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-extrabold text-[#1967d2] hover:bg-[#e8f0fe] max-sm:w-full max-sm:justify-center max-sm:whitespace-nowrap max-sm:px-3 max-sm:text-sm">
            See latest prices on Google Flights <ExternalLink aria-hidden className="size-4" /><span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
        <p className="mt-5 text-sm font-semibold">Flights are not included in the trip price, and you book them yourself. Check the landing date too: some flights land a day later.</p>
      </div>
    </div>
  );
}
