"use server";

import { isPrivate } from "@/lib/international";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db, t } from "@/lib/db";
import { alertNewLead } from "@/lib/alerts";
import { durationLabel, placeName, tripHref } from "@/lib/format";
import { normalizePhone } from "@/lib/lead";
import { buildDeck, LAST_ROUND, LIVES, rewardFor, TIERS, type PoolTrip } from "@/lib/postcard";
import { getTrips } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

const COOKIE = "td_player";
const COUPON_DAYS = 30;
const MIN_BOOKING = 5000;

/** Everything the browser may know. The answer to the current postcard isn't in it. */
export type GameView = {
  id: string; name: string; step: number; cleared: number; lives: number; over: boolean; reward: number;
  tiers: { round: number; amount: number }[];
  card: { options: string[]; state: string | null; length: string; via: string | null } | null;
  coupon: string | null; passport: string[];
};
type Game = typeof t.games.$inferSelect;

const indiaDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const player = async () => (await cookies()).get(COOKIE)?.value ?? null;

async function passportOf(playerId: string) {
  const rows = await db.select({ stamps: t.games.stamps }).from(t.games).where(eq(t.games.playerId, playerId));
  return [...new Set(rows.flatMap((r) => r.stamps))];
}

async function view(g: Game): Promise<GameView> {
  const [{ game }, passport] = await Promise.all([getSettings(), passportOf(g.playerId)]);
  const over = !!g.couponCode || g.lives <= 0 || g.cleared >= LAST_ROUND || g.step >= g.deck.length;
  const c = g.deck[g.step];
  const amounts = [game.r3, game.r5, game.r10];
  return {
    id: g.id, name: g.name, step: g.step, cleared: g.cleared, lives: g.lives, over,
    reward: g.couponCode ? Number(g.couponCode.match(/\d+/)![0]) : rewardFor(g.cleared, game), // a claimed coupon keeps its amount if the admin changes the rewards
    tiers: TIERS.map((round, i) => ({ round, amount: amounts[i] })).filter((x) => x.amount > 0),
    card: over || !c ? null : { options: c.options, state: c.state, length: c.length, via: c.via },
    coupon: g.couponCode, passport,
  };
}

/** Today's game for this visitor, if they've started one. */
export async function todaysGame(): Promise<GameView | null> {
  const id = await player();
  if (!id) return null;
  const [g] = await db.select().from(t.games).where(and(eq(t.games.playerId, id), eq(t.games.day, indiaDay())));
  return g ? view(g) : null;
}

// ponytail: one game a day per browser; clearing cookies gives another. What costs money is capped by the one-coupon-per-number rule.
export async function startGame(rawName: string): Promise<GameView | { error: string }> {
  const name = String(rawName).trim().slice(0, 40);
  if (name.length < 2) return { error: "Type your name to get a boarding pass." };
  const { game } = await getSettings();
  if (!game.enabled) return { error: "The game is closed right now." };

  let playerId = await player();
  if (!playerId) {
    playerId = randomBytes(16).toString("hex");
    (await cookies()).set(COOKIE, playerId, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 365 * 86400 });
  }
  const [trips, passport] = await Promise.all([getTrips({}), passportOf(playerId)]);
  const pool = trips.filter((x) => !isPrivate(x)).flatMap((x): PoolTrip[] => {
    const tag = x.tags[0], image = x.coverImage;
    // phone-camera uploads are group selfies: no clue to the place, and not ours to turn into a quiz
    if (!tag || !image?.startsWith("/uploads/") || image.includes("/img-")) return [];
    const label = placeName(tag);
    const known = `${x.title} ${x.destinationName ?? ""}`.toLowerCase();
    const place = label.toLowerCase().split(" ").some((w) => known.includes(w)) ? label : x.title.split(/[,&:(]/)[0].trim(); // the Chitkul trip is tagged "shimla"
    return [{ place, tag, tags: x.tags, state: x.destinationName, title: x.title.replace(/\s*\(\d+N\/\d+D\)$/, ""), href: tripHref(x), image, length: durationLabel(x.durationDays, x.durationNights) }];
  });
  const deck = buildDeck(pool, new Set(passport), placeName);
  if (deck.length < LAST_ROUND + LIVES - 1) return { error: "No postcards today. Please try again tomorrow." };
  await db.insert(t.games).values({ id: randomBytes(12).toString("hex"), playerId, day: indiaDay(), name, deck }).onConflictDoNothing();
  const [g] = await db.select().from(t.games).where(and(eq(t.games.playerId, playerId), eq(t.games.day, indiaDay())));
  return view(g);
}

