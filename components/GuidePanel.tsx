"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { GuideData } from "@/app/api/guide/route";
import { guideChat, type GuideTopic } from "@/lib/guide";
import type { NavLink } from "@/lib/site";

const TITLE: Record<GuideTopic, string> = {
  home: "Where do you want to go?", find: "Find a trip", friday: "Leaving this Friday", abroad: "Go abroad", booking: "My booking", questions: "Quick questions",
};
const MENU: [Exclude<GuideTopic, "home">, string][] = [
  ["find", "By days or place"], ["friday", "Trips leaving next"], ["abroad", "Groups and private"], ["booking", "Change or cancel"], ["questions", "Solo, inclusions"],
];
const DAYS: NavLink[] = [
  { label: "1 night, 2 days", href: "/1n2d-trips" }, { label: "2 nights, 3 days", href: "/2n3d-trips" }, { label: "3 nights, 4 days", href: "/3n4d-trips" }, { label: "5 days or longer", href: "/long-trips" },
];
const tile = "press rounded-2xl border border-line p-3.5 text-left hover:border-ink/40 last:odd:col-span-2";

export const Row = ({ href, label, image, meta }: { href: string; label: string; image?: string | null; meta?: string }) => (
  <Link href={href} className="press flex min-h-14 items-center gap-3 border-b border-line py-2.5 last:border-0">
    {image && <Image src={image} alt="" width={56} height={56} sizes="56px" className="size-14 shrink-0 rounded-xl object-cover" />}
    <span className="min-w-0 flex-1 font-extrabold leading-snug">{label}{meta && <span className="block text-sm font-semibold text-muted">{meta}</span>}</span>
    <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
  </Link>
);

const MOODS = ["home", "find", "friday", "abroad", "booking", "questions"] as const satisfies GuideTopic[];

/** The mascot acting out one mood per topic, then smiling. A tap on it plays another one. Each mood is a strip of 26 pictures. */
function Mascot({ topic }: { topic: GuideTopic }) {
  const [play, setPlay] = useState<{ src: string; n: number } | null>(null);
  const latest = useRef("");
  const act = (mood: GuideTopic) => {
    latest.current = mood;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const src = `/mascot/${mood === "home" ? "hello" : mood}.webp`;
    const strip = new window.Image();
    strip.src = src;
    // Swapped in only once it is ready to paint, so the mascot never blinks out. Not loaded: it keeps smiling.
    strip.decode().then(() => { if (latest.current === mood) setPlay((p) => ({ src, n: (p?.n ?? 0) + 1 })); }, () => {});
  };
  useEffect(() => { act(topic); return () => { latest.current = ""; }; }, [topic]);
  return (
    <button type="button" aria-label="Say hi to Hopper" onClick={() => { const rest = MOODS.filter((m) => m !== latest.current); act(rest[Math.floor(Math.random() * rest.length)]); }}
      className="absolute bottom-0 left-1 h-[150px] w-[141px]">
      {play ? <span className="absolute inset-0 overflow-hidden"><Image key={play.n} src={play.src} alt="" width={6864} height={280} unoptimized loading="eager" decoding="sync" className="mood h-full w-[2600%] max-w-none" /></span>
        : <Image src="/mascot/head.webp" alt="" fill unoptimized loading="eager" />}
    </button>
  );
}

