"use client";

import { useId, useRef, useState } from "react";
import { trackEvent } from "@/lib/track";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, Gift, MessageCircle } from "lucide-react";
import { joinWaitlist } from "@/app/actions";

const field = "w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[15px] font-semibold outline-none transition placeholder:font-medium placeholder:text-muted focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-red-400";
const label = "mb-1.5 block text-sm font-extrabold";
const ELSEWHERE = "Somewhere else";

type F = { name: string; phone: string; email: string; destinations: string[]; month: string; travellers: string; optIn: boolean };

/** International Packages waitlist → Admin → Leads (Waitlist). */
export function WaitlistForm({ destinations, whatsapp }: { destinations: string[]; whatsapp: string }) {
  const uid = useId();
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const [f, setF] = useState<F>({ name: "", phone: "", email: "", destinations: [], month: "", travellers: "", optIn: true });
  const [err, setErr] = useState<{ field?: string; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = <K extends keyof F>(k: K, v: F[K]) => { setF((x) => ({ ...x, [k]: v })); if (err?.field === k) setErr(null); };
  const toggle = (d: string) => set("destinations", f.destinations.includes(d) ? f.destinations.filter((x) => x !== d) : [...f.destinations, d]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const honeypot = form.current?.querySelector<HTMLInputElement>('input[name="website"]')?.value ?? "";
    const r = await joinWaitlist({ ...f, travellers: Number(f.travellers) || 0, sourcePath: pathname }, honeypot);
    setBusy(false);
    if (r.ok) { trackEvent("enquiry_sent"); setDone(true); return; }
    setErr({ field: r.field, message: r.message });
    if (r.field) form.current?.querySelector<HTMLElement>(`[name="${r.field}"]`)?.focus();
  };

  if (done) {
    return (
      <div className="fade-swap rounded-[2rem] bg-white p-8 text-center text-ink shadow-2xl sm:p-10" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-50 text-green-600"><Check className="size-8" strokeWidth={3} /></span>
        <p className="headline mt-4 text-2xl">You&apos;re on the waitlist, {f.name.trim().split(" ")[0]}!</p>
        <p className="mx-auto mt-2 max-w-md text-muted">
          We&apos;ll message you on WhatsApp as soon as new international trips open, with an exclusive special offer for waitlist members.
        </p>
        <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi Travel Devils! I just joined the International Packages waitlist and have a question.")}`}
          target="_blank" rel="noopener" className="press mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#25D366] px-6 py-3.5 font-extrabold text-white">
          <MessageCircle className="size-5" aria-hidden />Ask us on WhatsApp
        </a>
      </div>
    );
  }

  const aria = (k: keyof F) => ({ "aria-invalid": err?.field === k || undefined, "aria-describedby": err?.field === k ? `${uid}-err` : undefined });

  return (
    <form ref={form} onSubmit={submit} noValidate className="rounded-[2rem] bg-white p-6 text-ink shadow-2xl sm:p-8">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <p className="mb-5 flex items-start gap-3 rounded-2xl bg-brand/10 px-4 py-3 text-sm font-bold text-brand-dark">
        <Gift className="mt-0.5 size-5 shrink-0" aria-hidden />
        Waitlist members get exclusive special offers when new trips open.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className={label}>Your name</span>
          <input name="name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="Full name" className={field} {...aria("name")} />
        </label>
        <label><span className={label}>Mobile (WhatsApp)</span>
          <input name="phone" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="10-digit mobile" className={field} {...aria("phone")} />
        </label>
        <label><span className={label}>Email <span className="font-semibold text-muted">(optional)</span></span>
          <input name="email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="you@email.com" className={field} {...aria("email")} />
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className={label}>Where would you like to go? <span className="font-semibold text-muted">(pick any)</span></legend>
        <div className="flex flex-wrap gap-2">
          {[...destinations, ELSEWHERE].map((d) => {
            const on = f.destinations.includes(d);
            return (
              <button key={d} type="button" aria-pressed={on} onClick={() => toggle(d)}
                className={`press rounded-full border px-4 py-2 text-sm font-bold transition-colors ${on ? "border-ink bg-ink text-white" : "border-line bg-surface hover:border-ink/30"}`}>
                {d}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label><span className={label}>When? <span className="font-semibold text-muted">(optional)</span></span>
          <input name="month" type="month" value={f.month} onChange={(e) => set("month", e.target.value)} className={field} {...aria("month")} />
        </label>
        <label><span className={label}>Travellers <span className="font-semibold text-muted">(optional)</span></span>
          <input name="travellers" type="number" inputMode="numeric" min={1} max={100} value={f.travellers} onChange={(e) => set("travellers", e.target.value)} placeholder="e.g. 2" className={field} {...aria("travellers")} />
        </label>
      </div>

      <label className="mt-4 flex items-start gap-2.5 text-xs font-semibold text-muted">
        <input type="checkbox" checked={f.optIn} onChange={(e) => set("optIn", e.target.checked)} className="mt-0.5 size-4 accent-brand" />
        Send me the launch offer and updates on WhatsApp and email
      </label>

      {err && <p id={`${uid}-err`} role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{err.message}</p>}

      <button disabled={busy} className="press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand py-4 text-base font-extrabold text-white shadow-lg shadow-brand/25 hover:bg-brand-dark disabled:opacity-60">
        {busy ? "Joining…" : "Join the Waitlist"}{!busy && <ArrowRight className="size-5" aria-hidden />}
      </button>
    </form>
  );
}
