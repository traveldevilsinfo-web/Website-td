"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cleanUrl, linkEvent, PRIVATE, trackEvent } from "@/lib/track";

const GA = process.env.NEXT_PUBLIC_GA_ID;

/** Counts taps on WhatsApp, phone, PDF and Book links, and loads Google Analytics when NEXT_PUBLIC_GA_ID is set. */
export function Tracking() {
  const path = usePathname();
  const off = PRIVATE.test(path);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!a) return;
      const name = linkEvent(a.href, location.origin);
      if (name) trackEvent(name);
      // Switch Google off before a private page opens, not after. A Book link reloads the page, so its event is left to send.
      if (GA && name !== "booking_started" && a.origin === location.origin && PRIVATE.test(a.pathname) && a.target !== "_blank") (window as unknown as Record<string, unknown>)[`ga-disable-${GA}`] = true;
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!GA) return;
    (window as unknown as Record<string, unknown>)[`ga-disable-${GA}`] = off;
    if (off) return;
    if (!window.gtag) {
      window.dataLayer = window.dataLayer ?? [];
      // Google's own snippet: it reads the `arguments` object, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.gtag = function () { window.dataLayer!.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", GA, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    }
    // The new page's title lands just after the address changes.
    const t = setTimeout(() => {
      const from = document.referrer && new URL(document.referrer).origin !== location.origin ? document.referrer : "";
      window.gtag?.("set", { page_location: cleanUrl(location.href), page_referrer: from });
      window.gtag?.("event", "page_view", { page_title: document.title });
    }, 300);
    return () => clearTimeout(t);
  }, [path, off]);

  return GA && !off ? <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" /> : null;
}
