import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Download } from "lucide-react";
import type { getAbroadDetails, getCategory, getDestination } from "@/lib/queries";
import { byDuration, dateShort, durationLabel, inr, openOnline, tripHref } from "@/lib/format";
import { ADVENTURE_TAG, BEST_TAG, COUPLE_TAG, departurePrice, FAMILY_TAG, isPrivate, ON_REQUEST, placesOf } from "@/lib/international";
import { md } from "@/lib/markdown";
import { breadcrumbs, itemList, jsonLdScript } from "@/lib/schema";
import { OpenLeadButton } from "@/components/LeadDialog";
import { WhatsAppLink } from "@/components/ContactLink";
import { INTL_WHATSAPP } from "@/lib/site";
import type { CardTrip } from "./ui";
import { Faqs } from "./Faqs";
import { AllPackages, BestOf, PackageRow } from "./PackageCards";
import { AskFor, QuoteForm } from "./QuoteForm";
import { Rail } from "./Rail";

type Details = Awaited<ReturnType<typeof getAbroadDetails>>[number];
type Category = NonNullable<Awaited<ReturnType<typeof getCategory>>>;
type Destination = NonNullable<Awaited<ReturnType<typeof getDestination>>>;
type Country = { slug: string; name: string; image: string | null };
type Common = { trips: CardTrip[]; details: Details[]; bookable: boolean };

const HOME = "/international-trips";
const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const button = "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold";
const wrap = "mx-auto max-w-7xl px-4";

/** A group trip with its departures: what each costs and whether it can be booked online. */
function groupTrip(trip: CardTrip, details: Details[], bookable: boolean) {
  const d = details.find((x) => x.id === trip.id), today = istToday();
  const dates = (d?.batches ?? []).map((b) => ({
    ...b, price: departurePrice(d!, b, today), sold: b.status === "sold_out",
    href: bookable && b.status !== "sold_out" && openOnline(b.startDate, "international") ? `/booking/${trip.slug}?batch=${b.id}` : null,
  }));
  return { trip, dates, next: dates.find((x) => !x.sold), highlights: d?.highlights ?? [], pdf: d?.itineraryPdf, advance: d?.bookingAmount };
}
type Group = ReturnType<typeof groupTrip>;
const groupsOf = ({ trips, details, bookable }: Common) =>
  trips.filter((t) => !isPrivate(t)).map((t) => groupTrip(t, details, bookable)).sort((a, b) => (a.next?.startDate ?? "9").localeCompare(b.next?.startDate ?? "9"));

const enquire = (g: Group) => ({ title: g.trip.title, batches: g.dates.filter((x) => !x.sold).map((x) => ({ start: x.startDate, end: x.endDate })) });

function Head({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-7 max-w-2xl">
      <h2 className="headline text-3xl sm:text-[2.6rem]">{title}</h2>
      {text && <p className="mt-2.5 text-lg text-muted">{text}</p>}
    </div>
  );
}

function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap gap-1.5 text-sm font-semibold text-white/80">
      {items.map((c, i) => <span key={c.label} className="flex gap-1.5">{i > 0 && <span aria-hidden>/</span>}{c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}</span>)}
    </nav>
  );
}

