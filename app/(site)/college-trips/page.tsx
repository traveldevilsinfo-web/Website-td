import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getDestinationsWithTrips, getTrips } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { og } from "@/lib/seo";
import { durationLabel, tripHref } from "@/lib/format";
import { TRIP_FIT } from "@/lib/trip-fit";
import { breadcrumbs, jsonLdScript, orgRef, SITE } from "@/lib/schema";
import { SectionHead } from "@/components/site/ui";
import { Faqs } from "@/components/site/Faqs";
import { CollegeEnquiry } from "@/components/site/CollegeEnquiry";

export const revalidate = 300;

const PATH = "/college-trips", H1 = "College trips from Delhi";
const IMAGE = "/uploads/2026/10/kanatal-g1.jpg";
const title = "College Trip Organiser in Delhi: Group Tours and Treks";
const description = "Fresher trips, farewells, treks and industrial visits for college groups from Delhi. See trip ideas, the rules on every trip and what your college should arrange.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: PATH }, openGraph: og({ title: `${title} | Travel Devils`, description, url: PATH, image: IMAGE }),
};

// Trips we already run that suit each kind of group. A trip that is unpublished drops out by itself.
const KINDS = [
  { title: "Fresher trip", text: "A first trip together works best when it is short, with activities everyone can join.", trips: ["kanatal-tehri", "chakrata", "mukteshwar-kainchi-dham"] },
  { title: "Farewell trip", text: "Two nights give the batch a proper last trip, with an evening together at the stay.", trips: ["kasol-tosh", "jibhi-tirthan", "manali-sissu-kasol"] },
  { title: "Trek", text: "Pick by the longest walking day. Everyone in the group has to be able to finish it.", trips: ["mcleodganj-triund-trek", "kasol-kheerganga-trek", "chopta-tungnath"] },
  { title: "Industrial visit", text: "Tell us the department, the subject and the region, such as Manali. The site decides who can visit and when, so start early and keep a second date.", trips: [] },
];

const RULES = [
  { title: "Photo ID", text: "Every traveller carries a valid government photo ID. There is no boarding without one." },
  { title: "No drinking or smoking on the journey", text: "Both are strictly prohibited during the journey. Narcotics, weapons and fireworks are banned." },
  { title: "Harassment", text: "It is not tolerated. Anyone responsible is removed from the trip without a refund." },
  { title: "Health", text: "Tell us about medical conditions before the trip. We don't provide insurance, so arrange cover for the group." },
];

const COLLEGE_LIST = [
  "Written permission for the trip from your college",
  "The faculty members who will travel, with their phone numbers",
  "A final list of names, with a parent or guardian contact for each student",
  "Medical conditions, allergies and food needs",
  "A government photo ID for every traveller",
  "Travel insurance for the group, if your college asks for it",
];

const ASK = [
  "How rooms are split, and where faculty stay",
  "Who your contact is during the trip, day and night",
  "How you want updates sent to faculty and parents",
  "What the price covers, and what students pay for on the spot",
  "Payment dates and cancellation terms for your group",
];

const FAQS = [
  { q: "How much does a college trip cost?", a: "It depends on the place, dates, number of students and room sharing. Send the form and we'll reply with a plan and a price per student." },
  { q: "Can we change the plan of a trip on your site?", a: "Yes. The trips here are starting points. Tell us your dates and what the group wants to do, and we plan a private trip around it." },
  { q: "Can students join one of your open group trips instead?", a: "Yes. A few friends can book seats on any [upcoming trip](/upcoming-trips). For a whole batch or department, a private trip is easier to manage." },
  { q: "What is the cancellation policy?", a: "Ask for the terms for your group and dates before you pay. The policy for our regular trips is on the [cancellation page](/cancellation-policy)." },
];

