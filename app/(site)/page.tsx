import { isPrivate } from "@/lib/international";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { byDuration, destinationHref, durationLabel, inr, tripHref, placeName } from "@/lib/format";
import { getCategories, getDeparturesOn, getDestinationsWithTrips, getHolidayTrips, getInternationalDestinations, getPosts, getTrips } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { og } from "@/lib/seo";
import { Hero } from "@/components/site/Hero";
import { Burst, Snowfall } from "@/components/site/holiday/Holiday";
import { PolaroidLine } from "@/components/site/holiday/PolaroidLine";
import { ExploreDestinations } from "@/components/site/ExploreDestinations";
import { InstagramFeed } from "@/components/site/InstagramFeed";
import { getInstagramFeed } from "@/lib/instagram";
import { ExploreCategories, type CategoryCard } from "@/components/site/ExploreCategories";
import { Rail } from "@/components/site/Rail";
import { UpcomingTabs } from "@/components/site/UpcomingTabs";
import { CtaBand, SectionHead, TripCard } from "@/components/site/ui";
import { Faqs } from "@/components/site/Faqs";
import { TripAccordion } from "@/components/site/TripAccordion";
import { Reels } from "@/components/site/Reels";
import { googleRating, LISTINGS, mapsUrl, postalAddress } from "@/lib/site";
import { jsonLdScript, SITE } from "@/lib/schema";
import { PLACE_GUIDES } from "@/lib/place-guides";
import { thisFriday } from "@/lib/trip-answer";
import { FridayCards } from "@/components/site/FridayCards";
import { CountriesAbroad, PrivateAbroad } from "@/components/site/HomeAbroad";
import { getPlace, placeTags, placeTrips, tripPhoto as photo } from "@/lib/places";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Group Trips from Delhi Every Friday",
  description: "Group trips, Himalayan treks, weekend getaways from Delhi and international tours with weekly departures. Small groups, trip captains, all-inclusive packages.",
  alternates: { canonical: "/" },
  openGraph: og({ url: "/", title: "Group Trips from Delhi Every Friday | Travel Devils" }),
};

const WHY = [
  { title: "Trip captains who care", text: "Every group travels with an experienced captain who handles the details so you can switch off." },
  { title: "Safety first, always", text: "Vetted stays, verified transport and local partners on every route." },
  { title: "Solo? You're in good company", text: "Most of our travellers join solo and leave with friends. Group sizes stay between 8 and 50." },
  { title: "All-inclusive, no surprises", text: "Stays, travel, sightseeing and meals are listed upfront, so you know exactly what you pay for." },
];