export function CountryTile({ c, line, href, big }: { c: Country; line: string; href?: string; big?: boolean }) {
  const cls = `card relative block w-full overflow-hidden rounded-[1.5rem] bg-ink text-left text-white ${big ? "aspect-[3/4]" : "aspect-[4/5] sm:aspect-[7/6]"}`;
  const body = (
    <>
      {c.image && <Image src={c.image} alt="" fill sizes="(max-width: 1024px) 48vw, 300px" className="object-cover" />}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-4 pt-16 sm:px-5">
        <span className={`headline block ${big ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>{c.name}</span>
        <span className="mt-1 block text-[13px] font-bold sm:text-sm">{line}</span>
      </span>
    </>
  );
  return href ? <Link href={href} className={cls}>{body}</Link> : <AskFor country={c.name} className={cls}>{body}</AskFor>;
}

function GroupCard({ g }: { g: Group }) {
  const { trip: t, next } = g, p = next?.price;
  return (
    <article className="card flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white">
      <Link href={tripHref(t)} className="group flex flex-col">
        <span className="relative block aspect-[16/10] overflow-hidden bg-surface">
          {t.coverImage && <Image src={t.coverImage} alt="" fill sizes="(max-width: 640px) 88vw, 400px" className="object-cover" />}
          <span className="absolute left-3.5 top-3.5 rounded-full bg-brand px-3 py-1 text-xs font-extrabold text-white">Group trip</span>
        </span>
        <span className="px-5 pt-5">
          <h3 className="headline text-[1.35rem]">{t.title}</h3>
          <span className="mt-1 block text-sm font-semibold text-muted">{[durationLabel(t.durationDays, t.durationNights), ...placesOf(t.tags, t.destinationSlug).slice(0, 3)].join(" · ")}</span>
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-5 pb-5">
        <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${t.title} dates`}>
          {g.dates.slice(0, 4).map((x) => {
            const c = "flex min-h-11 items-center rounded-xl px-3 text-sm font-extrabold";
            return <li key={x.id}>{x.href ? <Link href={x.href} className={`press ${c} bg-surface hover:bg-line`} aria-label={`Book ${dateShort(x.startDate)}`}>{dateShort(x.startDate)}</Link>
              : <span className={`${c} bg-surface ${x.sold ? "text-muted line-through" : ""}`}>{dateShort(x.startDate)}</span>}</li>;
          })}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
          <div>
            {p ? <p><b className="text-xl font-extrabold">{inr(p.price)}</b>{p.was && <s className="ml-2 text-sm font-semibold text-muted">{inr(p.was)}</s>}</p> : <p className="text-xl font-extrabold">On request</p>}
            {p && <p className="text-xs font-semibold text-muted">per person + GST &amp; TCS</p>}
            {p?.until && <p className="mt-0.5 text-[13px] font-bold text-brand">Early bird till {dateShort(p.until)}</p>}
          </div>
          {next?.href ? <Link href={next.href} className={`${button} bg-brand text-white hover:bg-brand-dark`}>Book now</Link>
            : <OpenLeadButton trip={enquire(g)} className={`${button} bg-ink text-white`}>Enquire</OpenLeadButton>}
        </div>
      </div>
    </article>
  );
}

const STEPS = [
  ["Tell us your idea", "The country, the month and who is coming along."],
  ["We plan and price it", "You get a day plan and a price for your dates."],
  ["Change what you like", "Swap a place or add a day, then confirm when it feels right."],
];

