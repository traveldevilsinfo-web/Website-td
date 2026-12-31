import { track } from "@vercel/analytics";

/** Pages where nothing is measured: they show, or carry in the address, a person's own details. */
export const PRIVATE = /^\/(ops|admin|booking|account|login|stay)(\/|$)/;

export type TrackEvent = "enquiry_sent" | "whatsapp_tap" | "call_tap" | "pdf_download" | "booking_started" | "guide_opened";

declare global { interface Window { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] } }

/** The event name and the page it happened on. Never add names, phones, emails or form answers here. */
export function trackEvent(name: TrackEvent) {
  const page = location.pathname;
  if (PRIVATE.test(page)) return;
  track(name, { page });
  window.gtag?.("event", name, { page });
}

/** Which event a tapped link stands for, if any. */
export function linkEvent(href: string, origin: string): TrackEvent | null {
  if (href.startsWith("tel:")) return "call_tap";
  if (/^https:\/\/wa\.me\/\d/.test(href)) return "whatsapp_tap"; // wa.me/?text= is a share button, not a chat with us
  let u: URL;
  try { u = new URL(href); } catch { return null; }
  if (/\.pdf$/i.test(u.pathname)) return "pdf_download";
  return u.origin === origin && u.pathname.startsWith("/booking/") ? "booking_started" : null;
}

/** Page address for Google Analytics: campaign tags stay, everything else in the query (a typed search, say) is dropped. */
export function cleanUrl(href: string) {
  const u = new URL(href);
  for (const k of [...u.searchParams.keys()]) if (!/^(utm_\w+|gclid|gbraid|wbraid)$/.test(k)) u.searchParams.delete(k);
  u.hash = "";
  return u.href;
}
