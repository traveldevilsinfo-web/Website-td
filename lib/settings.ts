import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, t } from "./db";
import type { Fares } from "./flights";
import { defaultSettings, type SiteSettings } from "./site";

export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const [row] = await db.select().from(t.settings).where(eq(t.settings.key, "site"));
    const v = (row?.value ?? {}) as Partial<SiteSettings> & { announcement?: { text: string; href: string } | null };
    // Older saves stored a single `announcement`; show it as a one-message top bar until re-saved.
    if (!v.topBar && v.announcement?.text) v.topBar = { ...defaultSettings.topBar, enabled: true, messages: [v.announcement] };
    return { ...defaultSettings, ...v, topBar: { ...defaultSettings.topBar, ...v.topBar }, popup: { ...defaultSettings.popup, ...v.popup }, game: { ...defaultSettings.game, ...v.game },
      // empty hero texts fall back to the defaults
      hero: { ...defaultSettings.hero, ...Object.fromEntries(Object.entries(v.hero ?? {}).filter(([, x]) => x)) } };
  } catch (e) {
    console.error("settings read failed, using defaults", e);
    return defaultSettings;
  }
});

/** Flight fares typed in Admin > Flight prices, kept in their own row so saving Settings can't touch them. */
export const getFares = cache(async (): Promise<Fares> => {
  try {
    const [row] = await db.select().from(t.settings).where(eq(t.settings.key, "flights"));
    return (row?.value ?? {}) as Fares;
  } catch (e) {
    console.error("flight fares read failed, showing none", e);
    return {};
  }
});
