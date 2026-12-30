import type { Metadata } from "next";
import Link from "next/link";
import { inArray } from "drizzle-orm";
import { db, t as tables } from "@/lib/db";
import { getDeparturesOn, getTrips } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { og } from "@/lib/seo";
import { byDuration, dateDay, durationLabel, inr, tripHref } from "@/lib/format";
import { istToday } from "@/lib/ops-rules";
import { optionsForDate, tiersFor, unitPrice } from "@/lib/pricing";
import { TRIP_FIT } from "@/lib/trip-fit";
import { breadcrumbs, itemList, jsonLdScript } from "@/lib/schema";
import { PageHero } from "@/components/site/ui";
import { Faqs } from "@/components/site/Faqs";

export const revalidate = 300;

const PATH = "/solo-trips-from-delhi", H1 = "Solo trips from Delhi";
const IMAGE = "/uploads/2026/10/kinnaur-g7.jpg", ROWS = 10;
const title = "Solo Trips from Delhi: Join a Group on Your Own";
const description = "Travel solo with a group from Delhi. See how it works when you join alone, what quad, triple and double sharing cost, and the next departures.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: PATH }, openGraph: og({ title: `${title} | Travel Devils`, description, url: PATH, image: IMAGE }),
};

const STEPS = [
  { title: "Pick a trip and a date", text: "Book one seat. You don't need to bring anyone." },
  { title: "Choose your sharing", text: "Quad means four people in a room, triple means three and double means two. Quad costs the least." },
  { title: "Pay to book", text: "Pay the full price, or the booking amount shown on the trip page and the rest by 4 days before you leave." },
  { title: "Meet the group", text: "Come to the pickup point 30 minutes early with a government photo ID. A trip captain travels with the group." },
];

const FAQS = [
  { q: "Can I join a group trip alone?", a: "Yes. Many of our travellers join solo." },
  { q: "How many people are in a group?", a: "It varies by trip, but is usually between 8 and 50 travellers." },
  { q: "Who will I share a room with?", a: "Ask us on WhatsApp before you pay. Tell us the trip, the date and what you're comfortable with, and we'll tell you how rooms are planned for that departure." },
  { q: "Which trip is good for a first solo trip?", a: "Start with one night away: [Chakrata](/weekend-getaways/india/uttarakhand/chakrata) for a light hike, or [Kanatal](/weekend-getaways/india/uttarakhand/kanatal-tehri) for activities and no trek." },
  { q: "What if I have to cancel?", a: "More than 30 days before departure, you get back what you've paid minus ₹1,000. From 15 to 30 days before, you get back 50% of what you've paid. Under 15 days, there is no refund. If we cancel, you get a full refund. See the [cancellation policy](/cancellation-policy)." },
];