/** The mascot's guide: buttons only, answers from live trips and Admin. A sheet on phones, a card in the corner on computers. */
export function GuidePanel({ data, number, prize, policies, onPlay, onClose }: {
  data: GuideData | "loading" | "failed"; number: string; prize: number | null; policies: NavLink[]; onPlay: () => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const pathname = usePathname();
  const [topic, setTopic] = useState<GuideTopic>("home");
  const ready = typeof data === "object" ? data : null;

  useEffect(() => { ref.current?.showModal(); title.current?.focus(); }, []);
  const go = (to: GuideTopic) => { setTopic(to); title.current?.focus(); };
  const close = () => { ref.current?.close(); onClose(); };

  return (
    <dialog ref={ref} aria-labelledby="guide-title" onClose={onClose}
      onClick={(e) => { const el = e.target as Element; if (el === e.currentTarget || el.closest("a[href^='/']")) close(); }}
      className="guide mb-0 ml-auto mr-0 mt-auto w-full max-w-none bg-transparent p-0 pt-10 text-ink lg:mb-5 lg:mr-5 lg:w-[25rem]">
      <div className="flex max-h-[calc(100dvh-4rem)] flex-col rounded-t-[1.75rem] bg-white shadow-2xl lg:max-h-[min(44rem,calc(100dvh-5rem))] lg:rounded-[1.75rem]">
        <div className="relative flex h-28 shrink-0 items-center rounded-t-[1.75rem] bg-brand pl-[8.75rem] pr-14 text-white">
          <Mascot topic={topic} />
          <h2 id="guide-title" ref={title} tabIndex={-1} className="headline text-xl leading-tight outline-none">{topic === "home" && <span className="mb-1 block text-sm font-bold">Hopper, your trip guide</span>}{TITLE[topic]}</h2>
          <button type="button" onClick={close} aria-label="Close" className="press absolute right-2 top-2 grid size-11 place-items-center rounded-full hover:bg-white/15"><X className="size-6" aria-hidden /></button>
        </div>

        <div key={topic} className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-1 pt-3">
          {topic !== "home" && <button type="button" onClick={() => go("home")} className="press -ml-1 mb-1 flex min-h-11 items-center gap-1 pr-3 font-extrabold text-brand-dark"><ChevronLeft className="size-5" aria-hidden />Back</button>}

          {topic === "home" && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {MENU.map(([key, sub]) => (
                <button key={key} type="button" onClick={() => go(key)} className={tile}>
                  <span className="block font-extrabold">{key === "friday" ? "This Friday" : TITLE[key]}</span><span className="text-sm font-semibold text-muted">{sub}</span>
                </button>
              ))}
              {prize !== null && (
                <button type="button" onClick={() => { close(); onPlay(); }} className={tile}>
                  <span className="block font-extrabold">Play and win</span><span className="text-sm font-semibold text-muted">Up to ₹{prize.toLocaleString("en-IN")} off</span>
                </button>
              )}
            </div>
          )}

          {topic === "find" && (
            <>
              <form action="/search" role="search" className="flex gap-2">
                <input name="q" required maxLength={60} aria-label="Place" placeholder="Type a place, like Manali" className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 py-3 text-base outline-none focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10" />
                <button aria-label="Search" className="press grid w-12 shrink-0 place-items-center rounded-xl bg-brand text-white hover:bg-brand-dark"><Search className="size-5" aria-hidden /></button>
              </form>
              <div className="mt-2">{DAYS.map((d) => <Row key={d.href} {...d} />)}</div>
            </>
          )}

          {(topic === "friday" || topic === "abroad" || topic === "questions") && data === "loading" && <p role="status" className="py-6 text-center font-bold text-muted">Loading…</p>}

          {topic === "friday" && (
            <>
              {ready && (ready.friday.length
                ? <><p className="text-sm font-semibold text-muted">Trips from Delhi NCR. Prices before 5% GST.</p>{ready.friday.map((x) => <Row key={x.href} {...x} />)}</>
                : <p className="py-2 font-semibold">No trips from Delhi NCR are open for this Friday.</p>)}
              <Row href="/upcoming-trips" label="See all departures" />
            </>
          )}

          {topic === "abroad" && <>{ready?.countries.map((x) => <Row key={x.href} {...x} />)}<Row href="/international-trips" label="See all trips abroad" /></>}

          {topic === "booking" && (
            <>
              <Row href="/account" label="See my booking" meta="Log in to your account" />
              {policies.map((l) => <Row key={l.href} {...l} />)}
              <p className="pb-2 text-sm font-semibold text-muted">Trips abroad have their own cancellation rules. They are on each trip&apos;s page.</p>
            </>
          )}

          {topic === "questions" && (
            <>
              {ready?.faqs.map((f) => (
                <details key={f.q} className="group border-b border-line last:border-0">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2.5 font-extrabold leading-snug [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden /></summary>
                  <p className="pb-3 text-[15px] leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
              {(data === "failed" || ready?.faqs.length === 0) && <p className="py-2 font-semibold">Ask us on WhatsApp and a person will answer.</p>}
            </>
          )}
        </div>

        <div className="shrink-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <a href={guideChat(topic, pathname, number)} target="_blank" rel="noopener noreferrer" className="press block rounded-full bg-[#187a3e] px-4 py-3.5 text-center font-extrabold text-white hover:bg-[#12602f]">Talk to a person on WhatsApp</a>
        </div>
      </div>
    </dialog>
  );
}
