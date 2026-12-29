/**
 * When each seasonal trip runs, shown on its page and card while it has no open dates.
 * Months come from the trip's own page. `to` is the last month (1-12), used to say which year's dates to ask for.
 */
type Season = { months: string; to: number; note?: string };

const SEASONS: Record<string, Season> = {
  kedarnath: { months: "from May", to: 11, note: "Kedarnath Temple is shut for winter. The 2027 opening date isn't announced yet; early to mid May is expected." },
  "badrinath-mana-village": { months: "from May", to: 11, note: "Badrinath Temple is shut for winter. The 2027 opening date isn't announced yet; early to mid May is expected." },
  "madhyamaheshwar-trek": { months: "April to July", to: 7 },
  "hampta-pass-trek": { months: "May to September", to: 9 },
  "rupin-pass-trek": { months: "May to September", to: 9 },
  "kuari-pass-trek": { months: "May to September", to: 9 },
  "sar-pass-trek": { months: "April to June", to: 6 },
  "valley-of-flowers-trek": { months: "June to September", to: 9 },
  "leh-to-leh-turtuk-5n6d": { months: "from April", to: 11 },
  "leh-to-leh-turtuk-6n7d": { months: "from April", to: 11 },
  "leh-to-leh-umling-la-7n8d": { months: "April to early November", to: 11 },
  "manali-leh-manali-9n10d": { months: "late May to early October", to: 10 },
  "manali-leh-srinagar-turtuk-9n10d": { months: "June to September", to: 9 },
  "manali-leh-srinagar-umling-la-12n13d": { months: "June to early October", to: 10 },
  "manali-zanskar-leh-umling-la-11n12d": { months: "late May to early October", to: 10 },
  "srinagar-leh-manali-turtuk-10n11d": { months: "June to September", to: 9 },
};

/** "Season: May to September" + the year to ask about. Trips with no known season just get the year-free line. */
export function seasonLine(slug: string, now = new Date()) {
  const s = SEASONS[slug];
  if (!s) return { months: null, season: null, ask: "Ask for the next dates", note: null };
  const year = now.getUTCMonth() + 1 >= s.to ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  return { months: s.months, season: `Season: ${s.months}`, ask: `Ask for ${year} dates`, note: s.note ?? null };
}

/** Warnings for trips that do run in winter but with something closed. `until` is the last day it shows. */
const NOTICES: Record<string, { until: string; text: string }> = {
  "harsil-valley-gartang-gali": {
    until: "2027-03-31",
    text: "Winter closures: Gangotri Temple is shut for the season, and Gangotri National Park, including the Gartang Gali trail, is closed till 31 March. Please ask us for the winter plan before you book.",
  },
};
export const tripNotice = (slug: string, today = new Date().toISOString().slice(0, 10)) => {
  const n = NOTICES[slug];
  return n && today <= n.until ? n.text : null;
};