export type GuessResult = { correct: boolean; place: string; title: string; href: string; game: GameView };

export async function guess(id: string, step: number, choice: string): Promise<GuessResult | { error: string }> {
  const playerId = await player();
  const [g] = playerId ? await db.select().from(t.games).where(and(eq(t.games.id, String(id)), eq(t.games.playerId, playerId))) : [];
  const card = g?.deck[g.step];
  if (!g || !card || g.step !== step || g.couponCode || g.lives <= 0 || g.cleared >= LAST_ROUND) return { error: "That postcard is already stamped. Close the game and open it again." };
  const correct = choice === card.place;
  // The step in the WHERE means a postcard can be answered once, however many guesses arrive together.
  const [next] = await db.update(t.games).set({
    step: step + 1,
    ...(correct ? { cleared: g.cleared + 1, stamps: [...g.stamps, card.place] } : { lives: g.lives - 1 }),
  }).where(and(eq(t.games.id, g.id), eq(t.games.step, step), isNull(t.games.couponCode))).returning();
  if (!next) return { error: "That postcard is already stamped. Close the game and open it again." };
  return { correct, place: card.place, title: card.title, href: card.href, game: await view(next) };
}

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const couponCode = (value: number) => `POST${value}-${[...randomBytes(7)].map((b) => ALPHABET[b % 32]).join("")}`;

export async function claimCoupon(id: string, rawPhone: string, optIn: boolean, path: string): Promise<GameView | { error: string }> {
  const phone = normalizePhone(String(rawPhone));
  if (!phone) return { error: "Please enter a valid 10-digit mobile number." };
  const playerId = await player();
  const [g] = playerId ? await db.select().from(t.games).where(and(eq(t.games.id, String(id)), eq(t.games.playerId, playerId))) : [];
  if (!g) return { error: "We couldn't find your game. Close it and open it again." };
  if (g.couponCode) return view(g);
  const value = rewardFor(g.cleared, (await getSettings()).game);
  if (!value) return { error: "Clear 3 rounds to win a coupon." };

  const code = couponCode(value);
  const sourcePath = `${String(path).slice(0, 200)} · mystery postcard`;
  const category = `Mystery Postcard: ₹${value} off, code ${code}`;
  try {
    const done = await db.transaction(async (tx) => {
      const [row] = await tx.update(t.games).set({ phone, couponCode: code })
        .where(and(eq(t.games.id, g.id), eq(t.games.cleared, g.cleared), isNull(t.games.couponCode))).returning();
      if (!row) return null;
      await tx.insert(t.coupons).values({
        code, type: "flat", value, minAmount: MIN_BOOKING, usageLimit: 1, endsAt: sql`now() + make_interval(days => ${COUPON_DAYS})`,
        description: `Mystery Postcard · ${g.name} · ${g.cleared} rounds`,
      });
      await tx.insert(t.leads).values({ kind: "game", name: g.name, phone, category, marketingOptIn: !!optIn, sourcePath });
      return row;
    });
    if (!done) return { error: "Your game moved on. Close it and open it again." };
    await alertNewLead({ kind: "game", name: g.name, phone, sourcePath, summary: `${category} (${g.cleared} rounds)${optIn ? "" : " · Opted out of offers"}` });
    return view(done);
  } catch (e) {
    const cause = (e as { cause?: { code?: string } }).cause;
    if (cause?.code === "23505") return { error: "This number has already claimed a Mystery Postcard coupon." };
    console.error("Postcard claim failed", e);
    return { error: "Something went wrong. Please try again, or WhatsApp us." };
  }
}
