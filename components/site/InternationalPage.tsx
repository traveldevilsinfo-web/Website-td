import Image from "next/image";
import Link from "next/link";
import { BellRing, Gift, UsersRound } from "lucide-react";
import type { getInternationalDestinations } from "@/lib/queries";
import { SectionHead } from "./ui";
import { WaitlistForm } from "./WaitlistForm";

type Dest = Awaited<ReturnType<typeof getInternationalDestinations>>[number];

const PERKS = [
  { icon: Gift, title: "Exclusive launch offers", text: "Special offers for waitlist members only, sent to you the day International Packages launch." },
  { icon: BellRing, title: "First to know", text: "Hear about new destinations, dates and prices before anyone else." },
  { icon: UsersRound, title: "The Travel Devils way", text: "Group trips with a trip captain, a crew of like-minded travellers and everything planned for you." },
];

/** /international-trips before any international trip is published: a waitlist landing page. */
export function InternationalPage({ dests, image, whatsapp }: { dests: Dest[]; image?: string | null; whatsapp: string }) {
  return (
    <>
      <section className="relative isolate -mt-px overflow-hidden bg-ink text-white">
        {image && <Image src={image} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className="-z-10 object-cover" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/55 to-black/30" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1fr_30rem] lg:py-24">
          <div>
            <nav aria-label="Breadcrumb" className="mb-5 flex gap-1.5 text-sm font-semibold text-white/70">
              <Link href="/" className="hover:text-white">Home</Link><span aria-hidden>/</span><span className="text-white">International Packages</span>
            </nav>
            <p className="eyebrow text-accent">Launching soon</p>
            <h1 className="display mt-3 text-5xl sm:text-6xl lg:text-7xl">International Packages</h1>
            <p className="mt-5 max-w-xl text-lg font-semibold text-white/85">
              Group trips abroad, planned the Travel Devils way. Join the waitlist to be the first to know when bookings open, and get exclusive special offers at launch.
            </p>
            {dests.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {dests.map((d) => <li key={d.slug} className="glass-dark rounded-full px-4 py-2 text-sm font-bold ring-1 ring-white/20">{d.name}</li>)}
                <li className="glass-dark rounded-full px-4 py-2 text-sm font-bold ring-1 ring-white/20">More coming</li>
              </ul>
            )}
          </div>
          <div id="waitlist" className="scroll-mt-32">
            <WaitlistForm destinations={dests.map((d) => d.name)} whatsapp={whatsapp} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SectionHead eyebrow="Why join the waitlist" title="Be first in line" />
        <ul className="grid gap-4 sm:grid-cols-3">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card rounded-[1.75rem] bg-surface p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand text-white"><Icon className="size-6" aria-hidden /></span>
              <h3 className="headline mt-5 text-lg leading-snug">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {dests.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:pb-20">
          <SectionHead eyebrow="Where we're heading" title="First destinations" />
          <div className="grid gap-5 sm:grid-cols-2">
            {dests.map((d) => (
              <a key={d.slug} href="#waitlist" className="card group relative block aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-surface">
                {d.heroImage && <Image src={d.heroImage} alt={d.name} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute inset-x-6 bottom-6 text-white">
                  <span className="block text-2xl font-extrabold">{d.name}</span>
                  {d.intro && <span className="mt-1 line-clamp-2 block max-w-md text-sm font-semibold text-white/85">{d.intro}</span>}
                  <span className="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-extrabold text-ink">Join the Waitlist</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-brand px-8 py-10 text-white sm:px-12">
          <div className="flex items-center gap-4">
            <Gift className="size-10 shrink-0" aria-hidden />
            <div>
              <h2 className="headline text-2xl sm:text-3xl">Don&apos;t miss the launch offer</h2>
              <p className="mt-1 font-semibold text-white/80">Join the waitlist and we&apos;ll send it to you first.</p>
            </div>
          </div>
          <a href="#waitlist" className="press rounded-full bg-white px-7 py-4 font-extrabold text-ink hover:bg-white/90">Join the Waitlist</a>
        </div>
      </section>
    </>
  );
}
