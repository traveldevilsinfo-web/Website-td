"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { submitLead } from "@/app/actions";
import { INTL_WHATSAPP } from "@/lib/site";
import { trackEvent } from "@/lib/track";

const field = "w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[15px] font-semibold outline-none transition placeholder:font-medium placeholder:text-muted focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10";
const label = "mb-1.5 block text-sm font-extrabold";
const OPEN = "quote-for";

/** Jumps to the quote form with the country already picked. */
export function AskFor({ country, className, children }: { country: string; className?: string; children: React.ReactNode }) {
  return <a href="#quote" className={className} onClick={() => window.dispatchEvent(new CustomEvent(OPEN, { detail: country }))}>{children}</a>;
}

/** Quote for a private trip abroad → Admin → Leads, as an enquiry. Who is going and how many is saved with the destination. */
export function QuoteForm({ countries, country = "", trip }: { countries: string[]; country?: string; trip?: string }) {
  const pathname = usePathname();
  const [where, setWhere] = useState(country);
  const [state, setState] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const note = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const pick = (e: Event) => setWhere((e as CustomEvent<string>).detail);
    window.addEventListener(OPEN, pick);
    return () => window.removeEventListener(OPEN, pick);
  }, []);
  useEffect(() => { if (state) note.current?.focus(); }, [state]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), n = Number(f.get("travellers"));
    f.set("destination", [trip && where === country ? trip : where || "Country not decided", f.get("who"), n > 0 && `${n} traveller${n === 1 ? "" : "s"}`].filter(Boolean).join(" · "));
    setBusy(true);
    const r = await submitLead({ ok: false, message: "" }, f).catch(() => ({ ok: false, message: "Something went wrong. Please call or WhatsApp us." }));
    setBusy(false); setState(r);
    if (r.ok) trackEvent("enquiry_sent");
  };

  const chat = (
    <a href={`https://wa.me/${INTL_WHATSAPP}?text=${encodeURIComponent(`Hi Travel Devils! I'd like a quote for ${trip && where === country ? `this trip: ${trip}` : `a private trip${where ? ` to ${where}` : " abroad"}`}.`)}`} target="_blank" rel="noopener noreferrer"
      className="press flex items-center justify-center gap-2 rounded-2xl border border-line px-5 py-3.5 text-sm font-extrabold hover:border-ink">
      <MessageCircle className="size-4" aria-hidden />Ask on WhatsApp
    </a>
  );

  if (state?.ok) {
    return (
      <div className="fade-swap rounded-[2rem] bg-white p-8 text-center text-ink sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-50 text-green-600"><Check className="size-8" strokeWidth={3} aria-hidden /></span>
        <p ref={note} tabIndex={-1} role="status" className="headline mt-4 text-2xl outline-none">{state.message}</p>
        <div className="mt-6">{chat}</div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[2rem] bg-white p-6 text-ink sm:p-8">
      <input type="hidden" name="sourcePath" value={pathname} />
      <input type="hidden" name="category" value="International" />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={label}>Where to?</span>
          <select value={where} onChange={(e) => setWhere(e.target.value)} className={field}>
            <option value="">Not sure yet</option>
            {countries.map((c) => <option key={c}>{c}</option>)}
            <option>Somewhere else</option>
          </select>
        </label>
        <label><span className={label}>Who&apos;s going?</span>
          <select name="who" defaultValue="" className={field}>
            <option value="">Choose one</option>
            {["Couple", "Family", "Friends", "Solo"].map((w) => <option key={w}>{w}</option>)}
          </select>
        </label>
        <label><span className={label}>Which month?</span><input name="travelMonth" type="month" className={field} /></label>
        <label><span className={label}>Travellers</span><input name="travellers" type="number" inputMode="numeric" min={1} max={99} placeholder="2" className={field} /></label>
        <label><span className={label}>Your name</span><input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} /></label>
        <label><span className={label}>Mobile (WhatsApp)</span><input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={field} /></label>
      </div>
      <label className="mt-4 flex items-start gap-2.5 text-xs font-semibold text-muted">
        <input type="checkbox" name="optIn" defaultChecked className="mt-0.5 size-4 accent-brand" />
        Keep me updated with offers and trips via email, SMS and WhatsApp
      </label>
      {state && <p ref={note} tabIndex={-1} role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 outline-none">{state.message}</p>}
      <button disabled={busy} className="press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand py-4 text-base font-extrabold text-white hover:bg-brand-dark disabled:opacity-60">
        {busy ? "Sending…" : "Get my quote"}{!busy && <ArrowRight className="size-5" aria-hidden />}
      </button>
      <div className="mt-3">{chat}</div>
    </form>
  );
}
