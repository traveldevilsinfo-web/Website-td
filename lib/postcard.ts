// Mystery Postcard rules. Pure, shared by the server actions and the checks.
import type { Postcard } from "@/db/schema";

export const TIERS = [3, 5, 10] as const; // rounds cleared → reward (amounts in Admin → Settings)
export const LAST_ROUND = 10;
export const LIVES = 3;
export type GameRewards = { r3: number; r5: number; r10: number };

/** The best reward reached, not a sum. */
export const rewardFor = (cleared: number, g: GameRewards) => (cleared >= 10 ? g.r10 : cleared >= 5 ? g.r5 : cleared >= 3 ? g.r3 : 0);

export type PoolTrip = { place: string; tag: string; tags: string[]; state: string | null; title: string; href: string; image: string; length: string };

const GENERIC = /^(\d+n\d+d|long|trek|spiritual|bike-trip|.*-trek)$/;
const words = (s: string) => s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2);

function shuffle<T>(a: T[], rand: () => number) {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** Enough postcards for a whole game (10 right + 2 wrong), one per place, places without a stamp yet first. From the fifth
 *  card the wrong options come from the same state. A wrong option is never a stop on the trip in the photo. */
export function buildDeck(pool: PoolTrip[], seen: Set<string>, label: (tag: string) => string, rand: () => number = Math.random): Postcard[] {
  const mixed = shuffle(pool, rand);
  const places = mixed.filter((t, i) => mixed.findIndex((o) => o.place === t.place) === i);
  const order = [...places.filter((t) => !seen.has(t.place)), ...places.filter((t) => seen.has(t.place))].slice(0, LAST_ROUND + LIVES - 1);
  return order.map((t, i) => {
    const via = t.tags.find((x) => x !== t.tag && !GENERIC.test(x) && !words(x).some((w) => words(t.place).includes(w))) ?? null;
    const route = new Set([...words(t.title), ...t.tags.flatMap(words)]);
    const fair = places.filter((o) => o.place !== t.place && !words(o.place).some((w) => route.has(w)) && !(via && pool.some((p) => p.place === o.place && p.tags.includes(via))));
    const near = (o: PoolTrip) => (o.state === t.state) === i >= 4;
    const wrong = shuffle(fair, rand).sort((a, b) => Number(near(b)) - Number(near(a))).slice(0, 3).map((o) => o.place);
    return { place: t.place, options: shuffle([t.place, ...wrong], rand), image: t.image, title: t.title, href: t.href, state: i < 4 ? t.state : null, length: t.length, via: via && label(via) };
  });
}
