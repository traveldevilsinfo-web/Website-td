"use client";

import { useId, useRef, useState } from "react";
import { trackEvent } from "@/lib/track";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { submitCollege } from "@/app/actions";
import { COLLEGE_TRIP_TYPES, collegeSummary, CORPORATE_BUDGETS, CORPORATE_DURATIONS } from "@/lib/lead";

const field = "w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[15px] font-semibold outline-none transition placeholder:font-medium placeholder:text-muted focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-red-400";

type F = { college: string; name: string; email: string; phone: string; students: string; tripType: string; destination: string; month: string; duration: string; budget: string; remarks: string; optIn: boolean };
const EMPTY: F = { college: "", name: "", email: "", phone: "", students: "", tripType: "", destination: "", month: "", duration: "Not sure yet", budget: "Not sure yet", remarks: "", optIn: true };

/** College brief → Admin → Leads (College). Same shape as CorporateEnquiry. */
export function CollegeEnquiry({ whatsapp, destinations }: { whatsapp: string; destinations: string[] }) {
  const uid = useId();
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const [f, setF] = useState<F>(EMPTY);
  const [err, setErr] = useState<{ field?: string; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const set = <K extends keyof F>(k: K, v: F[K]) => { setF((x) => ({ ...x, [k]: v })); if (err?.field === k) setErr(null); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const honeypot = form.current?.querySelector<HTMLInputElement>('input[name="website"]')?.value ?? "";
    const r = await submitCollege({ ...f, students: Number(f.students) || 0, sourcePath: pathname }, honeypot);
    setBusy(false);
    if (r.ok) { trackEvent("enquiry_sent"); setDone(r.ref); return; }
    setErr({ field: r.field, message: r.message });
    const bad = r.field ? form.current?.querySelector<HTMLElement>(`[name="${r.field}"]`) : null;
    bad?.closest("details")?.setAttribute("open", ""); // the field may be under "Add details"
    bad?.focus();
  };

  if (done !== null) {
    const summary = collegeSummary({
      college: f.college, name: f.name, phone: f.phone.replace(/\D/g, "").slice(-10), email: f.email, destination: f.destination,
      students: Number(f.students), tripType: f.tripType, duration: f.duration, month: f.month, budget: f.budget, remarks: f.remarks,
    });
    return (
      <div className="fade-swap rounded-[2rem] bg-white p-8 text-center text-ink shadow-2xl sm:p-10" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-50 text-green-600"><Check className="size-8" strokeWidth={3} /></span>
        <p className="headline mt-4 text-2xl">Thanks, {f.name.trim().split(" ")[0]}!</p>
        <p className="mx-auto mt-2 max-w-md text-muted">We will get back to you with ideas and a plan for {f.college}.{done > 0 && <> Your request number is <b className="text-ink">#{done}</b>.</>}</p>
        <button type="button" onClick={() => { trackEvent("whatsapp_tap"); window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi Travel Devils! I'd like a plan for a college trip${done ? ` (request #${done})` : ""}:\n\n${summary}`)}`, "_blank", "noopener"); }} className="press mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#25D366] px-6 py-3.5 font-extrabold text-white">
          <MessageCircle className="size-5" aria-hidden />Continue on WhatsApp
        </button>
      </div>
    );
  }

  const aria = (k: keyof F) => ({ "aria-invalid": err?.field === k || undefined, "aria-describedby": err?.field === k ? `${uid}-err` : undefined });
  const label = "mb-1.5 block text-sm font-extrabold";

  return (
    <form ref={form} onSubmit={submit} noValidate className="rounded-[2rem] bg-white p-6 text-ink shadow-2xl sm:p-8">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className={label}>College</span>
          <input name="college" value={f.college} onChange={(e) => set("college", e.target.value)} autoComplete="organization" placeholder="College and department" className={field} {...aria("college")} />
        </label>
        <label><span className={label}>Your name</span>
          <input name="name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="Full name" className={field} {...aria("name")} />
        </label>
        <label><span className={label}>Mobile</span>
          <input name="phone" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="10-digit mobile" className={field} {...aria("phone")} />
        </label>
        <label><span className={label}>Email</span>
          <input name="email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="you@example.com" className={field} {...aria("email")} />
        </label>
        <label><span className={label}>Students</span>
          <input name="students" type="number" inputMode="numeric" min={2} value={f.students} onChange={(e) => set("students", e.target.value)} placeholder="e.g. 40" className={field} {...aria("students")} />
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className={label}>What kind of trip?</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {COLLEGE_TRIP_TYPES.map((t, i) => (
            <button key={t} type="button" role="radio" aria-checked={f.tripType === t} name={i === 0 ? "tripType" : undefined} onClick={() => set("tripType", t)}
              className={`press rounded-full border px-4 py-2 text-sm font-bold transition-colors ${f.tripType === t ? "border-ink bg-ink text-white" : "border-line bg-surface hover:border-ink/30"} ${err?.field === "tripType" ? "border-red-300" : ""}`}>
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <details className="acc mt-5 rounded-2xl border border-line">
        <summary className="flex items-center justify-between px-4 py-3.5 text-sm font-extrabold">
          <span>Add details <span className="font-semibold text-muted">(optional)</span></span><span className="chev text-muted" aria-hidden>⌄</span>
        </summary>
      <div className="grid gap-4 p-4 pt-1 sm:grid-cols-2">
        <label><span className={label}>Destination <span className="font-semibold text-muted">(optional)</span></span>
          <input name="destination" list={`${uid}-dest`} value={f.destination} onChange={(e) => set("destination", e.target.value)} placeholder="Open to ideas" className={field} />
          <datalist id={`${uid}-dest`}>{destinations.map((d) => <option key={d} value={d} />)}</datalist>
        </label>
        <label><span className={label}>Month <span className="font-semibold text-muted">(optional)</span></span>
          <input name="month" type="month" value={f.month} onChange={(e) => set("month", e.target.value)} className={field} {...aria("month")} />
        </label>
        <label><span className={label}>Duration</span>
          <select name="duration" value={f.duration} onChange={(e) => set("duration", e.target.value)} className={field}>
            {CORPORATE_DURATIONS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label><span className={label}>Budget per student</span>
          <select name="budget" value={f.budget} onChange={(e) => set("budget", e.target.value)} className={field}>
            {CORPORATE_BUDGETS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2"><span className={label}>Anything else? <span className="font-semibold text-muted">(optional)</span></span>
          <textarea name="remarks" rows={3} maxLength={1500} value={f.remarks} onChange={(e) => set("remarks", e.target.value)}
            placeholder="How many faculty are coming, your pickup point, the subject for an industrial visit…" className={`${field} resize-none`} />
        </label>
      </div>
      </details>

      <label className="mt-4 flex items-start gap-2.5 text-xs font-semibold text-muted">
        <input type="checkbox" checked={f.optIn} onChange={(e) => set("optIn", e.target.checked)} className="mt-0.5 size-4 accent-brand" />
        Send me college trip ideas and offers by email and WhatsApp
      </label>

      {err && <p id={`${uid}-err`} role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{err.message}</p>}

      <button disabled={busy} className="press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand py-4 text-base font-extrabold text-white shadow-lg shadow-brand/25 hover:bg-brand-dark disabled:opacity-60">
        {busy ? "Sending…" : "Get a trip plan"}{!busy && <ArrowRight className="size-5" aria-hidden />}
      </button>
    </form>
  );
}
