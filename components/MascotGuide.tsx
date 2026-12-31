"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { GuideData } from "@/app/api/guide/route";
import type { NavLink } from "@/lib/site";
import { trackEvent } from "@/lib/track";
import type { GuidePanel } from "./GuidePanel";
import { usePostcard } from "./MysteryPostcard";
import { SKIP } from "./OfferPopup";

const KEY = "td-guide-hello";

/** The mascot in the corner. It waves once a day, and opens the trip guide, which is downloaded only then. */
export function MascotGuide({ number, prize, policies }: { number: string; prize: number | null; policies: NavLink[] }) {
  const pathname = usePathname();
  const fab = useRef<HTMLButtonElement>(null);
  const [Panel, setPanel] = useState<typeof GuidePanel | null>(null);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<GuideData | "loading" | "failed">("loading");
  const [hello, setHello] = useState(false);
  const { open: play, game } = usePostcard();
  const skip = SKIP.test(pathname);

  useEffect(() => {
    if (skip) return;
    let live = true, end: ReturnType<typeof setTimeout>;
    const start = setTimeout(() => {
      const today = new Date().toDateString();
      const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      try { if (quiet || localStorage.getItem(KEY) === today) return; } catch { return; }
      const wave = new window.Image();
      wave.onload = () => {
        // Not over a dialog, and not where the mascot is hidden (trip pages on phones).
        if (!live || document.querySelector("dialog[open]") || !fab.current?.getClientRects().length) return;
        try { localStorage.setItem(KEY, today); } catch {}
        setHello(true);
        end = setTimeout(() => setHello(false), 4000);
      };
      wave.src = "/mascot/wave.webp";
    }, 2500);
    return () => { live = false; clearTimeout(start); clearTimeout(end); setHello(false); };
  }, [skip]);

  if (skip) return null;

  const show = async () => {
    setHello(false);
    if (data === "loading" || data === "failed") {
      setData("loading");
      fetch("/api/guide").then((r) => (r.ok ? r.json() : Promise.reject())).then(setData, () => setData("failed"));
    }
    try {
      const m = await import("./GuidePanel");
      setPanel(() => m.GuidePanel);
      setOpen(true);
      trackEvent("guide_opened");
    } catch {} // no connection: ready for another tap
  };

  return (
    <>
      <button ref={fab} type="button" onClick={show} aria-label="Open your trip guide" aria-haspopup="dialog"
        className="guide-fab press fixed bottom-5 right-5 z-30 size-[84px] rounded-full bg-white shadow-xl shadow-black/20 ring-1 ring-black/5">
        <Image src={hello ? "/mascot/wave.webp" : "/mascot/still.webp"} alt="" width={96} height={96} unoptimized className="absolute -left-1.5 bottom-0 max-w-none" />
        {hello && <span aria-hidden className="guide-say absolute bottom-7 right-[calc(100%+0.75rem)] whitespace-nowrap rounded-2xl rounded-br-sm bg-ink px-4 py-2.5 text-[15px] font-extrabold text-white shadow-lg">Need help picking a trip?</span>}
      </button>
      {open && Panel && <Panel data={data} number={number} prize={prize} policies={policies} onPlay={play} onClose={() => setOpen(false)} />}
      {game}
    </>
  );
}
