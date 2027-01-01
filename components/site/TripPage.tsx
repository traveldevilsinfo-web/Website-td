import Image from "next/image";
import Link from "next/link";
import { Download, MessageCircle, ShieldCheck } from "lucide-react";
import type { getTrip } from "@/lib/queries";
import { CITIES, fareKey, FLIGHTS, freshFare } from "@/lib/flights";
import { istToday } from "@/lib/ops-rules";
import { getFares, getSettings } from "@/lib/settings";
import { festiveSeason, getCategories, getPosts, getTrips } from "@/lib/queries";
import { googleRating, INTL_WHATSAPP, tableFilled, type PolicyTable } from "@/lib/site";
import { seasonLine, tripNotice } from "@/lib/season";
import { dateDay, inr, isAbroad, openOnline, placeName, repeatLabel, tripHref } from "@/lib/format";
import { md } from "@/lib/markdown";
import { abs, breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import { tripHeading } from "@/lib/titles";
import { photoAlt } from "@/lib/photo-alt";
import { holidayPrices, returnDate, safetyFacts, withGst } from "@/lib/trip-answer";
import { TRIP_FIT } from "@/lib/trip-fit";
import { PLACE_GUIDES } from "@/lib/place-guides";
import { countriesAbroad } from "@/lib/queries";
import { isPrivate } from "@/lib/international";
import { OpenLeadButton } from "@/components/LeadDialog";
import { Quote } from "./Abroad";
import { Rail } from "./Rail";
import { ExpandAll, Gallery, PriceCard, SectionTabs, ShareButton } from "./TripClient";
import { Departures } from "./Departures";
import { TripFlights } from "./TripFlights";
import { FaqList } from "./Faqs";
import { SectionHead, TripCard } from "./ui";

type Data = NonNullable<Awaited<ReturnType<typeof getTrip>>>;

const Check = ({ bad }: { bad?: boolean }) => (
  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-black text-white ${bad ? "bg-gray-400" : "bg-green-600"}`} aria-hidden>
    {bad ? "✕" : "✓"}
  </span>
);

function Block({ id, title, children, action }: { id: string; title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-[calc(9rem+var(--topbar-h,0px))] border-b border-line py-10 first:pt-0">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="headline text-2xl sm:text-3xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export async function TripPage({ data }: { data: Data }) {
  const { trip, category, destination } = data;
  // Trips abroad never show a group size, so their seat count stays off the page (0 also hides "Only 5 left").
  const abroad = isAbroad(destination?.region);
  const own = isPrivate(trip); // quote only: no dates, no online booking
  const batches = abroad ? data.batches.map((b) => ({ ...b, seats: 0, online: openOnline(b.startDate, destination?.region) })) : data.batches;
  const [settings, related, cats, posts] = await Promise.all([
    getSettings(),
    getTrips({ destination: destination?.slug, excludeId: trip.id, limit: 8 }),
    getCategories(),
    getPosts(30),
  ]);
  const more = related.length >= 3 ? related : await getTrips({ category: category?.slug, excludeId: trip.id, limit: 8 });
  const bookable = settings.bookingsEnabled && (!abroad || !!trip.bookingAmount);
  const priceNote = abroad ? "+ GST & TCS" : settings.priceNote;
  const whatsapp = abroad ? INTL_WHATSAPP : settings.whatsapp;
  const ask = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi Travel Devils! I'm interested in: ${trip.title}`)}`;
  const images = [trip.coverImage, ...trip.gallery].filter((x): x is string => !!x);
  // Itineraries that open with the night departure have one entry more than the trip has days: that first entry is "Day 0".
  const day1 = trip.itinerary.length > trip.durationDays ? 0 : 1;
  const specs = Object.entries(trip.trekSpecs).filter(([, v]) => v);
  const fs = festiveSeason();
  // Christmas & New Year season: "From" on the booking bar is the lowest festive price still bookable
  const holiday = holidayPrices(batches, fs?.to ?? null);
  const regular = trip.salePrice ?? trip.basePrice;
  const price = holiday.length ? Math.min(...holiday.map(([, p]) => p)) : regular;
  // Trip values win; otherwise fall back to the category (packing, age) and site-wide settings (policies).
  const toPack = trip.thingsToCarry.length ? trip.thingsToCarry : category?.thingsToPack ?? [];
  const ageRows = (own ? [] : cats).filter((c) => c.ageLimit).map((c) => ({ label: c.name, value: c.id === category?.id && trip.ageLimit ? trip.ageLimit : c.ageLimit!, current: c.id === category?.id }));
  if (trip.ageLimit && !ageRows.some((a) => a.current)) ageRows.unshift({ label: "This trip", value: trip.ageLimit, current: true });
  const cancelTable = !trip.cancellationPolicy && tableFilled(settings.cancellationTable) ? settings.cancellationTable : null;
  const cancelText = trip.cancellationPolicy || settings.defaultCancellationPolicy;
  const payTable = !own && tableFilled(settings.paymentTable) ? settings.paymentTable : null;
  const hasKnow = !!(trip.reportingPoint || trip.pickupPoints.length || trip.importantNotes || trip.routes.length);
  const route0 = trip.routes[0];
  const from = route0?.from || trip.startLocation, to = route0?.to || trip.endLocation || from;
  const elsewhere = to && from && !to.startsWith(from); // "Delhi NCR" is not a different place from "Delhi"
  const pickup = trip.pickupPoints.join(", ") || from;
  // Guides about this trip only: posts that link here, then posts named after its place. None = no section.
  const linksHere = new RegExp(`\\]\\([^)]*/${trip.slug}\\)`);
  const place = trip.tags[0] ? placeName(trip.tags[0]).toLowerCase() : null;
  const blogs = [...posts.filter((p) => linksHere.test(p.content)), ...posts.filter((p) => place && p.title.toLowerCase().includes(place))]
    .filter((p, i, a) => a.indexOf(p) === i).slice(0, 3);
  const guides = trip.tags.filter((x) => PLACE_GUIDES[x]);

  // Real traveller reviews (Settings → testimonials) of this trip only.
  const about = (r: { trip?: string }) => !!r.trip && (trip.title.toLowerCase().includes(r.trip.toLowerCase().split(" ")[0]) || r.trip.toLowerCase().includes(trip.title.toLowerCase()));
  const reviews = settings.testimonials.filter(about);
  const google = googleRating(settings.stats);
  const rating = google && settings.reviewsUrl ? { ...google, url: settings.reviewsUrl } : null;

  const loop = trip.startLocation === trip.endLocation;
  const base = tripHeading(trip, category?.slug), heading = own ? { ...base, small: loop ? `private trip in ${destination?.name ?? trip.startLocation}` : `private trip from ${trip.startLocation} to ${trip.endLocation}` } : base;
  const season = seasonLine(trip.slug);
  const notice = tripNotice(trip.slug);
  const open = batches.filter((b) => b.status !== "sold_out");
  const flights = open.length ? FLIGHTS[trip.slug] : undefined;
  const fares = flights && (await getFares());
  const fit = TRIP_FIT[trip.slug];
  const safety = safetyFacts(trip.includes);
  const back = open[0] && returnDate(open[0], trip.durationDays, trip.itinerary.length);
  const repeat = repeatLabel(batches.map((b) => b.startDate));
  const lastMonth = batches.length ? new Date(batches[batches.length - 1].startDate + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "";

  // Quick answers under the title. A row with nothing to say is left out.
  const months = fit?.months ?? season.months;
  const gst = priceNote.includes("TCS") ? null : settings.gstPercent;
  const prices = (f: (n: number) => number) => regular ? [`from ${inr(f(regular))}`, ...holiday.map(([l, p]) => `${l} ${inr(f(p))}`)].join(" · ") : null;
  const answers = ([
    ["Price per person", regular ? prices((n) => n) : own ? "On your quote" : "On request"],
    own ? ["Dates", "Any date you choose"] : undefined,
    gst ? [`With ${gst}% GST`, prices((n) => withGst(n, gst))] : ["Taxes", regular && priceNote],
    ["Length", `${trip.durationNights} nights, ${trip.durationDays} days`.replace(/^1 nights/, "1 night")],
    open[0] && ["Next departure", `Leaves ${dateDay(open[0].startDate)}${back ? `, back ${dateDay(back)}` : ""}`],
    own ? ["Starts and ends", loop ? `${trip.startLocation} Airport` : `${trip.startLocation} to ${trip.endLocation}`] : [elsewhere ? "Pickup and drop" : "Pickup", pickup && (elsewhere ? `${pickup}. Ends in ${to}` : pickup)],
    ["Walking", fit?.walk],
    ["Season", months && months[0].toUpperCase() + months.slice(1)],
  ] as ([string, string | null | undefined | false] | undefined)[]).filter((x): x is [string, string] => !!x?.[1]);

  const sections = [
    { id: "dates", label: "Dates" },
    flights && { id: "flights", label: "Flights" },
    fit && { id: "fit", label: "Who it suits" },
    { id: "overview", label: "Overview" },
    trip.itinerary.length && { id: "itinerary", label: "Itinerary" },
    (trip.includes.length || trip.excludes.length) && { id: "inclusions", label: "Inclusions & Exclusions" },
    safety.length && { id: "safety", label: "Safety" },
    (cancelTable || cancelText) && { id: "policy", label: "Cancellation Policy" },
    toPack.length && { id: "pack", label: "Things To Pack" },
    (reviews.length || rating) && { id: "reviews", label: "Reviews" },
    trip.faqs.length && { id: "faqs", label: "FAQs" },
  ].filter(Boolean) as { id: string; label: string }[];

  const crumbs = [
    { label: "Home", href: "/" },
    category && { label: category.name, href: `/${category.slug}` },
    destination && category && { label: destination.name, href: `/${category.slug}/${destination.region}/${destination.slug}` },
  ].filter(Boolean) as { label: string; href: string }[];

  const url = abs(tripHref({ slug: trip.slug, categorySlug: category?.slug ?? null, region: destination?.region ?? null, destinationSlug: destination?.slug ?? null }));
  const plain = (t: string | null | undefined) => t?.replace(/[#*_>\[\]()]/g, "").replace(/\s+/g, " ").trim();
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "TouristTrip", name: trip.title, url,
      description: trip.seo.description || plain(trip.overview)?.slice(0, 300),
      image: images.slice(0, 5).map(abs), touristType: category?.name,
      provider: orgRef,
      ...(trip.itinerary.length && {
        itinerary: {
          "@type": "ItemList", numberOfItems: trip.itinerary.length,
          itemListElement: trip.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: `Day ${i + day1}: ${d.title}` })),
        },
      }),
      // the regular price, not the festive one: Google may keep showing it after the season
      offers: regular ? {
        "@type": "Offer", price: regular, priceCurrency: "INR", url,
        availability: `https://schema.org/${open.length ? "InStock" : batches.length ? "SoldOut" : "PreOrder"}`,
      } : undefined,
    },
    trip.faqs.length && {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: trip.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    breadcrumbs([...crumbs, { label: trip.title, href: url }]),
  ].filter(Boolean);

  return (
    <>
      <script {...jsonLdScript(jsonLd)} />

      <div className="mx-auto max-w-7xl px-4 pb-6 pt-8">
        <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap gap-1.5 text-sm font-semibold text-muted">
          {crumbs.map((c) => <span key={c.href} className="flex gap-1.5"><Link href={c.href} className="hover:text-ink">{c.label}</Link><span aria-hidden>/</span></span>)}
          <span className="text-ink">{trip.title}</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display text-4xl sm:text-6xl">
              {heading.big} <span className="mt-1.5 block text-xl tracking-tight text-muted sm:text-3xl">{heading.small}</span>
            </h1>
          </div>
          <ShareButton title={trip.title} />
        </div>
        <dl aria-label="Quick answers" className="mt-6 grid gap-x-8 rounded-3xl bg-surface px-5 py-2 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
          {answers.map(([k, v]) => (
            <div key={k} className="flex gap-3 border-b border-line/70 py-3 last:border-0 sm:block sm:border-0">
              <dt className="w-28 shrink-0 text-sm font-bold text-muted sm:w-auto">{k}</dt>
              <dd className="font-extrabold leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Gallery images={images} alts={images.map((u) => photoAlt(u, trip.title))} reviews={reviews} rating={rating} />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <SectionTabs sections={sections} />

          {notice && <p role="note" className="mb-8 rounded-3xl bg-amber-50 p-5 font-semibold text-amber-900 ring-1 ring-amber-200">{notice}</p>}

          {own && (
            <Block id="dates" title="Go on your own dates">
              <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-surface p-6">
                <p className="max-w-md font-semibold text-muted">This plan is a starting point. Tell us your dates and who is going, then change the hotels, days or places to suit you.</p>
                <a href="#quote" className="press rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white">Get a quote</a>
              </div>
            </Block>
          )}

          {!own && batches.length === 0 && (
            <Block id="dates" title="Dates">
              <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-surface p-6">
                <div className="max-w-md">
                  <p className="text-lg font-extrabold">{season.season ?? "No dates are open right now"}</p>
                  <p className="mt-1 text-muted">{season.note ?? "Tell us when you'd like to go and we'll share the dates as soon as they open."}</p>
                </div>
                <OpenLeadButton trip={{ title: trip.title, batches: [] }} className="press rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white">{season.ask}</OpenLeadButton>
              </div>
            </Block>
          )}

          {batches.length > 0 && (
            <Block id="dates" title="Upcoming departures"
              action={<p className="text-right text-sm font-bold text-muted">{repeat ? `${repeat} till ${lastMonth}` : `${open.length} dates`}</p>}>
              <Departures slug={trip.slug} batches={batches} bookable={bookable} />
            </Block>
          )}

          {flights && fares && (
            <Block id="flights" title="Flights for this trip">
              <TripFlights {...flights} dates={open.map((b) => ({ start: b.startDate, end: b.endDate,
                fares: CITIES.map((c) => freshFare(fares[fareKey(trip.slug, b.startDate, c.code)], istToday())) }))} />
            </Block>
          )}

          {fit && (
            <Block id="fit" title="Who it suits, and who should skip it">
              <div className="grid gap-4 sm:grid-cols-2">
                {([["It suits you if", fit.suits, false], ["Skip it if", fit.skip, true]] as const).map(([title, lines, bad]) => (
                  <div key={title} className={`rounded-3xl p-6 ${bad ? "bg-surface" : "bg-green-50/60"}`}>
                    <h3 className={`mb-4 font-extrabold ${bad ? "text-muted" : "text-green-800"}`}>{title}</h3>
                    <ul className="space-y-3">{lines.map((x) => <li key={x} className="flex gap-3"><Check bad={bad} />{x}</li>)}</ul>
                  </div>
                ))}
              </div>
            </Block>
          )}

          <Block id="overview" title="Overview">
            <div className="prose-admin max-w-none text-[17px]" dangerouslySetInnerHTML={{ __html: md(trip.overview) }} />
            {trip.highlights.length > 0 && (
              <div className="mt-8 rounded-3xl bg-surface p-6">
                <h3 className="eyebrow mb-4 text-brand">Trip highlights</h3>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {trip.highlights.map((h) => <li key={h} className="flex gap-3 font-semibold"><Check />{h}</li>)}
                </ul>
              </div>
            )}
            {specs.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {specs.map(([k, v]) => (
                  <div key={k} className="rounded-2xl border border-line p-4">
                    <dt className="text-xs font-bold uppercase tracking-wider text-muted">{k.replace(/([A-Z])/g, " $1")}</dt>
                    <dd className="mt-1 font-extrabold">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Block>

          {trip.itinerary.length > 0 && (
            <Block id="itinerary" title="Day-wise itinerary" action={
              <div className="flex items-center gap-2">
                {trip.itineraryPdf && (
                  <a href={trip.itineraryPdf} download={`${trip.title} - Travel Devils.pdf`} className="press flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-extrabold text-white hover:bg-ink/85">
                    <Download className="size-4" aria-hidden /> PDF
                  </a>
                )}
                <ExpandAll target="itinerary-days" />
              </div>}>
              <ol id="itinerary-days" className="relative space-y-3 before:absolute before:bottom-6 before:left-[1.4rem] before:top-6 before:w-px before:bg-line">
                {trip.itinerary.map((d, i) => (
                  <li key={i} className="relative">
                    <details className="acc group rounded-3xl border border-line bg-white transition-shadow open:shadow-[var(--shadow-card)]" open={i === 0}>
                      <summary className="flex items-center gap-4 p-4 pr-5">
                        <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-ink text-sm font-extrabold text-white group-open:bg-brand">
                          {String(i + day1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-bold uppercase tracking-wider text-muted">Day {i + day1}{d.distance ? ` · ${d.distance}` : ""}</span>
                          <span className="block font-extrabold leading-snug">{d.title}</span>
                        </span>
                        <span className="chev text-muted" aria-hidden>⌄</span>
                      </summary>
                      <div className="px-5 pb-5 sm:pl-[4.75rem]">
                        <div className="prose-admin text-muted" dangerouslySetInnerHTML={{ __html: md(d.content) }} />
                        {(d.meals || d.stay) && (
                          <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                            {d.meals && <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800">🍽 {d.meals}</span>}
                            {d.stay && <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-800">🛏 {d.stay}</span>}
                          </div>
                        )}
                      </div>
                    </details>
                  </li>
                ))}
              </ol>
              {trip.itineraryPdf && (
                <div className="mt-6 text-center">
                  <a href={trip.itineraryPdf} download={`${trip.title} - Travel Devils.pdf`} className="press inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 text-sm font-extrabold hover:bg-ink hover:text-white">
                    <Download className="size-4" aria-hidden /> Download full itinerary (PDF)
                  </a>
                </div>
              )}
            </Block>
          )}

          {(trip.includes.length > 0 || trip.excludes.length > 0) && (
            <Block id="inclusions" title="Inclusions & Exclusions">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-green-50/60 p-6">
                  <h3 className="mb-4 font-extrabold text-green-800">Inclusions</h3>
                  <ul className="space-y-3">{trip.includes.map((x) => <li key={x} className="flex gap-3"><Check />{x}</li>)}</ul>
                </div>
                <div className="rounded-3xl bg-surface p-6">
                  <h3 className="mb-4 font-extrabold text-muted">Exclusions</h3>
                  <ul className="space-y-3">{trip.excludes.map((x) => <li key={x} className="flex gap-3"><Check bad />{x}</li>)}</ul>
                </div>
              </div>
            </Block>
          )}

          {safety.length > 0 && (
            <Block id="safety" title="Safety on this trip">
              <ul className="space-y-3 rounded-3xl border border-line p-6">
                {safety.map((x) => <li key={x} className="flex gap-3 font-semibold"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-green-700" aria-hidden />{x}</li>)}
              </ul>
            </Block>
          )}

          {(cancelTable || cancelText) && (
            <Block id="policy" title="Cancellation Policy">
              {cancelTable && <Policy table={cancelTable} />}
              {cancelText && <div className="prose-admin mt-4" dangerouslySetInnerHTML={{ __html: md(cancelText) }} />}
            </Block>
          )}

          {payTable && (
            <Block id="payment" title="Payment Policy">
              <Policy table={payTable} />
            </Block>
          )}

          {toPack.length > 0 && (
            <Block id="pack" title="Things To Pack">
              <ul className="grid gap-3 sm:grid-cols-2">
                {toPack.map((x) => (
                  <li key={x} className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3 font-semibold">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand/10 text-sm" aria-hidden>🎒</span>{x}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {hasKnow && (
            <Block id="know" title="Things to know">
              <div className="grid gap-4 sm:grid-cols-2">
                {trip.reportingPoint && <Info label="Reporting point">{trip.reportingPoint}</Info>}
                {trip.routes.length > 0 && (
                  <Info label="Pickup & drop options">
                    <ul className="space-y-1">{trip.routes.map((r) => <li key={r.name}>{r.name}{r.reporting && <span className="block text-sm font-normal text-muted">{r.reporting}{r.departTime && ` · departs ${r.departTime}`}</span>}</li>)}</ul>
                  </Info>
                )}
                {trip.pickupPoints.length > 0 && <Info label="Pickup points"><ul className="list-disc pl-5">{trip.pickupPoints.map((x) => <li key={x}>{x}</li>)}</ul></Info>}
              </div>
              {trip.importantNotes && <div className="prose-admin mt-6" dangerouslySetInnerHTML={{ __html: md(trip.importantNotes) }} />}
            </Block>
          )}

          {ageRows.length > 0 && (
            <Block id="age" title="Age Limit (Trip Wise)">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ageRows.map((a) => (
                  <div key={a.label} className={`rounded-2xl border p-4 text-center ${a.current ? "border-brand bg-brand/5" : "border-line"}`}>
                    <p className="text-sm font-bold text-muted">{a.label}</p>
                    <p className="mt-1 text-xl font-extrabold">{a.value}</p>
                    {a.current && <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-brand">This trip</p>}
                  </div>
                ))}
              </div>
            </Block>
          )}

          {(reviews.length > 0 || rating) && (
            <Block id="reviews" title={reviews.length ? "Reviews of this trip" : "Reviews"}>
              {reviews.length > 0 && (
                <ul className="mb-5 grid gap-4 sm:grid-cols-2">
                  {reviews.map((r) => (
                    <li key={r.name} className="rounded-3xl border border-line p-6">
                      <p className="leading-relaxed">“{r.text}”</p>
                      <p className="mt-3 text-sm font-extrabold">{r.name}</p>
                    </li>
                  ))}
                </ul>
              )}
              {rating && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-surface p-6">
                  <p><b className="text-2xl">{rating.value}★</b> <span className="font-semibold text-muted">on Google, {rating.count}, across all our trips</span></p>
                  <a href={rating.url} target="_blank" rel="noopener" className="press rounded-full bg-ink px-5 py-2.5 text-sm font-extrabold text-white">Read Google reviews</a>
                </div>
              )}
            </Block>
          )}

          {trip.faqs.length > 0 && (
            <Block id="faqs" title="FAQs">
              <FaqList items={trip.faqs} />
            </Block>
          )}

          {trip.content && <div className="prose-admin py-10" dangerouslySetInnerHTML={{ __html: md(trip.content) }} />}
        </div>

        <aside className="hidden lg:block">
          <div id="price" className="sticky top-[calc(6rem+var(--topbar-h,0px))] scroll-mt-28">
            {own ? (
              <div className="rounded-[2rem] border border-line bg-white p-6 shadow-[var(--shadow-lift)]">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Private trip{regular && ", from"}</p>
                <p className="mt-1 text-4xl font-extrabold tracking-tight">{regular ? inr(regular) : "Price on quote"}</p>
                {regular && <p className="mt-1 text-sm font-semibold text-muted">per person {priceNote}</p>}
                <p className="mt-4 font-semibold text-muted">The final price depends on your dates, hotels and how many of you travel.</p>
                <a href="#quote" className="press mt-6 block rounded-2xl bg-brand py-4 text-center font-extrabold text-white hover:bg-brand-dark">Get a quote</a>
                <a href={ask} target="_blank" rel="noopener" className="press mt-3 flex items-center justify-center gap-2 rounded-2xl border border-line py-3.5 text-sm font-extrabold hover:border-ink"><MessageCircle className="size-4" aria-hidden />Ask on WhatsApp</a>
              </div>
            ) : <PriceCard slug={trip.slug} bookable={bookable} title={trip.title} basePrice={trip.basePrice} salePrice={trip.salePrice} bookingAmount={trip.bookingAmount}
              pricing={trip.pricing} batches={batches} routes={trip.routes} whatsapp={whatsapp} pdf={trip.itineraryPdf} priceNote={priceNote} festiveTo={fs?.to ?? null} />}
          </div>
        </aside>
      </div>

      {/* Price card for phones/tablets, placed after content */}
      {own ? <Quote countries={await countriesAbroad()} country={destination?.name} trip={trip.title} /> : <div className="mx-auto max-w-xl px-4 pt-8 lg:hidden" id="book">
        <PriceCard slug={trip.slug} bookable={bookable} title={trip.title} basePrice={trip.basePrice} salePrice={trip.salePrice} bookingAmount={trip.bookingAmount}
          pricing={trip.pricing} batches={batches} routes={trip.routes} whatsapp={whatsapp} pdf={trip.itineraryPdf} priceNote={priceNote} festiveTo={fs?.to ?? null} />
      </div>}

      {settings.memories.length > 0 && (
        <section className="pt-20">
          <SectionHead title="Memories for life" subtitle="Real moments from past Travel Devils trips." />
          <Rail label="Traveller photos" size="wide">
            {settings.memories.map((src) => (
              <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-surface">
                <Image src={src} alt="Travellers on a Travel Devils trip" fill sizes="(max-width: 640px) 88vw, 33vw" className="object-cover" />
              </div>
            ))}
          </Rail>
        </section>
      )}

      {more.length > 0 && (
        <section className="pt-20">
          <SectionHead title="You might also like" />
          <Rail label="Related trips">{more.map((t) => <TripCard key={t.id} trip={t} />)}</Rail>
        </section>
      )}

      {(blogs.length > 0 || guides.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 pt-20">
          <h2 className="headline mb-6 text-3xl">Read before you go</h2>
          {blogs.length > 0 && <div className="mb-5 grid gap-4 sm:grid-cols-3">
            {blogs.map((b) => (
              <Link key={b.id} href={`/blog/${b.slug}`} className="card group overflow-hidden rounded-3xl bg-white">
                <div className="relative aspect-[16/10] bg-surface">{b.coverImage && <Image src={b.coverImage} alt="" fill sizes="33vw" className="object-cover" />}</div>
                <p className="headline p-5 text-lg">{b.title}</p>
              </Link>
            ))}
          </div>}
          {guides.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {guides.map((g) => <li key={g}><Link href={`/destinations/${g}`} className="press inline-block rounded-full border border-line px-5 py-2.5 text-sm font-extrabold hover:border-ink">{placeName(g)} guide: compare all trips →</Link></li>)}
            </ul>
          )}
        </section>
      )}

      {/* Mobile booking bar. globals.css hides the floating gift and WhatsApp buttons while it is on the page. */}
      <div data-booking-bar className="glass fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-black/5 px-4 py-3 lg:hidden">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{own && !price ? "Your dates" : "From"}</p>
          <p className="text-xl font-extrabold">{price ? inr(price) : own ? "Private trip" : "On request"}</p>
        </div>
        <div className="flex gap-2">
          {!own && <a href="#dates" className="press rounded-full border border-line bg-white px-4 py-3 text-sm font-extrabold">Dates</a>}
          <a href={ask} target="_blank" rel="noopener" aria-label="Ask about this trip on WhatsApp"
            className="press grid size-11 shrink-0 place-items-center rounded-full bg-green-700 text-white"><MessageCircle className="size-5" aria-hidden /></a>
          {own ? <a href="#quote" className="press rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white">Get a quote</a> : <OpenLeadButton trip={{ title: trip.title, batches: open.map((b) => ({ start: b.startDate, end: b.endDate })) }} className="press rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white">Enquire</OpenLeadButton>}
        </div>
      </div>
      <div className="h-20 lg:hidden" />
    </>
  );
}

/** JW-style policy grid; scrolls sideways on phones. */
function Policy({ table }: { table: PolicyTable }) {
  return (
    <>
      <div className="overflow-x-auto rounded-3xl border border-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-surface">
            <tr>
              <th className="p-4" />
              {table.columns.map((c) => <th key={c} className="p-4 font-extrabold">{c}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {table.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="p-4 font-extrabold">{r.label}</th>
                {r.cells.map((c, i) => <td key={i} className="p-4 text-muted">{c || "—"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.notes && <div className="prose-admin mt-4 text-sm" dangerouslySetInnerHTML={{ __html: md(table.notes) }} />}
    </>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-line p-5">
      <p className="eyebrow mb-2 text-muted">{label}</p>
      <div className="font-semibold">{children}</div>
    </div>
  );
}

