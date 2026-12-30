"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { INTL_WHATSAPP, isIntlPath } from "@/lib/site";
import type { CustomTripForm } from "./CustomTripForm";

export const PLAN_HASH = "#plan-my-trip";

/** Opens the "Plan my trip" questionnaire. Links to `#plan-my-trip` open it too (e.g. from the header menu). */
export function OpenCustomTrip({ className, children, destination }: { className?: string; children: React.ReactNode; destination?: string }) {
  return (
    <button type="button" className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("open-custom-trip", { detail: { destination } }))}>
      {children}
    </button>
  );
}

/** Listens for "Plan my trip" taps. The questionnaire itself is downloaded on the first one. */
export function CustomTripDialog(props: { destinations: string[]; whatsapp: string }) {
  const abroad = isIntlPath(usePathname());
  const [Form, setForm] = useState<typeof CustomTripForm | null>(null);
  const [ask, setAsk] = useState<{ destination?: string } | null>(null); // a new object for every tap
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const open = async (destination?: string) => {
      setAsk({ destination });
      const t = setTimeout(() => setSlow(true), 250);
      try { const m = await import("./CustomTripForm"); setForm(() => m.CustomTripForm); }
      // e.g. an old tab after a deploy. A full page load fetches the new version, and the contact page has a form too.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      catch { if (navigator.onLine) location.href = "/contact"; }
      finally { clearTimeout(t); setSlow(false); }
    };
    const onEvent = (e: Event) => open((e as CustomEvent<{ destination?: string }>).detail?.destination);
    const onHash = () => { if (location.hash === PLAN_HASH) { history.replaceState(null, "", location.pathname + location.search); open(); } };
    // Next's <Link> changes the hash with pushState (no hashchange), so catch clicks on any #plan-my-trip link too.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]");
      if (a?.getAttribute("href")?.endsWith(PLAN_HASH)) { e.preventDefault(); open(); }
    };
    window.addEventListener("open-custom-trip", onEvent);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick, true);
    onHash();
    return () => {
      window.removeEventListener("open-custom-trip", onEvent); window.removeEventListener("hashchange", onHash); document.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <>
      {slow && <p role="status" className="fixed inset-x-0 bottom-28 z-50 mx-auto w-fit rounded-full bg-ink px-5 py-3 text-sm font-extrabold text-white shadow-xl">Opening the trip planner…</p>}
      {Form && ask && <Form ask={ask} {...props} whatsapp={abroad ? INTL_WHATSAPP : props.whatsapp} />}
    </>
  );
}
