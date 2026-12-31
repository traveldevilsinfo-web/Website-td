"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { todaysGame, type GameView } from "@/app/game-actions";
import { SKIP } from "./OfferPopup";
import type { PostcardGame } from "./PostcardGame";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Gift({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect x="10" y="30" width="44" height="28" rx="4" fill="#dc061d" />
      <rect x="10" y="30" width="44" height="6" fill="#000" opacity=".14" />
      <rect x="28" y="30" width="8" height="28" fill="#ffb400" />
      <g className="gift-lid">
        <rect x="6" y="20" width="52" height="12" rx="3.5" fill="#ef2338" />
        <rect x="28" y="20" width="8" height="12" fill="#ffc83d" />
        <path d="M32 20c-4-10-18-13-18-5 0 5 10 5 18 5Zm0 0c4-10 18-13 18-5 0 5-10 5-18 5Z" fill="#ffc83d" stroke="#d99700" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/** Opens the game. Its code is downloaded on the first open; `pause` leaves time for the gift's lid to pop. */
export function usePostcard(pause = 0) {
  const [burst, setBurst] = useState(false);
  const [game, setGame] = useState<{ Game: typeof PostcardGame; start: Promise<GameView | null> } | null>(null);

  const open = async () => {
    if (burst || game) return;
    setBurst(true);
    const start = todaysGame();
    start.catch(() => {}); // the game shows this error itself
    try {
      const [m] = await Promise.all([import("./PostcardGame"), new Promise((r) => setTimeout(r, calm() ? 0 : pause))]);
      setGame({ Game: m.PostcardGame, start });
    } catch {} // no connection: the gift closes again, ready for another tap
    setBurst(false);
  };
  return { open, burst, game: game && <game.Game start={game.start} onClose={() => setGame(null)} /> };
}

/** The gift box on every page, while the mascot guide is off. */
export function MysteryPostcard({ top }: { top: number }) {
  const pathname = usePathname();
  const { open, burst, game } = usePostcard(520);
  if (SKIP.test(pathname)) return null;
  const off = `₹${top.toLocaleString("en-IN")}`;

  return (
    <>
      <button type="button" onClick={open} aria-label={`Open the gift: play Mystery Postcard and win up to ${off} off`}
        className={`gift press group fixed bottom-[5.5rem] right-5 z-30 flex flex-row-reverse items-center gap-2 max-lg:bottom-[10.25rem] ${burst ? "is-open" : ""}`}>
        <span className="relative grid size-14 place-items-center rounded-full bg-white shadow-xl shadow-black/20 ring-1 ring-black/5">
          <Gift className="size-10 overflow-visible" />
          {burst && Array.from({ length: 10 }, (_, i) => <i key={i} aria-hidden className="gift-bit" style={{ "--a": `${i * 36}deg`, background: ["#dc061d", "#ffb400", "#2f6fb3"][i % 3] } as React.CSSProperties} />)}
        </span>
        <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-extrabold text-white shadow-lg max-lg:hidden">Win up to {off} off</span>
      </button>
      {game}
    </>
  );
}
