import type { Metadata } from "next";
import Link from "next/link";
import { getTrips } from "@/lib/queries";
import { og } from "@/lib/seo";
import { tripHref } from "@/lib/format";
import { breadcrumbs, itemList, jsonLdScript } from "@/lib/schema";
import { PageHero } from "@/components/site/ui";
import { Faqs } from "@/components/site/Faqs";

export const revalidate = 300;

const PATH = "/corporate-offsite-near-delhi", H1 = "Corporate offsites near Delhi";
const IMAGE = "/uploads/2026/10/chakrata-g1.jpg", CHECKED = "December 2026";
const title = "Corporate Offsite near Delhi: Places by Drive Time";
const description = "Six offsite places from Delhi NCR compared by drive time, best months and what teams can do there, with a sample 1-night agenda and an HR checklist.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: PATH }, openGraph: og({ title: `${title} | Travel Devils`, description, url: PATH, image: IMAGE }),
};

// Shortest drive first. Activities come from our own trip pages; distances and times are road estimates.
const PLACES = [
  { slug: "kanatal-tehri", name: "Kanatal and Tehri Lake", drive: "7 to 9 hours", km: "300–325 km", nights: 1, months: "Mar–Jun, Oct–Feb", what: "Zip line, Burma bridge and sky cycling at the campsite, then water sports on the lake" },
  { slug: "chakrata", name: "Chakrata", drive: "7 to 9 hours", km: "320–340 km", nights: 1, months: "Mar–Jun, Oct–Feb", what: "A 5 km hike to Budher Cave, Tiger Falls and a bonfire evening" },
  { slug: "mukteshwar-kainchi-dham", name: "Mukteshwar", drive: "7 to 10 hours", km: "340–350 km", nights: 1, months: "Mar–Jun, Oct–Feb", what: "A 1.5 km hike to a waterfall, Chauli ki Jali and Kainchi Dham" },
  { slug: "udaipur-kumbhalgarh", name: "Udaipur and Kumbhalgarh", drive: "10 to 11 hours to Udaipur, from Gurugram", km: "about 620–630 km", nights: 2, months: "Oct–Mar", what: "Lake Pichola, the City Palace and Kumbhalgarh Fort" },
  { slug: "chopta-tungnath", name: "Chopta", drive: "10 to 12 hours", km: "415–450 km", nights: 2, months: "Apr–Jun, Oct–Nov", what: "Two trek days. Only for teams where everyone wants to walk" },
  { slug: "jibhi-tirthan", name: "Jibhi and Tirthan Valley", drive: "10 to 13 hours", km: "490–505 km", nights: 2, months: null, what: "Two treks, to Choiee Waterfall and Raghupur Fort, from one base" },
];

const AGENDA = [
  { day: "Friday night", items: ["Meet at the pickup point after work and travel overnight"] },
  { day: "Saturday", items: ["Morning: arrive, breakfast, check in and rest", "Late morning: team session or review, about two hours", "Afternoon: lunch, then zip line, Burma bridge and sky cycling in small teams", "Evening: tea, awards or games, dinner and a bonfire"] },
  { day: "Sunday", items: ["Morning: breakfast and a short wrap-up with next steps", "Late morning: Tehri Lake, about an hour away, with water sports paid on the spot", "Afternoon: start the drive back"] },
  { day: "Monday", items: ["Back in Delhi early in the morning. Plan a late start or a work-from-home day"] },
];

const CHECKLIST = [
  { title: "Before you ask for a proposal", items: ["Headcount, with a low and a high number", "First-choice dates and one backup", "The goal: planning, bonding, reward or all three", "Budget per person, and whether it includes 5% GST"] },
  { title: "Before you pay", items: ["Rooms: how many people share, and who needs a single", "Meeting space: seats, screen, power backup and signal", "Food needs, allergies and medical conditions", "Billing name and GSTIN for the invoice", "Cancellation terms for your group and dates"] },
  { title: "The week before", items: ["Final names, phone numbers and emergency contacts", "A government photo ID for everyone. There is no boarding without one", "One person from your side who can take decisions on the trip", "Insurance. We don't provide it, so check your company cover", "A plan for people who don't want to do the activities"] },
];