export default async function CollegeTrips() {
  const [trips, dests, { whatsapp }] = await Promise.all([getTrips({ limit: 5000 }), getDestinationsWithTrips(), getSettings()]);
  const bySlug = new Map(trips.map((t) => [t.slug, t]));
  return (
    <>
      <script {...jsonLdScript([
        breadcrumbs([{ label: "Home", href: "/" }, { label: "College trips" }]),
        { "@context": "https://schema.org", "@type": "Service", name: H1, serviceType: "College group travel", description, url: SITE + PATH, provider: orgRef, areaServed: { "@type": "City", name: "Delhi" } },
      ])} />
      <section className="relative isolate -mt-px overflow-hidden bg-ink text-white">
        <Image src={IMAGE} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/70 to-black/35" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1fr_30rem] lg:py-24">
          <div>
            <nav aria-label="Breadcrumb" className="mb-5 flex gap-1.5 text-sm font-semibold text-white/70">
              <Link href="/" className="hover:text-white">Home</Link><span aria-hidden>/</span><span className="text-white">College trips</span>
            </nav>
            <h1 className="display text-[2.6rem] sm:text-6xl lg:text-7xl">{H1}</h1>
            <p className="mt-5 max-w-xl text-lg font-semibold text-white/85">Fresher trips, farewells, treks and industrial visits, planned privately for your batch, club or department.</p>
          </div>
          <div id="enquiry" className="scroll-mt-32">
            <p className="mb-3 text-center text-sm font-bold text-white/80 lg:text-left">Tell us about your group. We&apos;ll reply with a plan and a price per student.</p>
            <CollegeEnquiry whatsapp={whatsapp} destinations={dests.map((d) => d.name)} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl py-16 sm:py-20">
        <SectionHead title="Which trip suits your group?" subtitle="These are trips we already run for open groups. We can plan the same places for your college alone." />
        <ul className="grid gap-4 px-4 md:grid-cols-2">
          {KINDS.map((k) => {
            const list = k.trips.flatMap((s) => bySlug.get(s) ?? []);
            return (
              <li key={k.title} className="rounded-[1.75rem] bg-surface p-6 sm:p-8">
                <h3 className="headline text-2xl">{k.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{k.text}</p>
                {list.length > 0 ? (
                  <ul className="mt-5 divide-y divide-line border-t border-line">
                    {list.map((t) => (
                      <li key={t.id} className="py-3">
                        <Link href={tripHref(t)} className="font-extrabold text-brand-dark hover:underline">{t.title.replace(/\s*\(\d+N\/\d+D\)$/, "")}</Link>
                        <span className="text-sm font-semibold text-muted"> · {durationLabel(t.durationDays, t.durationNights)}</span>
                        {TRIP_FIT[t.slug] && <span className="mt-0.5 block text-[15px]">{TRIP_FIT[t.slug].walk}</span>}
                      </li>
                    ))}
                  </ul>
                ) : <a href="#enquiry" className="mt-5 inline-block font-extrabold text-brand-dark hover:underline">Send us your subject and dates</a>}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="headline text-3xl sm:text-[2.6rem]">For faculty: rules on every trip</h2>
          <dl className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {RULES.map((r) => (
              <div key={r.title} className="border-t border-line py-5">
                <dt className="font-extrabold">{r.title}</dt><dd className="mt-1 leading-relaxed text-muted">{r.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 grid gap-4 lg:grid-cols-2">
            {[{ h: "What your college should arrange", items: COLLEGE_LIST }, { h: "Settle these with us before you pay", items: ASK }].map((c) => (
              <div key={c.h} className="rounded-[1.75rem] bg-white p-6 sm:p-8">
                <h2 className="headline text-2xl">{c.h}</h2>
                <ul className="mt-4 list-disc space-y-2.5 pl-5 leading-relaxed marker:text-brand">{c.items.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
          <a href="#enquiry" className="press mt-8 inline-block rounded-full bg-brand px-6 py-3.5 font-extrabold text-white hover:bg-brand-dark">Get a trip plan</a>
        </div>
      </section>

      <Faqs items={FAQS} title="College trips: questions, answered" />
    </>
  );
}
