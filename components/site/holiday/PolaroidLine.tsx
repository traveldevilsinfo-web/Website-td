"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Covered_By_Your_Grace, IBM_Plex_Mono, Mountains_of_Christmas } from "next/font/google";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Santa } from "./Santa";

// Used by this section only and it sits below the fold, so none of them is preloaded.
const display = Mountains_of_Christmas({ weight: "700", subsets: ["latin"], preload: false });
const hand = Covered_By_Your_Grace({ weight: "400", subsets: ["latin"], preload: false });
const mono = IBM_Plex_Mono({ weight: "400", subsets: ["latin"], preload: false });

export type Polaroid = { href: string; title: string; caption: string; price: string; line: string; image: string };

const STEP_MS = 2050; // 0.75s slide + 1.3s rest
const SLOTS = [-4, -3, -2, -1, 0, 1, 2, 3, 4]; // positions on the wire; the outer ones are off-screen

/** Trips pegged on a wire as polaroids. Every step the line moves one along, the cards swing, the title flickers over. */
export function PolaroidLine({ items, eyebrow }: { items: Polaroid[]; eyebrow: string }) {
  const ref = useRef<HTMLElement>(null);
  const touchX = useRef(0);
  const [{ at, dir }, setPos] = useState({ at: 0, dir: 0 }); // `at` never wraps, so cards keep their identity round the loop
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false); // pointer or keyboard focus is on the line
  const [paused, setPaused] = useState(false);

  const go = (d: 1 | -1) => setPos((p) => ({ at: p.at + d, dir: d }));
  const item = (k: number) => items[((k % items.length) + items.length) % items.length];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || held || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => go(1), STEP_MS);
    return () => clearTimeout(id);
  }, [at, inView, held, paused]);

  const heading = (p: Polaroid) => (
    <>
      <p className={`${display.className} pola-title`}>{p.title}</p>
      <p className={`${mono.className} pola-sub`}>{p.line}</p>
    </>
  );
  const btn = "press grid size-11 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/[0.14] hover:text-white";

  return (
    <section ref={ref} className="pola" aria-roledescription="carousel" aria-labelledby="pola-eyebrow">
      <div className="relative z-10 mx-auto flex max-w-7xl items-start justify-between gap-4 px-4">
        <div className="min-w-0 flex-1">
          <h2 id="pola-eyebrow" className={`${mono.className} pola-eyebrow`}>{eyebrow}</h2>
          <div className="grid min-h-[8.5rem] sm:min-h-[7.5rem]">
            {dir !== 0 && <div key={`out${at}`} className="pola-out" aria-hidden>{heading(item(at - dir))}</div>}
            <div key={at} className={dir ? "pola-in" : "pola-now"}>{heading(item(at))}</div>
          </div>
        </div>
        <div className="flex shrink-0 gap-2 max-sm:hidden">
          <button type="button" aria-label="Previous trip" onClick={() => go(-1)} className={btn}><ArrowLeft className="size-4" aria-hidden /></button>
          <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)} className={btn}>{paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}</button>
          <button type="button" aria-label="Next trip" onClick={() => go(1)} className={btn}><ArrowRight className="size-4" aria-hidden /></button>
        </div>
      </div>

      <div className="pola-stage"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)} onBlur={() => setHeld(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setHeld(true); }}
        onTouchCancel={() => setHeld(false)}
        onTouchEnd={(e) => { setHeld(false); const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
        <Santa still={!inView || paused} />
        <svg className="pola-wire" viewBox="0 0 8 16" preserveAspectRatio="none" aria-hidden><path d="M0 16 Q4 -16 8 16" /></svg>
        {SLOTS.map((o) => {
          const k = at + o, p = item(k), n = Math.abs(k);
          return (
            <div key={k} className="pola-slot" aria-hidden={Math.abs(o) > 1 || undefined}
              style={{ "--o": o, "--oo": o * o, "--tilt": `${o ? ((n * 3) % 5 - 2) * 0.45 : 0}deg` } as React.CSSProperties}>
              {/* the animation name alternates so the swing restarts on every step */}
              <div className="pola-swing" data-swing={dir ? Math.abs(at % 2) : undefined} style={{ "--amp": (dir || 1) * (1 + (n % 3) * 0.25) } as React.CSSProperties}>
                <span className="pola-peg" />
                <Link href={p.href} draggable={false} tabIndex={Math.abs(o) > 1 ? -1 : undefined} aria-label={`${p.title}, ${p.line}`} className="pola-card">
                  <span className="pola-photo"><Image src={p.image} alt="" fill draggable={false} sizes="280px" className="object-cover" /></span>
                  <span className={`${hand.className} pola-caption`}><span className="truncate">{p.caption}</span><span className="shrink-0">{p.price}</span></span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      <span className="pola-vignette" aria-hidden />

      <div className="relative z-10 mt-8 flex items-center justify-center gap-3 px-4">
        <Link href="/christmas-new-year-trips" className="press rounded-full bg-[#ecdfcb] px-6 py-3.5 text-sm font-extrabold text-[#1c1712] hover:bg-white">See all Christmas &amp; New Year trips</Link>
        <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)} className={`${btn} sm:hidden`}>{paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}</button>
      </div>
    </section>
  );
}
