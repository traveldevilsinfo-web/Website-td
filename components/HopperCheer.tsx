"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Hopper jumping for joy once the booking is confirmed; a tap plays it again. Reduced motion or not loaded: a still, smiling Hopper. */
export function HopperCheer() {
  const [plays, setPlays] = useState(0);
  const here = useRef(false);
  const cheer = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const strip = new window.Image();
    strip.src = "/mascot/party.webp";
    strip.decode().then(() => { if (here.current) setPlays((n) => n + 1); }, () => {});
  };
  useEffect(() => { here.current = true; cheer(); return () => { here.current = false; }; }, []);
  return (
    <button type="button" aria-label="Celebrate with Hopper" onClick={cheer} className="relative mx-auto block h-[190px] w-[150px]">
      {plays ? <span className="absolute inset-0 overflow-hidden"><Image key={plays} src="/mascot/party.webp" alt="" width={7800} height={380} unoptimized loading="eager" decoding="sync" className="mood h-full w-[2600%] max-w-none" /></span>
        : <Image src="/mascot/party-still.webp" alt="" fill unoptimized loading="eager" />}
    </button>
  );
}