export default async function SoloTrips() {
  const [all, { gstPercent, whatsapp }] = await Promise.all([getTrips({ region: "india", limit: 5000 }), getSettings()]);
  // Short trips from Delhi with a seat left, soonest first, from tomorrow (India). Prices are the ones for that exact date.
  const today = istToday();
  const next = all.filter((t) => t.durationNights > 0 && t.durationNights <= 2 && /^delhi/i.test(t.startLocation ?? ""))
    .flatMap((t) => { const b = t.batches.find((x) => x.status !== "sold_out" && x.start > today); return b ? [{ t, date: b.start }] : []; })
    .sort((a, b) => a.date.localeCompare(b.date) || byDuration(a.t, b.t)).slice(0, ROWS);
  const dates = [...new Set(next.map((n) => n.date))];
  const [pricing, deps] = await Promise.all([
    next.length ? db.select({ id: tables.trips.id, pricing: tables.trips.pricing }).from(tables.trips).where(inArray(tables.trips.id, next.map((n) => n.t.id))) : [],
    Promise.all(dates.map(getDeparturesOn)),
  ]);
  const rows = next.map(({ t, date }) => {
    const batch = deps[dates.indexOf(date)].find((d) => d.tripId === t.id && d.status !== "sold_out");
    const tiers = tiersFor(optionsForDate(pricing.find((p) => p.id === t.id)?.pricing ?? [], date)[0]?.tiers ?? [], batch);
    const price = (kind: string) => { const tier = tiers.find((x) => x.label.toLowerCase().startsWith(kind)); return tier ? inr(unitPrice(tier, batch)) : "Not offered"; };
    return { t, date, prices: ["quad", "triple", "double"].map(price) };
  });
  const crumbs = [{ label: "Home", href: "/" }, { label: "Solo trips" }];
  const cell = "px-4 py-3.5 align-top";
  return (
    <>
      <script {...jsonLdScript([breadcrumbs(crumbs), itemList(H1, rows.map(({ t }) => ({ title: t.title, href: tripHref(t) })))])} />
      <PageHero title={H1} image={IMAGE} crumbs={crumbs} intro="Book one seat, travel with a group. Many of our travellers join on their own." />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <h2 className="headline text-3xl sm:text-[2.6rem]">How it works when you come alone</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-[1.75rem] border border-line p-6">
              <span className="grid size-10 place-items-center rounded-full bg-ink text-sm font-extrabold text-white">{i + 1}</span>
              <h3 className="headline mt-4 text-lg">{s.title}</h3>
              <p className="mt-1.5 leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {rows.length > 0 && (
        <section className="bg-surface py-16 sm:py-20" aria-labelledby="dates">
          <div className="mx-auto max-w-7xl px-4">
            <h2 id="dates" className="headline text-3xl sm:text-[2.6rem]">Next dates and sharing prices</h2>
            <p className="mt-3 max-w-2xl text-muted">One- and two-night trips from Delhi. Prices are per person for the date shown{gstPercent ? `, before ${gstPercent}% GST` : ""}.</p>
            <div className="mt-6 overflow-x-auto rounded-[1.5rem] bg-white ring-1 ring-line" tabIndex={0} role="region" aria-labelledby="dates">
              <table className="w-full min-w-[44rem] text-left text-[15px]">
                <thead className="text-sm font-extrabold">
                  <tr>{["Trip", "Leaves", "Quad", "Triple", "Double", "Walking"].map((h) => <th key={h} scope="col" className={cell}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {rows.map(({ t, date, prices }) => (
                    <tr key={t.id} className="border-t border-line">
                      <th scope="row" className={`${cell} font-extrabold`}><Link href={tripHref(t)} className="text-brand-dark hover:underline">{t.title.replace(/\s*\(\d+N\/\d+D\)$/, "")}</Link> <span className="block text-sm font-semibold text-muted">{durationLabel(t.durationDays, t.durationNights)}</span></th>
                      <td className={`${cell} whitespace-nowrap`}>{dateDay(date)}</td>
                      {prices.map((p, i) => <td key={i} className={`${cell} whitespace-nowrap font-bold`}>{p}</td>)}
                      <td className={cell}>{TRIP_FIT[t.slug]?.walk ?? "Ask us"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Link href="/upcoming-trips" className="press mt-8 inline-block rounded-full bg-brand px-6 py-3.5 font-extrabold text-white hover:bg-brand-dark">See all departures</Link>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:pt-20">
        <h2 className="headline text-3xl sm:text-[2.6rem]">Good to know before you book</h2>
        <dl className="mt-6 grid gap-x-10 sm:grid-cols-2">
          {[
            { h: "Group rules", p: "Drinking and smoking are prohibited during the journey. Harassment is not tolerated, and anyone responsible is removed without a refund." },
            { h: "Overnight travel", p: "Most weekend trips travel by road at night, both ways. Keep the next morning free." },
            { h: "Health", p: "Tell us about medical conditions before the trip and carry your own medicines. We don't provide insurance." },
            { h: "Tell someone at home", p: "Share your trip page, pickup point and our number with a friend or family member." },
          ].map((x) => <div key={x.h} className="border-t border-line py-5"><dt className="font-extrabold">{x.h}</dt><dd className="mt-1 leading-relaxed text-muted">{x.p}</dd></div>)}
        </dl>
        <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi Travel Devils! I'd like to join a trip on my own. Can you tell me about room sharing?")}`} target="_blank" rel="noopener"
          className="press mt-6 inline-block rounded-full bg-green-700 px-6 py-3.5 font-extrabold text-white hover:bg-green-800">Ask about room sharing on WhatsApp</a>
      </section>

      <Faqs items={FAQS} title="Solo trips: questions, answered" />
    </>
  );
}