export default async function Home() {
  const friday = thisFriday();
  const [settings, all, cats, dests, posts, insta, abroad, holiday, leaving] = await Promise.all([
    getSettings(), getTrips(), getCategories(), getDestinationsWithTrips(), getPosts(3), getInstagramFeed(), getInternationalDestinations(), getHolidayTrips(), getDeparturesOn(friday),
  ]);
  const trips = all.filter((t) => !isPrivate(t)); // quote-only trips are listed on the pages about trips abroad
  // International Packages waitlist teaser, until the first international trip is published (then its rail takes over)
  const waitlist = !trips.some((t) => t.region === "international") && abroad.length > 0;

  const slides = settings.heroSlides.length
    ? settings.heroSlides
    : dests.filter((d) => d.cover).slice(0, 4).map((d) => ({ image: d.cover!, place: d.name }));

  // Upcoming: trips with departures (sorted by next date); fall back to all trips if none scheduled yet.
  const scheduled = trips.filter((t) => t.batches.length).sort((a, b) => a.batches[0].start.localeCompare(b.batches[0].start));
  const upcoming = scheduled.length ? scheduled : trips;
  const months = [...new Set(scheduled.flatMap((t) => t.batches.map((b) => b.start.slice(0, 7))))].sort().slice(0, 8)
    .map((key, _, all) => ({ key, label: new Date(key + "-01T00:00:00").toLocaleString("en-IN", { month: "short" }) + (key.slice(0, 4) !== all[0].slice(0, 4) ? ` ’${key.slice(2, 4)}` : "") }));

  // Each category row runs shortest trip first (1N, 2N, 3N…).
  const rails = cats.map((c) => ({ cat: c, trips: trips.filter((t) => t.categorySlug === c.slug).sort(byDuration) })).filter((r) => r.trips.length);

  // Christmas & New Year polaroids: one trip per place (its shortest), so the line isn't five Manalis in a row.
  // Only labelled holiday departures count; when the last one has left the section disappears by itself.
  const polaroids = holiday.trips.map((t) => ({ ...t, open: t.holidayDates.filter((b) => b.status !== "sold_out") })).filter((t) => t.open.length && (photo(t) ?? t.coverImage))
    .sort(byDuration).filter((t, i, all) => all.findIndex((o) => o.tags[0] === t.tags[0]) === i)
    .map((t) => {
      const price = inr(t.holidayPrice ?? t.salePrice ?? t.basePrice);
      const place = t.tags[0] ? placeName(t.tags[0]) : "";
      const caption = place && t.title.includes(place) ? place : t.title.split(/[,&:(]/)[0].trim(); // the Chitkul trip is tagged "shimla"
      const dates = [...new Set(t.open.map((b) => new Date(b.start + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })))].join(", ");
      return {
        href: tripHref(t), title: t.title.replace(/\s*\(\d+N\/\d+D\)$/, ""), caption, price, image: (photo(t) ?? t.coverImage)!,
        line: [durationLabel(t.durationDays, t.durationNights), `leaves ${dates}`, price && `from ${price}`].filter(Boolean).join(" · "),
      };
    });

  const intl = rails.find((r) => r.cat.slug === "international-trips");
  const rail = (slug: string) => {
    const r = rails.find((x) => x.cat.slug === slug);
    return r && (
      <section className="pt-16">
        <SectionHead title={r.cat.name} subtitle={r.cat.intro ?? undefined} href={`/${slug}`} />
        <Rail label={r.cat.name}>{r.trips.map((t) => <TripCard key={t.id} trip={t} />)}</Rail>
      </section>
    );
  };

  // "Explore destinations": one tile per place (a trip's first tag). It opens the destination page of that name, the
  // place's own page, or the trip itself when there is only one.
  const places = placeTags(trips).map((tag) => {
    const list = placeTrips(trips, tag), dest = dests.find((d) => d.slug === tag);
    const own = list.filter((t) => t.tags[0] === tag);
    return {
      name: placeName(tag),
      trips: list.length, image: own.map(photo).find(Boolean) ?? own[0]?.coverImage ?? null,
      href: list.length > 1 && dest ? destinationHref(dest) : list.length > 1 && getPlace(trips, tag) ? `/destinations/${tag}` : tripHref(list[0]),
      categories: [...new Set(list.map((t) => t.categorySlug).filter((c): c is string => !!c))],
    };
  }).sort((a, b) => b.trips - a.trips || a.name.localeCompare(b.name));

  // "Explore categories" cards: real counts and lowest prices; the photo is a plain trip photo from that category.
  const plain = (list: typeof trips) => list.flatMap((t) => [t.coverImage, ...t.gallery]).find((u) => u?.startsWith("/uploads/2026/")) ?? list[0]?.coverImage ?? null;
  const facts = (list: typeof trips) => {
    const from = Math.min(...list.map((t) => t.holidayPrice ?? t.salePrice ?? t.basePrice ?? Infinity)); // same as the trip cards
    return `${list.length} trip${list.length === 1 ? "" : "s"}${Number.isFinite(from) ? ` · from ${inr(from)}` : ""}`;
  };
  const inCat = (slug: string) => trips.filter((t) => t.categorySlug === slug);
  const spiritual = trips.filter((t) => t.tags.includes("spiritual"));
  const categoryCards: CategoryCard[] = [
    { slug: "weekend-getaways", title: "Weekend Getaways", tagline: "Leave Friday night, back before work.", icon: "tent" as const, tint: "#16a34a" },
    { slug: "backpacking-trips", title: "Backpacking Trips", tagline: "Three nights in the hills with a crew.", icon: "backpack" as const, tint: "#2563eb" },
    { slug: "treks", title: "Himalayan Treks", tagline: "From first summits to high passes.", icon: "footprints" as const, tint: "#0d9488" },
    { slug: "biking-trips", title: "Ladakh Bike Trips", tagline: "Leh, Nubra and Pangong by bike or SUV.", icon: "bike" as const, tint: "#dc061d" },
  ].map(({ slug, ...c }) => ({ ...c, href: `/${slug}`, list: inCat(slug) })).filter((c) => c.list.length)
    .map(({ list, ...c }) => ({ ...c, image: plain(list), meta: facts(list) }));
  if (spiritual.length) categoryCards.push({ title: "Spiritual Trips", tagline: "Kedarnath, Kainchi Dham and more.", href: "/spiritual-trips", icon: "sparkles", tint: "#d97706", image: plain([...spiritual].reverse()), meta: facts(spiritual) });
  categoryCards.push({ title: "Corporate Trips", tagline: "Offsites and team outings, planned for you.", href: "/corporate-trips", icon: "briefcase", tint: "#7c3aed", image: plain(trips.filter((t) => t.destinationSlug === "rajasthan")), meta: "Get a proposal" });

  const google = googleRating(settings.stats);

  // Brand entity for Google / AI answers: who we are, how to reach us, where we're listed.
  const sameAs = [...Object.values(settings.socials).filter(Boolean), LISTINGS.justdial, LISTINGS.linkedin];
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "TravelAgency", "@id": `${SITE}/#org`, name: "Travel Devils", url: SITE,
      founder: { "@type": "Person", name: "Harshit Gupta" }, logo: `${SITE}/logo.png`, image: `${SITE}/logo.png`, telephone: settings.phone || undefined, email: settings.email || undefined,
      ...(settings.address && { address: postalAddress(settings.address), hasMap: mapsUrl(settings.address) }), sameAs,
      areaServed: ["Delhi", "Ghaziabad", "Noida", "Gurugram", "Faridabad"].map((name) => ({ "@type": "City", name })),
      contactPoint: settings.phone ? { "@type": "ContactPoint", telephone: settings.phone, contactType: "customer service", areaServed: "IN", availableLanguage: ["en", "hi"] } : undefined,
    },
    { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE}/#website`, name: "Travel Devils", url: SITE, publisher: { "@id": `${SITE}/#org` }, inLanguage: "en-IN" },
  ];

  return (
    <>
      <script {...jsonLdScript(jsonLd)} />
      <Hero copy={{ ...settings.hero, eyebrow: settings.hero.eyebrow || (google && /\d/.test(google.count) ? `${google.value}★ from ${google.count.replace("reviews", "Google reviews")}` : "") }} decor={settings.festive && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <Snowfall />
          <Burst className="right-[12%] top-[24%]" color="#f7c95c" dist={90} />
          <Burst className="right-[27%] top-[38%] max-sm:hidden" color="#ff5a6e" delay={1.8} dist={70} />
          <Burst className="right-[7%] top-[52%] max-sm:hidden" color="#7fe0b0" delay={3.4} dist={60} />
        </div>
      )} slides={slides} stats={settings.stats}
        popular={dests.slice(0, 6).map((d) => ({ label: d.name, href: destinationHref(d), image: d.heroImage ?? d.cover, meta: `${d.trips} trip${d.trips === 1 ? "" : "s"}` }))} />

      {settings.festive && polaroids.length > 0 && <PolaroidLine items={polaroids} eyebrow={`Christmas & New Year · Winter ’${String(holiday.window.newYear - 1).slice(2)}`} />}

      <FridayCards date={friday} trips={trips} departures={leaving} />

      <CountriesAbroad trips={all} dests={abroad} />

      {rail("weekend-getaways")}

      <section className="pt-14">
        <SectionHead eyebrow="Pick your dates" title={scheduled.length ? "All upcoming group trips" : "Trips we love"}
          subtitle="Choose a month and how long you have." href="/upcoming-trips" />
        <UpcomingTabs trips={upcoming} months={months} />
      </section>

      <div className="pt-6">
        <ExploreDestinations places={places} tabs={rails.map(({ cat }) => ({ slug: cat.slug, label: cat.name }))} />
      </div>

      {/* International sits right after the destinations: its trips, or the waitlist teaser until there are some */}
      {intl && (
        <section className="pt-16">
          <SectionHead title="Group trips abroad" subtitle={intl.cat.intro ?? undefined} href={`/${intl.cat.slug}`} />
          <TripAccordion trips={intl.trips} />
        </section>
      )}
      <PrivateAbroad trips={all} />
      {waitlist && (
        <section className="pt-16" aria-labelledby="intl-title">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 max-w-2xl">
              <p className="eyebrow mb-2 text-brand">Launching soon</p>
              <h2 id="intl-title" className="headline text-3xl sm:text-[2.6rem]">International Packages</h2>
              <p className="mt-3 text-muted">Group trips abroad are on the way. Join the waitlist to hear first and get exclusive special offers at launch.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {abroad.slice(0, 2).map((d) => (
                <Link key={d.slug} href="/international-trips#waitlist" className="card group relative block aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-surface">
                  {d.heroImage && <Image src={d.heroImage} alt={d.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-ink">Coming soon</span>
                  <span className="absolute inset-x-5 bottom-5 text-2xl font-extrabold text-white">{d.name}</span>
                </Link>
              ))}
              <Link href="/international-trips#waitlist" className="card press flex flex-col justify-between rounded-[1.75rem] bg-brand p-7 text-white sm:col-span-2 lg:col-span-1">
                <span className="text-sm font-extrabold uppercase tracking-wider text-white/80">Waitlist</span>
                <span>
                  <span className="headline block text-2xl sm:text-3xl">Get exclusive offers at launch</span>
                  <span className="mt-2 block font-semibold text-white/85">Waitlist members get special launch offers before anyone else.</span>
                  <span className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-extrabold text-ink">Join the Waitlist →</span>
                </span>
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="pt-20" aria-labelledby="cats-title">
        <div className="mx-auto mb-9 max-w-2xl px-4 text-center">
          <p className="eyebrow text-brand">Find your kind of trip</p>
          <h2 id="cats-title" className="headline mt-2 text-3xl sm:text-[2.6rem]">Explore categories</h2>
          <p className="mt-3 text-muted">Weekend escapes, treks, Ladakh on a bike or a temple trail. Pick a style and see every trip in it.</p>
        </div>
        <ExploreCategories items={categoryCards} />
      </section>

      {/* Treks and bike trips are one tap away in the cards above, so only backpacking keeps a rail here */}
      {rail("backpacking-trips")}

      {/* Group bookings */}
      <section className="mx-auto max-w-7xl px-4 pt-20" aria-label="Corporate and college groups">
        <div className="grid gap-4 md:grid-cols-2">
          <Link href="/corporate-trips" className="card press flex flex-col justify-between gap-8 rounded-[1.75rem] bg-ink p-8 text-white">
            <span><span className="headline block text-2xl sm:text-3xl">Corporate trips</span>
              <span className="mt-2 block text-white/75">Offsites, team outings and conferences. Share your team size and dates, and we send a plan with a per-person price.</span></span>
            <span className="font-extrabold">Get a proposal →</span>
          </Link>
          <Link href="/college-trips" className="card press flex flex-col justify-between gap-8 rounded-[1.75rem] bg-surface p-8">
            <span><span className="headline block text-2xl sm:text-3xl">College trips</span>
              <span className="mt-2 block text-muted">Travelling with your batch, club or department? Tell us your dates and group size, and we plan a private trip.</span></span>
            <span className="font-extrabold text-brand-dark">Plan a college trip →</span>
          </Link>
        </div>
      </section>

      {/* Why */}
      <section className="mt-24 bg-surface py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow mb-2 text-brand">Why Travel Devils</p>
            <h2 className="headline text-3xl sm:text-[2.6rem]">Trips that feel like they were planned by your most organised friend.</h2>
            <dl className="mt-10 grid grid-cols-2 gap-6">
              {settings.stats.map((s) => (
                <div key={s.label}><dd className="text-4xl font-extrabold tracking-tight text-brand">{s.value}</dd><dt className="text-sm font-bold text-muted">{s.label}</dt></div>
              ))}
            </dl>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {WHY.map((w, i) => (
              <div key={w.title} className="rounded-[1.75rem] bg-white p-7 shadow-[var(--shadow-card)]">
                <span className="grid size-10 place-items-center rounded-full bg-brand text-sm font-extrabold text-white">{i + 1}</span>
                <h3 className="headline mt-5 text-xl">{w.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {settings.testimonials.length > 0 && (
        <section className="pt-24">
          <SectionHead eyebrow="Straight from the squad" title="What travellers say"
            href={settings.reviewsUrl || undefined} hrefLabel="Read Google reviews" />
          <Rail label="Testimonials" size="quote">
            {settings.testimonials.map((t) => (
              <figure key={t.name} className="flex h-full flex-col justify-between rounded-[1.75rem] border border-line bg-white p-7">
                <div>
                  <p className="text-accent" aria-label="5 stars">★★★★★</p>
                  <blockquote className="mt-4 text-lg font-semibold leading-relaxed">“{t.text}”</blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-brand/10 font-extrabold text-brand">{t.name[0]}</span>
                  <span><span className="block font-extrabold">{t.name}</span>{t.trip && <span className="text-sm text-muted">{t.trip} trip</span>}</span>
                </figcaption>
              </figure>
            ))}
          </Rail>
        </section>
      )}

      {/* Instagram reels */}
      {settings.reels.length > 0 && (
        <section className="pt-24">
          <div className="mx-auto mb-10 max-w-2xl px-4 text-center">
            <p className="eyebrow text-brand">On Instagram</p>
            <h2 className="headline mt-2 text-3xl sm:text-[2.6rem]">Straight from our trips</h2>
            <p className="mt-3 text-muted">Real moments from real departures. Tap a reel to play it.</p>
          </div>
          <Reels reels={settings.reels} />
          {settings.socials.instagram && (
            <p className="mt-6 text-center">
              <a href={settings.socials.instagram} target="_blank" rel="noopener" className="press inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-extrabold text-white hover:bg-black">
                Follow @{settings.socials.instagram.replace(/\/$/, "").split("/").pop()} on Instagram
              </a>
            </p>
          )}
        </section>
      )}

      {/* Latest Instagram posts and reels (hidden until Instagram is connected) */}
      <InstagramFeed items={insta} profile={settings.socials.instagram} />

      {/* Blog */}
      {posts.length > 0 && (
        <section className="pt-24">
          <SectionHead title="Guides before you go" href="/blog" />
          <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="card group overflow-hidden rounded-[1.75rem] bg-white">
                <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                  {p.coverImage && <Image src={p.coverImage} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />}
                </div>
                <div className="p-6">
                  {p.category && <p className="eyebrow text-brand">{p.category}</p>}
                  <h3 className="headline mt-2 text-xl">{p.title}</h3>
                  {p.excerpt && <p className="mt-2 line-clamp-2 text-muted">{p.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
          <ul className="mx-auto mt-6 flex max-w-7xl flex-wrap gap-2 px-4">
            {Object.entries(PLACE_GUIDES).filter(([tag]) => getPlace(trips, tag)).map(([tag]) => (
              <li key={tag}><Link href={`/destinations/${tag}`} className="press inline-block rounded-full border border-line px-5 py-2.5 text-sm font-extrabold hover:border-ink">{placeName(tag)} guide</Link></li>
            ))}
          </ul>
        </section>
      )}

      <Faqs items={settings.faqs} />
      <CtaBand />
    </>
  );
}
