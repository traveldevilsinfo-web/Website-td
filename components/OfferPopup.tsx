"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/site";
import type { OfferForm } from "./OfferForm";

const KEY = "td-offer-popup";
const DELAY_MS = 6000;
const DAY = 864e5;
// Checkout and account pages stay uninterrupted.
export const SKIP = /^\/(booking|login|account)/;

type Props = Pick<SiteSettings["popup"], "image" | "title" | "text" | "code">;

/** Remembers a closed/submitted offer. A new banner, title, text or code counts as a new offer. */
function snooze(version: string, days: number) {
  try { localStorage.setItem(KEY, JSON.stringify({ v: version, until: Date.now() + days * DAY })); } catch {}
}
function snoozed(version: string) {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return s?.v === version && s.until > Date.now();
  } catch { return false; }
}

/** Shows the sale offer once per visitor, a few seconds after they arrive. The offer is downloaded only then. */
export function OfferPopup(props: Props) {
  const pathname = usePathname();
  const [Form, setForm] = useState<typeof OfferForm | null>(null);
  const version = [props.image, props.title, props.text, props.code].join("|");

  useEffect(() => {
    if (SKIP.test(pathname) || snoozed(version)) return;
    let live = true;
    const t = setTimeout(async () => {
      // don't stack on top of a dialog the visitor opened themselves
      const busy = () => !live || !!document.querySelector("dialog[open]") || snoozed(version);
      if (busy()) return;
      const m = await import("./OfferForm").catch(() => null);
      if (!m || busy()) return;
      setForm(() => m.OfferForm);
      snooze(version, 3); // seen = don't show again for 3 days, even if they just navigate away
    }, DELAY_MS);
    return () => { live = false; clearTimeout(t); };
  }, [pathname, version]);

  return Form && <Form {...props} onSent={() => snooze(version, 365)} />;
}