const FAQS = [
  { q: "Which offsite place is closest to Delhi?", a: "Of the places here, Kanatal is the shortest by distance, at about 300–325 km and 7 to 9 hours by road. For one free day, ask us for a day outing closer to the city." },
  { q: "Is one night enough for an offsite?", a: "Yes, for Kanatal, Chakrata or Mukteshwar, if the team is fine with travelling overnight. If you need a full day of meetings, take two nights." },
  { q: "How big can our group be?", a: "It depends on the rooms at the stay on your dates. Send us your headcount and we'll tell you which places can take everyone together." },
  { q: "How much does a corporate offsite cost?", a: "It depends on the place, dates, group size and hotel. Send your brief and we'll reply with a day-wise plan and a price per person." },
];

export default async function OffsitesNearDelhi() {
  const bySlug = new Map((await getTrips({ limit: 5000 })).map((t) => [t.slug, t]));
  const places = PLACES.flatMap((p) => { const t = bySlug.get(p.slug); return t ? [{ ...p, href: tripHref(t) }] : []; });
  const crumbs = [{ label: "Home", href: "/" }, { label: "Corporate trips", href: "/corporate-trips" }, { label: "Offsites near Delhi" }];
  const cell = "px-4 py-3.5 align-top";
  const cta = <Link href="/corporate-trips#enquiry" className="press inline-block rounded-full bg-brand px-6 py-3.5 font-extrabold text-white hover:bg-brand-dark">Get a proposal</Link>;
  return (
    <>
      <script {...jsonLdScript([breadcrumbs(crumbs), itemList(H1, places.map((p) => ({ title: p.name, href: p.href })))])} />
      <PageHero title={H1} image={IMAGE} crumbs={crumbs}
        intro="Pick a place by drive time first, then plan the days. Here are six places we already run trips to, a sample agenda and a checklist for HR." />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:py-20" aria-labelledby="places">
        <h2 id="places" className="headline text-3xl sm:text-[2.6rem]">Places by drive time</h2>
        <div className="mt-6 overflow-x-auto rounded-[1.5rem] ring-1 ring-line" tabIndex={0} role="region" aria-labelledby="places">
          <table className="w-full min-w-[60rem] text-left text-[15px]">
            <thead className="bg-surface text-sm font-extrabold">
              <tr>{["Place", "Drive from Delhi", "Distance", "Nights to plan", "Best months", "What teams can do"].map((h) => <th key={h} scope="col" className={cell}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {places.map((p) => (
                <tr key={p.slug} className="border-t border-line">
                  <th scope="row" className={`${cell} font-extrabold`}><Link href={p.href} className="text-brand-dark hover:underline">{p.name}</Link></th>
                  <td className={cell}>{p.drive}</td><td className={`${cell} whitespace-nowrap`}>{p.km}</td>
                  <td className={cell}>{p.nights}</td><td className={cell}>{p.months ?? "Ask us"}</td><td className={cell}>{p.what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm text-muted">Distances and times are road estimates, checked in {CHECKED}. Friday evenings, long weekends and rain in the hills add to them. Each link opens our open-group trip; your team gets its own plan.</p>
        <div className="mt-8">{cta}</div>
      </section>

      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="headline text-3xl sm:text-[2.6rem]">Sample 1-night agenda: Kanatal</h2>
          <p className="mt-3 max-w-2xl text-muted">Built on our 1N/2D Kanatal trip, with time added for a team session. We change it to fit your goals.</p>
          <ol className="mt-8 rounded-[1.75rem] bg-white px-6 sm:px-8">
            {AGENDA.map((d) => (
              <li key={d.day} className="grid gap-2 border-line py-6 not-first:border-t sm:grid-cols-[11rem_1fr]">
                <h3 className="headline text-xl">{d.day}</h3>
                <ul className="space-y-2 leading-relaxed">{d.items.map((x) => <li key={x}>{x}</li>)}</ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:pt-20">
        <h2 className="headline text-3xl sm:text-[2.6rem]">Checklist for HR</h2>
        <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-3">
          {CHECKLIST.map((c) => (
            <div key={c.title} className="border-t border-line pt-5">
              <h3 className="font-extrabold">{c.title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-brand">{c.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="mt-10">{cta}</div>
      </section>

      <Faqs items={FAQS} title="Offsites near Delhi: questions, answered" />
    </>
  );
}
