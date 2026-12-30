"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { dateShort, durationLabel, inr, tripHref } from "@/lib/format";
import { BEST_TAG, isPrivate, kindOf, placesOf } from "@/lib/international";
import type { CardTrip } from "./ui";

const chip = (on: boolean, idle = "bg-surface hover:bg-line") => `press min-h-11 rounded-full px-5 py-2.5 text-sm font-extrabold transition ${on ? "bg-ink text-white" : idle}`;

/** One trip abroad. Private trips ask for a quote; group trips show their next dates and price. */
export function PackageCard({ trip: t }: { trip: CardTrip }) {
  const group = !isPrivate(t), price = t.salePrice ?? t.basePrice;
  const dates = t.batches.filter((b) => b.status !== "sold_out").slice(0, 2).map((b) => dateShort(b.start)).join(" and ");
  return (
    <Link href={tripHref(t)} className="group block">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-surface">
        {t.coverImage && <Image src={t.coverImage} alt="" fill sizes="(max-width: 640px) 78vw, (max-width: 1024px) 44vw, 300px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-extrabold ${group ? "bg-brand text-white" : "bg-white text-ink"}`}>{kindOf(t)}</span>
      </span>
      <span className="headline mt-3.5 block text-lg leading-snug">{t.title}</span>
      <span className="mt-1 block text-sm font-semibold text-muted">{[durationLabel(t.durationDays, t.durationNights), ...placesOf(t.tags, t.destinationSlug).slice(0, 3)].join(" · ")}</span>
      <span className="mt-2 block text-sm font-extrabold text-brand-dark">{group ? [dates, price && `from ${inr(price)} per person`].filter(Boolean).join(", ") : price ? `Your dates, from ${inr(price)} per person` : "Your dates, get a quote"}</span>
    </Link>
  );
}

/** Cards side by side on a phone (swipe), a grid from tablet up. */
export function PackageRow({ trips }: { trips: CardTrip[] }) {
  return (
    <div className="rail -mx-4 gap-4 [grid-auto-columns:74%] sm:mx-0 sm:grid-flow-row! sm:grid-cols-2 sm:gap-x-5 sm:gap-y-8 sm:[--rail-pad:0px] sm:[grid-auto-columns:auto] lg:grid-cols-4">
      {trips.map((t) => <PackageCard key={t.id} trip={t} />)}
    </div>
  );
}

const bestFirst = (a: CardTrip, b: CardTrip) => Number(b.tags.includes(BEST_TAG)) - Number(a.tags.includes(BEST_TAG));

/** "The best of Vietnam", with a tab for every country that has private trips. */
export function BestOf({ countries }: { countries: { slug: string; name: string; href: string; trips: CardTrip[] }[] }) {
  const [slug, setSlug] = useState(countries[0].slug);
  const c = countries.find((x) => x.slug === slug) ?? countries[0];
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <h2 className="headline text-3xl sm:text-[2.6rem]" aria-live="polite">The best of {c.name}</h2>
        {countries.length > 1 && (
          <div role="group" aria-label="Country" className="flex max-w-full gap-2 overflow-x-auto">
            {countries.map((x) => <button key={x.slug} type="button" aria-pressed={x === c} onClick={() => setSlug(x.slug)} className={`shrink-0 ${chip(x === c, "bg-white hover:bg-line")}`}>{x.name}</button>)}
          </div>
        )}
      </div>
      <PackageRow key={c.slug} trips={[...c.trips].sort(bestFirst).slice(0, 4)} />
      <Link href={c.href} className="press mt-7 inline-flex min-h-11 items-center rounded-full border border-line bg-white px-5 py-2.5 text-sm font-extrabold hover:border-ink">See everything in {c.name}</Link>
    </>
  );
}

/** One row of trips with a tab for who is going. */
export function ByWho({ tabs, title, text }: { tabs: { label: string; trips: CardTrip[] }[]; title: string; text: string }) {
  const [i, setI] = useState(0);
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h2 id="private-title" className="headline text-3xl sm:text-[2.6rem]">{title}</h2>
          <p className="mt-2.5 text-lg text-muted">{text}</p>
        </div>
        {tabs.length > 1 && (
          <div role="group" aria-label="Who is going" className="flex max-w-full gap-2 overflow-x-auto">
            {tabs.map((x, n) => <button key={x.label} type="button" aria-pressed={n === i} onClick={() => setI(n)} className={`shrink-0 ${chip(n === i, "bg-white hover:bg-line")}`}>{x.label}</button>)}
          </div>
        )}
      </div>
      <PackageRow key={i} trips={tabs[i].trips} />
    </>
  );
}

const DAYS = [["", "Any"], ["short", "Up to 6 days"], ["long", "7 days or more"]] as const;
const STEP = 8;

/** Every trip abroad with filters. A filter only shows when it has more than one answer. */
export function AllPackages({ trips }: { trips: CardTrip[] }) {
  const [country, setCountry] = useState(""), [kind, setKind] = useState(""), [days, setDays] = useState(""), [n, setN] = useState(STEP);
  const shown = trips.filter((t) => (!country || t.destinationName === country) && (!kind || kindOf(t) === kind) && (!days || (t.durationDays <= 6) === (days === "short")));
  const pick = (name: string, value: string, set: (v: string) => void, options: readonly (readonly [string, string])[]) => options.length > 2 && (
    <label className="flex items-center gap-2 rounded-2xl border border-line px-4 text-sm font-bold text-muted focus-within:border-brand">
      {name}
      <select value={value} onChange={(e) => { set(e.target.value); setN(STEP); }} className="min-h-12 bg-transparent text-[15px] font-extrabold text-ink outline-none">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
  const list = (all: string, xs: (string | null)[]) => [["", all], ...[...new Set(xs.filter((x): x is string => !!x))].sort().map((x) => [x, x] as const)] as const;
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2.5">
        {pick("Country", country, setCountry, list("All", trips.map((t) => t.destinationName)))}
        {pick("Trip type", kind, setKind, list("All", trips.map(kindOf)))}
        {trips.some((t) => t.durationDays <= 6) && trips.some((t) => t.durationDays > 6) && pick("Days", days, setDays, DAYS)}
      </div>
      <p className="mb-6 text-sm font-bold text-muted" aria-live="polite">{shown.length ? `${shown.length} trip${shown.length === 1 ? "" : "s"}` : "No trip matches yet. Change a filter, or ask us for a plan below."}</p>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">{shown.slice(0, n).map((t) => <PackageCard key={t.id} trip={t} />)}</div>
      {shown.length > n && <button type="button" onClick={() => setN(n + STEP)} className="press mx-auto mt-9 block min-h-11 rounded-full border border-line px-6 py-2.5 text-sm font-extrabold hover:border-ink">Show more trips</button>}
    </>
  );
}
