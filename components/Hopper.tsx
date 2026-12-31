"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const LABEL = { party: "Celebrate with Hopper", lost: "Ask Hopper to look again" };

/** Hopper in full: "party" jumps for joy (booking confirmed), "lost" looks around (page not found, empty search). A tap plays it again. Reduced motion or not loaded: a still, smiling Hopper. */
export function Hopper({ mood }: { mood: keyof typeof LABEL }) {
  const src = `/mascot/${mood}.webp`;
  const [plays, setPlays] = useState(0);
  const here = useRef(false);
  const act = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const strip = new window.Image();
    strip.src = src;
    strip.decode().then(() => { if (here.current) setPlays((n) => n + 1); }, () => {});
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  useEffect(() => { here.current = true; act(); return () => { here.current = false; }; }, []);
  return (
    <button type="button" data-hopper aria-label={LABEL[mood]} onClick={act} className="relative mx-auto block h-[190px] w-[150px]">
      {plays ? <span className="absolute inset-0 overflow-hidden"><Image key={plays} src={src} alt="" width={7800} height={380} unoptimized loading="eager" decoding="sync" className="mood h-full w-[2600%] max-w-none" /></span>
        : <Image src="/mascot/party-still.webp" alt="" fill unoptimized loading="eager" />}
    </button>
  );
}