export function Quote({ countries, country, trip }: { countries: string[]; country?: string; trip?: string }) {
  return (
    <section id="quote" className="scroll-mt-28 bg-ink py-16 text-white lg:py-20">
      <span id="waitlist" className="block scroll-mt-40" />{/* older links from the home page */}
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <h2 className="headline text-4xl sm:text-5xl">{trip ? "Get a quote for this trip" : country ? `Your own ${country} trip` : "Your dates, your people, our planning"}</h2>
          <p className="mt-4 max-w-lg text-lg text-white/80">A private trip for a couple, a family or friends. Nothing is fixed until you say so.</p>
          <ol className="mt-9 space-y-6">
            {STEPS.map(([t, x], i) => (
              <li key={t} className="flex gap-4">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-white font-extrabold text-ink">{i + 1}</span>
                <div><h3 className="text-lg font-extrabold">{t}</h3><p className="mt-0.5 text-white/75">{x}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <QuoteForm countries={countries} country={country} trip={trip} />
      </div>
    </section>
  );
}

/** Trips with fixed dates first, then private trips, shortest first. */
const datedFirst = (trips: CardTrip[]) => [...trips].sort((a, b) => Number(isPrivate(a)) - Number(isPrivate(b)) || byDuration(a, b));
export const plural = (n: number) => `${n} private trip${n === 1 ? "" : "s"}`;

/** One of the two ways to travel, in the hero: a photo, a few real trips to start from and one button. */
function WayCard({ image, title, text, rows, href, cta, className }: { image: string; title: string; text: string; rows: { href: string; name: string; note: string }[]; href: string; cta: string; className: string }) {
  return (
    <section className="grid overflow-hidden rounded-[1.75rem] bg-white shadow-[var(--shadow-lift)] sm:grid-cols-[2fr_3fr]">
      <div className="relative aspect-[2/1] sm:aspect-auto">
        <Image src={image} alt="" fill sizes="(max-width: 640px) 94vw, (max-width: 1024px) 40vw, 260px" className="object-cover" />
      </div>
      <div className="flex flex-col p-5 sm:p-6">
        <h2 className="headline text-2xl sm:text-[1.75rem]">{title}</h2>
        <p className="mt-1.5 font-semibold text-muted">{text}</p>
        <ul className="my-4 divide-y divide-line border-y border-line">
          {rows.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="flex min-h-11 items-center justify-between gap-3 text-[15px] hover:text-brand">
                <span className="font-extrabold">{r.name}</span><span className="shrink-0 font-semibold text-muted">{r.note}</span>
              </Link>
            </li>
          ))}
        </ul>
        <a href={href} className={`${button} mt-auto self-start ${className}`}>{cta}<ArrowRight className="size-4" aria-hidden /></a>
      </div>
    </section>
  );
}

/** /international-trips once a trip abroad is published. */
export function AbroadPage({ cat, dests, ...data }: Common & { cat: Category; dests: Country[] }) {
  const { trips } = data, groups = groupsOf(data), own = trips.filter(isPrivate);
  const crumbs = [{ label: "Home", href: "/" }, { label: cat.name }];
  const live = dests.map((c) => {
    const next = groups.find((g) => g.trip.destinationSlug === c.slug && g.next)?.next, n = own.filter((t) => t.destinationSlug === c.slug).length;
    const has = trips.some((t) => t.destinationSlug === c.slug);
    return { c, at: next?.startDate ?? "9", href: has ? `${HOME}/international/${c.slug}` : undefined, line: [next && `Next group ${dateShort(next.startDate)}`, n > 0 && plural(n)].filter(Boolean).join(" · ") || (has ? "See the trip" : "Ask us for a plan") };
  }).sort((a, b) => Number(!!b.href) - Number(!!a.href) || a.at.localeCompare(b.at));
  const tiles = [...live, ...ON_REQUEST.filter((x) => !dests.some((d) => d.slug === x.slug)).map((c) => ({ c, href: undefined, line: "Ask us for a plan" }))];
  const names = tiles.map((x) => x.c.name).sort(), ready = live.filter((x) => x.href);
  const best = own.filter((t) => t.tags.includes(BEST_TAG)).slice(0, 4);
  const byCountry = live.map(({ c }) => ({ slug: c.slug, name: c.name, href: `${HOME}/international/${c.slug}`, trips: own.filter((t) => t.destinationSlug === c.slug) })).filter((x) => x.trips.length);
  const advance = groups.find((g) => g.advance)?.advance;

  return (
    <>
      <script {...jsonLdScript([breadcrumbs(crumbs), itemList(cat.name, trips.map((t) => ({ title: t.title, href: tripHref(t) })))])} />
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image src={cat.heroImage || "/uploads/2026/12/intl-hero-islands.jpg"} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
        <div className={`${wrap} pb-36 pt-14 sm:pb-44 sm:pt-20 lg:pb-52 lg:pt-28`}>
          <Crumbs items={crumbs} />
          <h1 className="display max-w-3xl text-[2.6rem] sm:text-7xl">International trips to {ready.length} countries</h1>
          <p className="mt-5 max-w-xl text-lg font-semibold text-white/90 sm:text-xl">Join a group on fixed dates, or tell us your dates and we plan a private trip.</p>
        </div>
      </section>

      <div className={`${wrap} relative -mt-24 grid gap-4 sm:-mt-28 lg:-mt-36 lg:grid-cols-2 lg:gap-5`}>
        {groups.length > 0 && (
          <WayCard image="/uploads/2026/12/intl-group-boat.jpg" title="Join a group" text={`Fixed dates with a trip captain.${advance ? ` Pay ${inr(advance)} per person now to book.` : ""}`}
            rows={groups.filter((g) => g.next).slice(0, 3).map((g) => ({ href: tripHref(g.trip), name: g.trip.title, note: dateShort(g.next!.startDate) }))}
            href="#groups" cta="See all group dates" className="bg-brand text-white hover:bg-brand-dark" />
        )}
        <WayCard image="/uploads/2026/12/intl-private-beach.jpg" title="Plan a private trip" text="Your dates, for couples, families and friends. We send a quote."
          rows={[...byCountry].sort((a, b) => b.trips.length - a.trips.length).slice(0, 3).map((c) => ({ href: c.href, name: c.name, note: plural(c.trips.length) }))}
          href={own.length ? "#private" : "#quote"} cta={own.length ? "Browse private trips" : "Get a quote"} className="bg-ink text-white hover:bg-black" />
      </div>

      <section className={`${wrap} pt-16`}>
        <Head title="Where do you want to go?" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {tiles.map(({ c, line, href }, i) => <CountryTile key={c.slug} c={c} line={line} href={href} big={i < 4} />)}
        </div>
      </section>

      {groups.length > 0 && (
        <section id="groups" className="scroll-mt-28 pt-20">
          <div className={wrap}><Head title="Next group departures" text={advance ? `Pick a date and pay ${inr(advance)} per person now. Our team collects the balance and TCS later.` : undefined} /></div>
          <Rail size="wide" label="Group trips abroad">{groups.map((g) => <GroupCard key={g.trip.id} g={g} />)}</Rail>
        </section>
      )}
      {best.length > 0 && <section id="private" className={`${wrap} scroll-mt-28 pt-20`}><Head title="Best-selling private trips" text="Ready plans you can change. Go on any date." /><PackageRow trips={best} /></section>}
      {byCountry.length > 0 && <section id={best.length ? undefined : "private"} className="mt-20 scroll-mt-28 bg-surface py-16"><div className={wrap}><BestOf countries={byCountry} /></div></section>}
      {own.length > 0 && <section className={`${wrap} pt-20`}><Head title="All packages" /><AllPackages trips={datedFirst(trips)} /></section>}

      <div className="h-20" />
      <Quote countries={names} />
      <About content={cat.content} />
      <Faqs items={cat.faqs} />
    </>
  );
}

function About({ content }: { content: string | null }) {
  return content ? <section id="guide" className="mx-auto max-w-3xl scroll-mt-28 px-4 pt-16"><div className="prose-admin" dangerouslySetInnerHTML={{ __html: md(content) }} /></section> : null;
}

/** /international-trips/international/{country}: the group trip with its dates first, then private trips by who is going. */
export function CountryPage({ cat, dest, countries, ...data }: Common & { cat: { name: string }; dest: Destination; countries: string[] }) {
  const { trips } = data, groups = groupsOf(data), own = trips.filter(isPrivate);
  const crumbs = [{ label: "Home", href: "/" }, { label: cat.name, href: HOME }, { label: dest.name }];
  const from = Math.min(...groups.flatMap((g) => g.dates.filter((x) => !x.sold && x.price).map((x) => x.price!.price)));
  const tagged = (tag: string) => own.filter((t) => t.tags.includes(tag)).slice(0, 4);
  const every = [
    { id: "best", nav: "Best sellers", title: "Best-selling private trips", text: "Go on any date. Change any part of the plan.", trips: tagged(BEST_TAG) },
    { id: "two", nav: "Trips for two", title: "Trips for two", text: "Honeymoons, anniversaries or no reason at all.", trips: tagged(COUPLE_TAG) },
    // Bali's list is for friends as well as families (owner's wording)
    { id: "family", nav: dest.slug === "bali" ? "Friends and family" : "Family holidays", title: dest.slug === "bali" ? "Friends and family trips" : "Family holidays", text: "Plans that leave time for children and grandparents.", trips: tagged(FAMILY_TAG) },
    { id: "adventure", nav: "Adventure trips", title: "Adventure trips", text: "Safaris, boat rides and days outdoors.", trips: tagged(ADVENTURE_TAG) },
  ].filter((r) => r.trips.length);
  // A small country can fit in one row (Georgia, Philippines): show that row only, so no trip is listed twice
  const full = every.find((r) => r.trips.length === trips.length), rows = full ? [full] : every;
  const all = own.length > 0 && !full;
  const nav = [groups.length > 0 && ["#dates", "Dates and prices"], ...rows.map((r) => [`#${r.id}`, r.nav]), all && ["#all", `All ${dest.name} trips`], ["#quote", "Plan a private trip"], dest.content && ["#guide", "Before you go"]].filter((x): x is string[] => !!x);

  return (
    <>
      <script {...jsonLdScript([breadcrumbs(crumbs), ...(trips.length ? [itemList(`${dest.name} trips`, trips.map((t) => ({ title: t.title, href: tripHref(t) })))] : [])])} />
      <section className="relative isolate overflow-hidden bg-ink text-white">
        {/* Dubai: keep the top of the Burj Khalifa in the wide banner */}
        {dest.heroImage && <Image src={dest.heroImage} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className={`-z-10 object-cover ${dest.slug === "dubai" ? "object-[50%_20%]" : ""}`} />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/35 to-black/30" />
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-7 pb-10 pt-24 sm:pt-44`}>
          <div className="max-w-3xl">
            <Crumbs items={crumbs} />
            <h1 className="display text-6xl sm:text-8xl">{dest.name}</h1>
            {dest.intro && <p className="mt-4 text-lg font-semibold sm:text-xl">{dest.intro}</p>}
            {Number.isFinite(from) && <p className="mt-2 font-bold text-white/85">Group trips from {inr(from)} per person + GST &amp; TCS</p>}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {groups.some((g) => g.next) && <a href="#dates" className={`${button} bg-brand text-white hover:bg-brand-dark`}>See dates</a>}
            <WhatsAppLink number={INTL_WHATSAPP} text={`Hi Travel Devils! I have a question about ${dest.name}.`} className={`${button} bg-white text-ink`}>WhatsApp us</WhatsAppLink>
          </div>
        </div>
      </section>

      <nav aria-label="On this page" className="border-b border-line">
        <div className="rail mx-auto max-w-7xl gap-2 py-3.5 [grid-auto-columns:max-content]">
          {nav.map(([href, l]) => <a key={href} href={href} className="press flex min-h-11 items-center rounded-full bg-surface px-5 text-sm font-extrabold hover:bg-line">{l}</a>)}
        </div>
      </nav>

      {groups.length > 0 && (
        <section id="dates" className={`${wrap} scroll-mt-28 pt-16`}>
          <Head title={groups.length > 1 ? "Our group trips" : "Our next group trip"} />
          <div className="space-y-6">{groups.map((g) => <GroupFeature key={g.trip.id} g={g} />)}</div>
        </section>
      )}
      {rows.map((r) => <section key={r.id} id={r.id} className={`${wrap} scroll-mt-28 pt-20`}><Head title={r.title} text={r.text} /><PackageRow trips={r.trips} /></section>)}
      {all && <section id="all" className={`${wrap} scroll-mt-28 pt-20`}><Head title={`All ${dest.name} trips`} /><AllPackages trips={datedFirst(trips)} /></section>}

      <div className="h-20" />
      <Quote countries={countries} country={dest.name} />
      <About content={dest.content} />
      <Faqs items={dest.faqs} />
    </>
  );
}

function GroupFeature({ g }: { g: Group }) {
  const { trip: t } = g;
  return (
    <article className="grid overflow-hidden rounded-[2rem] ring-1 ring-line lg:grid-cols-2">
      <div className="relative min-h-72 bg-surface sm:min-h-96">
        {t.coverImage && <Image src={t.coverImage} alt="" fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />}
      </div>
      <div className="p-5 sm:p-8">
        <p className="flex gap-2 text-xs font-extrabold"><span className="rounded-full bg-brand px-3 py-1 text-white">Group trip</span><span className="rounded-full bg-surface px-3 py-1">{durationLabel(t.durationDays, t.durationNights)}</span></p>
        <h3 className="headline mt-3.5 text-2xl sm:text-3xl"><Link href={tripHref(t)} className="hover:text-brand">{t.title}</Link></h3>
        <p className="mt-1.5 font-semibold text-muted">{placesOf(t.tags, t.destinationSlug).join(" · ")}</p>
        {g.highlights.length > 0 && <ul className="mt-5 space-y-2">{g.highlights.slice(0, 4).map((h) => <li key={h} className="flex gap-2.5 font-semibold"><Check className="mt-1 size-4 shrink-0 text-brand" strokeWidth={3} aria-hidden />{h}</li>)}</ul>}
        <ul className="mt-6 space-y-2.5">
          {g.dates.map((x) => (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-line px-4 py-3.5">
              <div>
                <p><b className="text-lg font-extrabold">{dateShort(x.startDate)}</b><span className="font-semibold text-muted"> to {dateShort(x.endDate)} {x.endDate.slice(0, 4)}</span></p>
                {x.price && <p className="text-sm font-bold"><span className={x.price.was ? "text-brand" : ""}>{inr(x.price.price)}</span>{x.price.was && (x.price.until ? <span className="text-muted"> if you book by {dateShort(x.price.until)}, then {inr(x.price.was)}</span> : <s className="ml-1.5 text-muted">{inr(x.price.was)}</s>)}</p>}
              </div>
              {x.sold ? <span className="text-sm font-extrabold text-muted">Sold out</span>
                : x.href ? <Link href={x.href} aria-label={`Book now, leaving ${dateShort(x.startDate)}`} className={`${button} bg-brand text-white hover:bg-brand-dark`}>Book now</Link>
                : <OpenLeadButton trip={{ ...enquire(g), selected: x.startDate }} className={`${button} bg-ink text-white`}>Enquire</OpenLeadButton>}
            </li>
          ))}
        </ul>
        {g.dates.length === 0 && <p className="mt-6 rounded-2xl bg-surface px-4 py-3.5 font-bold">New dates are being planned. Ask us for the next one.</p>}
        {g.next?.price && <p className="mt-3 text-sm font-semibold text-muted">Per person{g.next.price.label ? `, ${g.next.price.label.toLowerCase()}` : ""}, + GST &amp; TCS.{g.advance ? ` Pay ${inr(g.advance)} per person now.` : ""}</p>}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link href={tripHref(t)} className={`${button} border border-line hover:border-ink`}>See the day plan</Link>
          {g.pdf && <a href={g.pdf} download={`${t.title} - Travel Devils.pdf`} className={`${button} border border-line hover:border-ink`}><Download className="size-4" aria-hidden />Download PDF</a>}
        </div>
      </div>
    </article>
  );
}
