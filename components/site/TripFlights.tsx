"use client";

import { useId, useState } from "react";
import { ExternalLink } from "lucide-react";
import { CITIES, googleFlights, type Fare } from "@/lib/flights";
import { dateShort, inr } from "@/lib/format";

type Airport = { code: string; name: string };
/** `fares` follows the order of CITIES. */
type TripDate = { start: string; end: string; fares: (Fare | null)[] };

function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (i: number) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-muted">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <label key={o} className="press cursor-pointer rounded-full bg-white px-4 py-2.5 text-sm font-extrabold ring-1 ring-line transition-colors hover:ring-ink has-checked:bg-ink has-checked:text-white has-checked:ring-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
            <input type="radio" name={name} checked={i === value} onChange={() => onChange(i)} className="sr-only" />{o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Trips abroad don't include flights: pick a city and a departure, see the fare our team last checked, open Google Flights filled in. */
export function TripFlights({ into, home, land, dates }: { into: Airport; home: Airport; land: string; dates: TripDate[] }) {
  const [city, setCity] = useState(0);
  const [at, setAt] = useState(0);
  const date = dates[at] ?? dates[0], fare = date.fares[city], from = CITIES[city];
  return (
    <div className="rounded-3xl bg-surface p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Choice label="Flying from" options={CITIES.map((c) => c.name)} value={city} onChange={setCity} />
        <Choice label="Trip dates" options={dates.map((d) => `${dateShort(d.start)} to ${dateShort(d.end)}`)} value={at} onChange={setAt} />
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-t border-line pt-5">
        <div aria-live="polite">
          {fare ? (
            <p className="text-2xl font-extrabold tracking-tight">About {inr(fare.price)} <span className="text-base font-bold text-muted">return, per adult</span></p>
          ) : (
            <p className="text-xl font-extrabold tracking-tight">{from.name} to {into.name} and back</p>
          )}
          {fare && <p className="mt-1 text-sm font-semibold text-muted">Seen on Google Flights on {dateShort(fare.on)}. Fares change daily.</p>}
          <p className="mt-3 font-semibold">Land in {into.name} {land} on {dateShort(date.start)}. Fly home from {home.name} on {dateShort(date.end)}, after breakfast.</p>
        </div>
        <a href={googleFlights(from.code, into.code, home.code, date.start, date.end)} target="_blank" rel="noopener noreferrer"
          className="press inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-extrabold text-white max-sm:w-full max-sm:justify-center">
          See latest prices on Google Flights <ExternalLink aria-hidden className="size-4" /><span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
      <p className="mt-4 text-sm text-muted">Flights are not included in the trip price, and you book them yourself. Check the landing date too: some flights land a day later.</p>
    </div>
  );
}
