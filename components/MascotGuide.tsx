"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { GuideData } from "@/app/api/guide/route";
import type { NavLink } from "@/lib/site";
import { trackEvent } from "@/lib/track";
import { GuidePanel } from "./GuidePanel";
import { usePostcard } from "./MysteryPostcard";
import { SKIP } from "./OfferPopup";

const KEY = "td-guide-hello";

/** Hopper, the mascot in the corner. It says hello once per visit, and opens the trip guide. The panel (3 KB) comes with the page so a tap works on a weak signal; its answers load on opening. */
export function MascotGuide({ number, prize, policies }: { number: string; prize: number | null; policies: NavLink[] }) {
  const pathname = usePathname();
  const fab = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<GuideData | "loading" | "failed">("loading");
  const [hello, setHello] = useState(false);
  const [waving, setWaving] = useState(false);
  const { open: play, game } = usePostcard();
  const skip = SKIP.test(pathname);

  useEffect(() => {
    if (skip) return;
    let live = true, end: ReturnType<typeof setTimeout>;
    const start = setTimeout(() => {
      new window.Image().src = "/mascot/head.webp"; // 8 KB, so the panel has its mascot at once
      // Not over a dialog, not beside the big Hopper (404, empty search), and not where the mascot is hidden (trip pages on phones).
      if (document.querySelector("dialog[open], [data-hopper]") || !fab.current?.getClientRects().length) return;
      try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch { return; }
      setHello(true);
      end = setTimeout(() => { setHello(false); setWaving(false); }, 5000);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
      const wave = new window.Image();
      wave.onload = () => live && setWaving(true);
      wave.src = "/mascot/wave.webp";
    }, 1200);
    return () => { live = false; clearTimeout(start); clearTimeout(end); setHello(false); setWaving(false); };
  }, [skip]);

  if (skip) return null;

  const show = () => {
    setHello(false);
    if (data === "loading" || data === "failed") {
      setData("loading");
      fetch("/api/guide").then((r) => (r.ok ? r.json() : Promise.reject())).then(setData, () => setData("failed"));
    }
    setOpen(true);
    trackEvent("guide_opened");
  };

  return (
    <>
      <button ref={fab} type="button" onClick={show} aria-label="Ask Hopper, your trip guide" aria-haspopup="dialog"
        className="guide-fab press fixed bottom-5 right-5 z-30 size-[84px] rounded-full bg-white shadow-xl shadow-black/20 ring-1 ring-black/5">
        <Image src={hello && waving ? "/mascot/wave.webp" : "/mascot/still.webp"} alt="" width={96} height={96} unoptimized className="absolute -left-1.5 bottom-0 max-w-none" />
        {hello && <span aria-hidden className="guide-say absolute bottom-7 right-[calc(100%+0.75rem)] whitespace-nowrap rounded-2xl rounded-br-sm bg-ink text-left leading-snug px-4 py-2.5 text-[15px] font-extrabold text-white shadow-lg">Hi! I&apos;m Hopper.<br />Welcome to Travel Devils</span>}
      </button>
      {open && <GuidePanel data={data} number={number} prize={prize} policies={policies} onPlay={play} onClose={() => setOpen(false)} />}
      {game}
    </>
  );
}
