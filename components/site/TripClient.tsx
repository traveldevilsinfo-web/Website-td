"use client";

import Image from "next/image";
import { CalendarDays, Check, ChevronDown, Download, PartyPopper } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { OpenLeadButton } from "@/components/LeadDialog";
import { BATCH_LABEL, dateDay, dateShort, inr, monthShort } from "@/lib/format";
import { optionsForDate, tiersFor, unitPrice } from "@/lib/pricing";

/* ------------------------------------------------------------------ Gallery + lightbox */

type Review = { name: string; text: string; trip?: string };
type Rating = { value: string; count: string; url: string } | null;

/** One real traveller review at a time; cross-fades every 6s (paused on hover/focus, off with reduced motion). */
function ReviewTicker({ reviews, className = "" }: { reviews: Review[]; className?: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (reviews.length < 2 || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % reviews.length), 6000);
    return () => clearInterval(t);
  }, [reviews.length, paused]);
  const r = reviews[i];
  if (!r) return null;
  return (
    <figure className={`flex items-center gap-5 rounded-[1.75rem] bg-white p-5 ring-1 ring-line sm:p-6 ${className}`}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <blockquote key={i} className="fade-in min-w-0 flex-1 text-[15px] leading-relaxed text-ink/80 sm:text-base">
        <p className="line-clamp-4">&ldquo;{r.text}&rdquo;</p>
      </blockquote>
      <figcaption key={`c${i}`} className="fade-in flex w-28 shrink-0 flex-col items-center text-center sm:w-36">
        <span className="grid size-12 place-items-center rounded-full bg-ink text-lg font-extrabold text-white" aria-hidden>{r.name.trim()[0]?.toUpperCase()}</span>
        <span className="mt-2 text-sm font-extrabold leading-tight">{r.name}</span>
        {r.trip && <span className="mt-0.5 text-xs font-semibold text-muted">{r.trip}</span>}
        {reviews.length > 1 && (
          <span className="mt-2 flex gap-1">
            <button type="button" onClick={() => setI((i - 1 + reviews.length) % reviews.length)} aria-label="Previous review" className="press grid size-7 place-items-center rounded-full bg-surface text-sm hover:bg-line">‹</button>
            <button type="button" onClick={() => setI((i + 1) % reviews.length)} aria-label="Next review" className="press grid size-7 place-items-center rounded-full bg-surface text-sm hover:bg-line">›</button>
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * Trip header photos. Desktop: big cover with the rating badge and a rotating review under it; two small photos
 * and one large one on the right, with a button that opens every photo. Phones: swipe strip, then the review.
 * With fewer than four photos the right column shrinks (3 → two stacked, 2 → one) and one photo stands alone.
 */
export function Gallery({ images, alts, reviews = [], rating = null }: { images: string[]; alts: string[]; reviews?: Review[]; rating?: Rating }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const open = (i: number) => {
    dialog.current?.showModal();
    requestAnimationFrame(() => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: "instant" }));
  };
  const step = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth, behavior: "smooth" });
  if (!images.length) return null;
  const [first, ...rest] = images;
  const side = rest.slice(0, 3); // photos 2-4
  const last = side[side.length - 1];
  const tile = "group relative overflow-hidden rounded-[1.75rem] bg-surface";
  const zoom = "object-cover transition-transform duration-700 group-hover:scale-105";

  const badge = rating && (
    <a href={rating.url} target="_blank" rel="noopener" aria-label={`${rating.value} on Google, ${rating.count}. Read the reviews`}
      className="press absolute bottom-4 left-4 z-10 rounded-2xl bg-black/55 px-3.5 py-2 text-white ring-1 ring-white/20 backdrop-blur-md hover:bg-black/70">
      <span className="flex items-center gap-1.5 text-base font-extrabold leading-none">{rating.value}<span className="text-amber-400" aria-hidden>★★★★★</span></span>
      <span className="mt-1 block text-xs font-bold text-white/85">{rating.count} on Google</span>
    </a>
  );
  const photosButton = (
    <button type="button" onClick={() => open(0)}
      className="press absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-sm font-extrabold text-white shadow-lg hover:bg-brand-dark">
      {images.length} Photos<span aria-hidden>›</span>
    </button>
  );

  return (
    <>
      {/* Phones: swipeable strip, then the review. (Wrapper hides it on desktop: .rail's own display rule beats md:hidden.) */}
      <div className="md:hidden">
        <div>
          <div className="rail gap-2 [--rail-pad:1rem] [grid-auto-columns:88%]">
            {images.map((src, i) => (
              <button key={src + i} onClick={() => open(i)} className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface" aria-label={`Open photo ${i + 1}`}>
                <Image src={src} alt={alts[i]} fill loading={i === 0 ? "eager" : undefined} fetchPriority={i === 0 ? "high" : undefined} sizes="88vw" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
        {reviews.length > 0 && <div className="mt-3 px-4"><ReviewTicker reviews={reviews} /></div>}
      </div>

      <div className={`mx-auto hidden max-w-7xl gap-3 px-4 md:grid md:h-[540px] lg:h-[600px] ${side.length ? "md:grid-cols-[1.55fr_1fr]" : ""}`}>
        <div className="flex min-h-0 flex-col gap-3">
          <div className={`${tile} min-h-0 flex-1`}>
            <button type="button" onClick={() => open(0)} aria-label="Open photo 1" className="absolute inset-0">
              <Image src={first} alt={alts[0]} fill loading="eager" fetchPriority="high" sizes="(max-width: 1280px) 60vw, 780px" className={zoom} />
            </button>
            {badge}
            {!side.length && images.length > 0 && photosButton}
          </div>
          {reviews.length > 0 && <ReviewTicker reviews={reviews} className="h-40 shrink-0" />}
        </div>

        {side.length > 0 && (
          <div className={`grid min-h-0 gap-3 ${side.length === 3 ? "grid-rows-[1fr_2.05fr]" : side.length === 2 ? "grid-rows-2" : ""}`}>
            {side.length === 3 && (
              <div className="grid min-h-0 grid-cols-2 gap-3">
                {side.slice(0, 2).map((src, i) => (
                  <button key={src + i} type="button" onClick={() => open(i + 1)} aria-label={`Open photo ${i + 2}`} className={tile}>
                    <Image src={src} alt={alts[i + 1]} fill sizes="20vw" className={zoom} />
                  </button>
                ))}
              </div>
            )}
            {side.length === 2 && (
              <button type="button" onClick={() => open(1)} aria-label="Open photo 2" className={tile}>
                <Image src={side[0]} alt={alts[1]} fill sizes="40vw" className={zoom} />
              </button>
            )}
            <div className={`${tile} min-h-0`}>
              <button type="button" onClick={() => open(side.length)} aria-label={`Open photo ${side.length + 1}`} className="absolute inset-0">
                <Image src={last} alt={alts[side.length]} fill sizes="40vw" className={zoom} />
              </button>
              {photosButton}
            </div>
          </div>
        )}
      </div>

      <LightboxDialog dialog={dialog} track={track} images={images} alts={alts} step={step} />
    </>
  );
}

function LightboxDialog({ dialog, track, images, alts, step }: {
  dialog: React.RefObject<HTMLDialogElement | null>; track: React.RefObject<HTMLDivElement | null>;
  images: string[]; alts: string[]; step: (d: number) => void;
}) {
  return (
    <dialog ref={dialog} aria-label="Photos" className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white"
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        <div ref={track} className="rail h-full items-center gap-0 [--rail-pad:0px] [grid-auto-columns:100%]">
          {images.map((src, i) => (
            <div key={src + i} className="relative h-[85dvh]">
              <Image src={src} alt={alts[i]} fill sizes="100vw" className="object-contain" />
            </div>
          ))}
        </div>
        <button onClick={() => dialog.current?.close()} className="press glass-dark absolute right-4 top-4 grid size-11 place-items-center rounded-full text-xl" aria-label="Close">✕</button>
        <button onClick={() => step(-1)} className="press glass-dark absolute left-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full md:grid" aria-label="Previous photo">←</button>
        <button onClick={() => step(1)} className="press glass-dark absolute right-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full md:grid" aria-label="Next photo">→</button>
      </dialog>
  );
}

/* ------------------------------------------------------------------ Price card */

type Tier = { label: string; price: number; salePrice?: number | null };
type Pkg = { name: string; route?: string; from?: string; to?: string; saleUntil?: string; tiers: Tier[] };
type Batch = { id: number; startDate: string; endDate: string; status: string; priceOverride: number | null; tierPrices?: Record<string, number> | null; label?: string | null; inclusions?: string[] | null; seats: number; route: string | null; online?: boolean };
type Route = { name: string; from: string; to: string; reporting?: string; departTime?: string; returnTime?: string };

export function PriceCard({ slug, bookable, title, basePrice, salePrice, bookingAmount, pricing, batches, routes, whatsapp, pdf, priceNote, festiveTo }: {
  slug: string; bookable: boolean; festiveTo?: string | null;
  title: string; basePrice: number | null; salePrice: number | null; bookingAmount: number | null;
  pricing: Pkg[]; batches: Batch[]; routes: Route[]; whatsapp: string; pdf: string | null; priceNote: string;
}) {
  const [r, setR] = useState(0);
  const route = routes[r];
  // A package/batch with no route applies to every route.
  const onRoute = (x?: string | null) => !route || !x || x === route.name;
  const bs = batches.filter((x) => onRoute(x.route));

  const [p, setP] = useState(0);
  const [t, setT] = useState(0);
  const [month, setMonth] = useState("all");
  const [datesOpen, setDatesOpen] = useState(false);
  // In the Christmas & New Year season, open on the first festive departure so "Starting from" shows its price.
  const firstOpen = (list: Batch[]) =>
    (festiveTo && list.find((x) => x.label && x.status !== "sold_out" && x.startDate <= festiveTo)) || list.find((x) => x.status !== "sold_out" && x.online !== false) || list.find((x) => x.status !== "sold_out");
  const [b, setB] = useState<number | null>(firstOpen(bs)?.id ?? null);

  const batch = bs.find((x) => x.id === b);
  const pkgs = optionsForDate(pricing.filter((x) => onRoute(x.route)), batch?.startDate); // holiday batches get holiday prices
  const pkg = pkgs[Math.min(p, pkgs.length - 1)];
  const tiers = pkg ? tiersFor(pkg.tiers, batch) : [];
  const tier = tiers[Math.min(t, tiers.length - 1)];
  const listPrice = tier?.price ?? basePrice;
  const price = tier ? unitPrice(tier, batch) : batch?.priceOverride ?? salePrice ?? basePrice;
  const showStrike = listPrice && price && price < listPrice;
  // "Upto ₹X OFF": biggest discount across this route's tiers (or the trip-level sale price).
  const maxOff = Math.max(0, ...pkgs.flatMap((x) => x.tiers.map((y) => (y.salePrice ? y.price - y.salePrice : 0))), basePrice && salePrice ? basePrice - salePrice : 0);

  const months = [...new Set(bs.map((x) => x.startDate.slice(0, 7)))];
  const shown = month === "all" ? bs : bs.filter((x) => x.startDate.startsWith(month));

  const book = bookable && !!batch && batch.online !== false; // trips abroad close online 10 days before
  const summary = [title, route?.name, pkg && pkgs.length > 1 ? pkg.name : null, tier?.label, batch ? `${dateShort(batch.startDate)}–${dateShort(batch.endDate)}` : null].filter(Boolean).join(" · ");
  const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi Travel Devils! I'm interested in: ${summary}`)}`;
  const chip = (on: boolean) => `press rounded-2xl border px-3.5 py-2.5 text-left text-sm font-bold transition-colors ${on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/40"}`;
  const pill = (on: boolean) => `press rounded-full px-3 py-1 text-xs font-extrabold ${on ? "bg-ink text-white" : "bg-surface text-ink/70 hover:bg-line"}`;

  return (
    <div className="rounded-[2rem] border border-line bg-white p-6 shadow-[var(--shadow-lift)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">Starting from</p>
        {maxOff > 0 && <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-extrabold text-green-700">Upto {inr(maxOff)} OFF</span>}
      </div>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span key={price} className="word-in text-4xl font-extrabold tracking-tight">{price ? inr(price) : "On request"}</span>
        {showStrike && <span className="font-bold text-muted line-through">{inr(listPrice)}</span>}
        {price ? <span className="text-sm font-semibold text-muted">/ person{priceNote && ` · ${priceNote}`}</span> : null}
      </p>
      {showStrike && pkg?.saleUntil ? <p className="mt-1 text-sm font-semibold text-brand">Early bird price till {dateShort(pkg.saleUntil)}</p> : null}
      {bookingAmount ? <p className="mt-1 text-sm font-semibold text-green-700">Reserve with just {inr(bookingAmount)}</p> : null}

      {routes.length > 0 && (
        <fieldset className="mt-6">
          <legend className="eyebrow mb-2 text-muted">Pickup &amp; drop</legend>
          <div className="grid gap-2">
            {routes.map((x, i) => (
              <button key={x.name} type="button" aria-pressed={i === r} onClick={() => { setR(i); setP(0); setT(0); setMonth("all"); setB(firstOpen(batches.filter((y) => !y.route || y.route === x.name))?.id ?? null); }} className={chip(i === r)}>
                <span className="block">{x.name}</span>
                {(x.from || x.reporting) && (
                  <span className={`text-xs font-semibold ${i === r ? "text-white/70" : "text-muted"}`}>
                    {[x.from && x.to && `${x.from} → ${x.to}`, x.reporting, x.departTime && `Departs ${x.departTime}`].filter(Boolean).join(" · ")}
                  </span>
                )}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {pkgs.length > 1 && (
        <fieldset className="mt-5">
          <legend className="eyebrow mb-2 text-muted">Package</legend>
          <div className="flex flex-wrap gap-2">
            {pkgs.map((x, i) => <button key={x.name + i} type="button" aria-pressed={x === pkg} onClick={() => { setP(i); setT(0); }} className={chip(x === pkg)}>{x.name}</button>)}
          </div>
        </fieldset>
      )}

      {tiers.length > 0 && (
        <fieldset className="mt-5">
          <legend className="eyebrow mb-2 text-muted">Sharing / option</legend>
          <div className="grid gap-2">
            {tiers.map((x, i) => (
              <button key={x.label + i} type="button" aria-pressed={x === tier} onClick={() => setT(i)} className={`${chip(x === tier)} flex items-center justify-between gap-2`}>
                <span>{x.label}</span>
                <span className="text-right">
                  {unitPrice(x, batch) < x.price ? <span className="mr-1.5 text-xs line-through opacity-60">{inr(x.price)}</span> : null}
                  {inr(unitPrice(x, batch))}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {bs.length > 0 && (
        // Collapsed to the chosen date; opens to pick another, closes again on pick.
        <details className="acc mt-5 rounded-2xl border border-line" open={datesOpen} onToggle={(e) => setDatesOpen(e.currentTarget.open)}>
          <summary className="press flex items-center gap-3 rounded-2xl px-4 py-3">
            <CalendarDays className="size-5 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="eyebrow block text-muted">Departure date</span>
              <span className="flex items-center gap-1.5 truncate text-sm font-extrabold">
                {batch ? dateDay(batch.startDate) : "Pick a date"}
                {batch?.label && <BatchTag label={batch.label} />}
              </span>
              {batch && <span className="block truncate text-xs font-semibold text-muted">Back {dateDay(batch.endDate)} · {bs.filter((x) => x.status !== "sold_out").length} dates</span>}
            </span>
            <span className="text-xs font-extrabold text-brand">{datesOpen ? "Done" : "Change"}</span>
            <ChevronDown className="chev size-4 shrink-0 text-muted" aria-hidden />
          </summary>
          <div className="px-4 pb-4">
            {months.length > 1 && (
              <div className="-mx-4 mb-3 flex gap-1 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] [scrollbar-width:none]">
                <button type="button" aria-pressed={month === "all"} onClick={() => setMonth("all")} className={`${pill(month === "all")} shrink-0`}>All</button>
                {months.map((m) => (
                  <button key={m} type="button" aria-pressed={month === m} onClick={() => setMonth(m)} className={`${pill(month === m)} shrink-0`}>
                    {monthShort(m + "-01")}{m.slice(0, 4) !== months[0].slice(0, 4) && ` ’${m.slice(2, 4)}`}
                  </button>
                ))}
              </div>
            )}
            <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1">
              {shown.map((x) => (
                <button key={x.id} type="button" disabled={x.status === "sold_out"} aria-pressed={x.id === b} onClick={() => { setB(x.id); setDatesOpen(false); }}
                  className={`${chip(x.id === b)} disabled:cursor-not-allowed disabled:opacity-40`}>
                  <span className="block">{dateDay(x.startDate)}</span>
                  {x.label && <BatchTag label={x.label} className="mt-1" />}
                  <span className={`block text-xs font-semibold ${x.id === b ? "text-white/70" : "text-muted"}`}>Back {dateDay(x.endDate)}</span>
                  {x.status !== "available" && (
                    <span className={`text-xs font-bold ${x.id === b ? "text-white/70" : x.status === "filling_fast" ? "text-amber-600" : "text-muted"}`}>{BATCH_LABEL[x.status]}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </details>
      )}
      <BatchExtras label={batch?.label} items={batch?.inclusions} className="mt-4" />

      <div className="mt-6 grid gap-2">
        {book ? (
          <a href={`/booking/${slug}?${new URLSearchParams({ batch: String(batch.id), ...(route && { route: route.name }), ...(pkg && { pkg: pkg.name }), ...(tier && { tier: tier.label }) })}`}
            className="press rounded-2xl bg-brand py-4 text-center text-base font-extrabold text-white shadow-lg shadow-brand/25 hover:bg-brand-dark">
            Book now
          </a>
        ) : null}
        <OpenLeadButton trip={{ title, option: [route?.name, pkg && pkgs.length > 1 ? pkg.name : null, tier?.label].filter(Boolean).join(" · ") || undefined,
          batches: bs.filter((x) => x.status !== "sold_out").map((x) => ({ start: x.startDate, end: x.endDate })), selected: batch?.startDate }}
          className={book
          ? "press rounded-2xl border border-line py-3.5 text-sm font-extrabold hover:border-ink"
          : "press rounded-2xl bg-brand py-4 text-base font-extrabold text-white shadow-lg shadow-brand/25 hover:bg-brand-dark"}>
          {book ? "Send query" : "Enquire now"}
        </OpenLeadButton>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="press rounded-2xl border border-line py-3.5 text-center text-sm font-extrabold hover:border-ink">
          Ask on WhatsApp
        </a>
        {pdf && (
          <a href={pdf} download={`${title} - Travel Devils.pdf`} className="press flex items-center justify-center gap-2 rounded-2xl border border-line py-3.5 text-sm font-extrabold hover:border-ink">
            <Download className="size-4" aria-hidden /> Download itinerary (PDF)
          </a>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Section tabs with scroll-spy */

export function SectionTabs({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);
  return (
    <nav aria-label="On this page" className="glass sticky top-[calc(4rem+var(--topbar-h,0px))] z-30 -mx-4 mb-8 border-b border-black/5 px-4 sm:top-[calc(4.5rem+var(--topbar-h,0px))]">
      <div className="rail gap-1 py-2 [--rail-pad:0px] [grid-auto-columns:max-content]">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined}
            className={`press rounded-full px-4 py-2 text-sm font-extrabold transition-colors duration-300 ${active === s.id ? "bg-ink text-white" : "text-ink/60 hover:text-ink"}`}>
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ Expand all itinerary days */

export function ExpandAll({ target }: { target: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" onClick={() => {
      document.querySelectorAll<HTMLDetailsElement>(`#${target} details`).forEach((d) => (d.open = !open));
      setOpen(!open);
    }} className="press rounded-full border border-line px-4 py-2 text-sm font-extrabold hover:border-ink">
      {open ? "Collapse all" : "Expand all"}
    </button>
  );
}

export function ShareButton({ title }: { title: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="press rounded-full border border-line px-4 py-2 text-sm font-extrabold hover:border-ink"
      onClick={async () => {
        if (navigator.share) return navigator.share({ title, url: location.href }).catch(() => {});
        await navigator.clipboard.writeText(location.href);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}>
      {done ? "Link copied ✓" : "Share"}
    </button>
  );
}

/** "Christmas" / "New Year" (or any admin label) on a departure date. */
export function BatchTag({ label, className = "" }: { label: string; className?: string }) {
  const tone = /christmas|xmas/i.test(label) ? "bg-green-600 text-white" : /new year/i.test(label) ? "bg-amber-400 text-amber-950" : "bg-brand text-white";
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${tone} ${className}`}>{label}</span>;
}

/** What a special departure adds on top of the usual inclusions (e.g. the New Year party), so its higher price makes sense. */
export function BatchExtras({ label, items, className = "" }: { label?: string | null; items?: string[] | null; className?: string }) {
  if (!items?.length) return null;
  return (
    <div className={`fade-in rounded-2xl border border-amber-300/70 bg-gradient-to-br from-amber-50 to-orange-50 p-4 ${className}`}>
      <p className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
        <PartyPopper className="size-4" aria-hidden /> {label ? `${label} special: also included` : "Also included on this date"}
      </p>
      <ul className="mt-2 grid gap-1.5">
        {items.map((x) => (
          <li key={x} className="flex items-start gap-2 text-sm font-semibold text-amber-950">
            <Check className="mt-0.5 size-4 shrink-0 text-green-600" aria-hidden /> {x}
          </li>
        ))}
      </ul>
    </div>
  );
}
