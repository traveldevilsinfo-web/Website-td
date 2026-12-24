"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, Check, Copy, Heart, Plane, Snowflake, X } from "lucide-react";
import { claimCoupon, guess, todaysGame, type GameView, type GuessResult } from "@/app/game-actions";
import { SKIP } from "./OfferPopup";

const W = 680, H = 510; // the frost canvas' own pixels; CSS scales it to the card
/** How far a finger can rub, in canvas pixels: about four card-widths at first, just over one by the last round. */
const rubFor = (step: number) => W * Math.max(1.2, 4 - step * 0.3);
const rs = (n: number) => `₹${n.toLocaleString("en-IN")}`;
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

/** The frosted photo. Rubbing clears it until the budget runs out; `open` melts the rest. */
function Frost({ src, step, open }: { src: string; step: number; open: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const [left, setLeft] = useState(1);
  const budget = rubFor(step);

  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.globalCompositeOperation = "source-over"; // the effect may run twice
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#eaf4fd"); g.addColorStop(0.5, "#bcd7ee"); g.addColorStop(1, "#dcebf8");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < 90; i++) { // ice needles
      const x = Math.random() * W, y = Math.random() * H, r = 8 + Math.random() * 26;
      c.lineWidth = 0.6 + Math.random() * 1.6;
      c.beginPath();
      for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3 + i; c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      c.stroke();
    }
    c.globalCompositeOperation = "destination-out";
    c.strokeStyle = "#000"; // opaque, so a rub clears fully
    c.lineCap = c.lineJoin = "round"; c.lineWidth = 92;
  }, []);

  const rub = (x: number, y: number) => {
    const from = last.current ?? [x, y];
    const d = Math.max(Math.hypot(x - from[0], y - from[1]), last.current ? 0 : 20); // a tap costs a little too
    if (left <= 0 || open) return;
    const c = ref.current!.getContext("2d")!;
    c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(x + 0.1, y); c.stroke();
    last.current = [x, y];
    setLeft((l) => Math.max(0, l - d / budget));
  };
  const at = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    rub(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
  };
  // Keyboard and switch users: each press melts one patch from the same budget.
  const melt = () => { last.current = null; const x = 60 + Math.random() * (W - 260), y = 60 + Math.random() * (H - 120); rub(x, y); rub(x + 200, y); last.current = null; };

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden bg-[#bcd7ee]">
        {/* eslint-disable-next-line @next/next/no-img-element -- a private per-game address, already resized */}
        <img src={src} alt="Mystery postcard photo" draggable={false} className="absolute inset-0 size-full select-none object-cover" />
        <canvas ref={ref} width={W} height={H} aria-hidden
          className={`absolute inset-0 size-full touch-none transition-opacity duration-700 ${open ? "pointer-events-none opacity-0" : left > 0 ? "cursor-grab active:cursor-grabbing" : "cursor-not-allowed"}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = null; at(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) at(e); }}
          onPointerUp={() => { last.current = null; }} />
        {left === 1 && !open && <span className="pointer-events-none absolute inset-0 grid place-items-center"><span className="rounded-full bg-ink/75 px-4 py-2 text-sm font-extrabold text-white">Rub the frost off</span></span>}
      </div>
      <div className={`mt-2 flex items-center gap-2 text-xs font-bold text-[#6b5d4a] ${open ? "invisible" : ""}`}>
        <Snowflake className="size-4 shrink-0" aria-hidden />
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10"><span className="block h-full origin-left bg-brand" style={{ transform: `scaleX(${left})` }} /></span>
        {left > 0 ? <button type="button" onClick={melt} className="underline underline-offset-2">Rub for me</button> : <span>Out of rubs. Take your guess!</span>}
      </div>
    </div>
  );
}

const big = "press inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-base font-extrabold text-white shadow-lg shadow-brand/25 hover:bg-brand-dark disabled:opacity-60";
const quiet = "press inline-flex w-full items-center justify-center gap-2 rounded-xl border border-ink/20 bg-white px-5 py-3 text-sm font-extrabold hover:border-ink/50 disabled:opacity-60";
const field = "w-full rounded-xl border border-ink/20 bg-white px-3.5 py-3 text-base outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";

export function MysteryPostcard({ top }: { top: number }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState(false);
  const [ready, setReady] = useState(false);
  const [game, setGame] = useState<GameView | null>(null);
  const [shown, setShown] = useState<GuessResult | null>(null); // the postcard just answered, until they tap Next
  const [claiming, setClaiming] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, run] = useTransition();

  // a new screen starts at its top, on phones the dialog scrolls
  useEffect(() => { body.current?.scrollTo(0, 0); }, [game?.step, claiming, shown]);

  if (SKIP.test(pathname)) return null;

  const attempt = (fn: () => Promise<void>) => run(async () => {
    setError("");
    try { await fn(); } catch { setError("No connection. Please try again."); }
  });
  const open = () => {
    if (burst) return;
    setBurst(true); setReady(false); setShown(null); setClaiming(false);
    attempt(async () => { setGame(await todaysGame()); setReady(true); });
    setTimeout(() => { ref.current?.showModal(); setBurst(false); }, calm() ? 0 : 520);
  };
  const board = (e: React.FormEvent) => {
    e.preventDefault();
    attempt(async () => {
      const r: GameView | { error: string } = await (await fetch("/api/postcard/start", { method: "POST", body: JSON.stringify({ name }) })).json();
      if ("error" in r) setError(r.error); else setGame(r);
    });
  };
  const pick = (choice: string) => attempt(async () => {
    const r = await guess(game!.id, game!.step, choice);
    if ("error" in r) setError(r.error); else setShown(r);
  });
  const next = () => { setGame(shown!.game); setShown(null); };
  const claim = (f: FormData) => attempt(async () => {
    const r = await claimCoupon(game!.id, String(f.get("phone")), f.get("optIn") === "on", pathname);
    if ("error" in r) setError(r.error); else { setGame(r); setClaiming(false); }
  });
  const toClaim = () => { if (shown) next(); setClaiming(true); };
  const close = () => ref.current?.close();
  const copy = async () => { try { await navigator.clipboard.writeText(game!.coupon!); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} };

  const now = shown?.game ?? game; // the score includes the answer just given
  const wonNow = shown?.correct ? now!.tiers.find((x) => x.round === now!.cleared) : undefined;
  const nextTier = now?.tiers.find((x) => x.round > now.cleared);

  return (
    <>
      <button type="button" onClick={open} aria-label={`Open the gift: play Mystery Postcard and win up to ${rs(top)} off`}
        className={`gift press group fixed bottom-[5.5rem] right-5 z-30 flex flex-row-reverse items-center gap-2 max-lg:bottom-[10.25rem] ${burst ? "is-open" : ""}`}>
        <span className="relative grid size-14 place-items-center rounded-full bg-white shadow-xl shadow-black/20 ring-1 ring-black/5">
          <Gift className="size-10 overflow-visible" />
          {burst && Array.from({ length: 10 }, (_, i) => <i key={i} aria-hidden className="gift-bit" style={{ "--a": `${i * 36}deg`, background: ["#dc061d", "#ffb400", "#2f6fb3"][i % 3] } as React.CSSProperties} />)}
        </span>
        <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-extrabold text-white shadow-lg max-lg:hidden">Win up to {rs(top)} off</span>
      </button>

      <dialog ref={ref} aria-labelledby="postcard-title" onClick={(e) => e.target === e.currentTarget && close()}
        className="airmail m-auto w-[calc(100%-1.5rem)] max-w-md rounded-3xl p-2.5 text-ink shadow-2xl">
        <div ref={body} className="relative max-h-[calc(100dvh-3.5rem)] overflow-y-auto overflow-x-hidden rounded-2xl bg-[#fffaf0] p-4 sm:p-5">
          <button type="button" onClick={close} aria-label="Close" className="press absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-black/5 text-[#6b5d4a] hover:text-ink"><X className="size-5" aria-hidden /></button>
          <h2 id="postcard-title" className="headline pr-10 text-2xl">Mystery Postcard</h2>

          {now && (
            <div className="mt-2 flex items-center justify-between gap-3 text-sm font-bold">
              <span>{now.cleared} cleared{nextTier && !now.over && !now.coupon ? <span className="text-[#6b5d4a]"> · {nextTier.round - now.cleared} more for {rs(nextTier.amount)} off</span> : null}</span>
              <span className="flex gap-0.5" role="img" aria-label={`${now.lives} ${now.lives === 1 ? "life" : "lives"} left`}>
                {[1, 2, 3].map((n) => <Heart key={n} className={`size-5 ${n <= now.lives ? "fill-brand text-brand" : "text-black/20"}`} aria-hidden />)}
              </span>
            </div>
          )}

          {!ready ? <p className="py-16 text-center font-bold text-[#6b5d4a]" role="status">{error || "Unwrapping…"}</p>

          : !game ? (
            <form onSubmit={board} className="mt-4 grid gap-4">
              <div className="overflow-hidden rounded-2xl border border-ink/15 bg-white">
                <div className="flex items-center justify-between bg-brand px-4 py-2 text-sm font-extrabold text-white"><span>Boarding pass</span><Plane className="size-4" aria-hidden /></div>
                <div className="grid grid-cols-[1fr_auto] gap-3 px-4 py-4">
                  <div className="min-w-0"><p className="text-xs font-bold text-muted">Passenger</p><p className="truncate font-mono text-lg font-bold">{name.trim() || "Your name"}</p></div>
                  <div><p className="text-xs font-bold text-muted">Route</p><p className="font-mono text-lg font-bold">DEL → ???</p></div>
                </div>
                <p className="border-t-2 border-dashed border-ink/15 px-4 py-3 text-sm text-muted">Rub the frost off a real photo from our trips, then say where it was taken. Three wrong guesses end the game.</p>
              </div>
              <label className="grid gap-1.5 text-sm font-bold">Your name
                <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} autoComplete="given-name" className={field} />
              </label>
              {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
              <button disabled={busy} className={big}>{busy ? "Printing your pass…" : "Start the trip"}</button>
            </form>

          ) : claiming ? (
            <form action={claim} className="mt-4 grid gap-4">
              <p className="text-lg font-extrabold leading-snug">Well travelled, {game.name}. {rs(game.reward)} off is yours.</p>
              <p className="text-sm text-[#6b5d4a]">Enter your mobile number to get the code. It works once, for 30 days, on bookings of ₹5,000 or more. One coupon per number. Claiming ends today&apos;s game.</p>
              <label className="grid gap-1.5 text-sm font-bold">Mobile number
                <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={field} />
              </label>
              <label className="flex items-start gap-2 text-xs text-[#6b5d4a]"><input type="checkbox" name="optIn" defaultChecked className="mt-0.5 accent-brand" />Send me offers and trip updates on email, SMS and WhatsApp</label>
              {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
              <button disabled={busy} className={big}>{busy ? "Stamping your coupon…" : "Get my coupon"}</button>
              <button type="button" onClick={() => { setError(""); setClaiming(false); }} className={quiet}>Back</button>
            </form>

          ) : game.coupon ? (
            <div className="mt-4 grid gap-4 text-center" role="status">
              <p className="text-lg font-extrabold">Your coupon is ready, {game.name}</p>
              <button type="button" onClick={copy} className="press flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand/50 bg-white px-4 py-5 font-mono text-xl font-bold text-brand-dark">
                {game.coupon}{copied ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />}<span className="sr-only">{copied ? "Copied" : "Copy code"}</span>
              </button>
              <p className="text-sm text-[#6b5d4a]">{rs(game.reward)} off one booking of ₹5,000 or more. Enter it at checkout within 30 days. Take a screenshot so you don&apos;t lose it.</p>
              <Link href="/upcoming-trips" onClick={close} className={big}>Pick a trip<ArrowRight className="size-4" aria-hidden /></Link>
              <Passport places={game.passport} />
            </div>

          ) : game.card ? (
            <div className="mt-3">
              <div className="relative rounded-xl bg-white p-2.5 shadow-md">
                <Frost key={game.step} src={`/api/postcard/${game.id}/${game.step}`} step={game.step} open={!!shown} />
                {shown && <p className={`postmark ${shown.correct ? "text-green-800" : "text-brand-dark"}`} aria-hidden>{shown.correct ? "Visited" : "Missed"}<b>{shown.place}</b></p>}
              </div>
              {shown ? (
                <div className="mt-4 grid gap-3">
                  <p role="status" className="text-lg font-extrabold leading-snug">
                    {shown.correct ? `Yes, that's ${shown.place}!` : `Not quite. That was ${shown.place}.`}
                    {wonNow && <span className="block text-brand-dark">You&apos;ve won {rs(wonNow.amount)} off.</span>}
                  </p>
                  <Link href={shown.href} onClick={() => { next(); close(); }} className="text-sm font-bold text-brand-dark underline underline-offset-2">See this trip: {shown.title}</Link>
                  {wonNow && !shown.game.over && <button type="button" onClick={toClaim} className={big}>Stop and claim {rs(wonNow.amount)} off</button>}
                  <button type="button" onClick={shown.game.over && shown.game.reward ? toClaim : next} className={wonNow && !shown.game.over ? quiet : big}>
                    {shown.game.over ? (shown.game.reward ? `Claim ${rs(shown.game.reward)} off` : "Finish") : wonNow && nextTier ? `Keep playing for ${rs(nextTier.amount)} off` : "Next postcard"}
                  </button>
                  {wonNow && !shown.game.over && <p className="text-center text-xs text-[#6b5d4a]">Keep playing and your {rs(wonNow.amount)} stays safe, even if you run out of lives.</p>}
                </div>
              ) : (
                <>
                  <p className="mt-3 text-sm"><b>Postmark:</b> {[game.card.state, game.card.length && `${game.card.length} trip`, game.card.via && `via ${game.card.via}`].filter(Boolean).join(" · ")}</p>
                  <p className="mt-3 font-extrabold">Where was this taken?</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {game.card.options.map((o) => <button key={o} type="button" disabled={busy} onClick={() => pick(o)} className="press min-h-12 rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-[15px] font-extrabold leading-tight hover:border-brand hover:text-brand-dark disabled:opacity-60">{o}</button>)}
                  </div>
                  {error && <p role="alert" className="mt-3 text-sm font-bold text-red-700">{error}</p>}
                  {game.reward > 0 && <button type="button" onClick={toClaim} className="mt-3 w-full text-center text-sm font-bold text-brand-dark underline underline-offset-2">Stop here and claim {rs(game.reward)} off</button>}
                </>
              )}
            </div>

          ) : (
            <div className="mt-4 grid gap-4">
              <p className="text-lg font-extrabold leading-snug">{game.reward ? `Trip over, ${game.name}. You still have ${rs(game.reward)} off to claim today.` : `Trip over, ${game.name}. New postcards arrive tomorrow.`}</p>
              {game.reward > 0 && <button type="button" onClick={toClaim} className={big}>Claim {rs(game.reward)} off</button>}
              <Passport places={game.passport} />
              <Link href="/upcoming-trips" onClick={close} className={game.reward ? quiet : big}>Browse trips</Link>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

function Passport({ places }: { places: string[] }) {
  if (!places.length) return null;
  return (
    <div className="rounded-2xl border border-ink/15 bg-white p-4 text-left">
      <p className="font-extrabold">Your passport: {places.length} {places.length === 1 ? "stamp" : "stamps"}</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">{places.map((p) => <li key={p} className="rounded-md border-2 border-[#2f6fb3]/50 px-2 py-0.5 text-xs font-extrabold text-[#24578d]">{p}</li>)}</ul>
      <p className="mt-3 text-xs text-[#6b5d4a]">Come back tomorrow for a new game and more stamps.</p>
    </div>
  );
}
