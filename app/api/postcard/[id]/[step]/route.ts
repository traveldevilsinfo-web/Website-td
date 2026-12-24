import { eq } from "drizzle-orm";
import { db, t } from "@/lib/db";

/** A game's photo under a neutral address: the real file name ("kedarnath.jpg") would give the answer away. */
export async function GET(req: Request, ctx: RouteContext<"/api/postcard/[id]/[step]">) {
  const { id, step } = await ctx.params;
  const [g] = await db.select({ deck: t.games.deck, step: t.games.step }).from(t.games).where(eq(t.games.id, id));
  const n = Number(step);
  const card = g && Number.isInteger(n) && n >= 0 && n <= g.step ? g.deck[n] : null;
  if (!card) return new Response("Not found", { status: 404 });
  const res = await fetch(new URL(`/_next/image?url=${encodeURIComponent(card.image)}&w=828&q=70`, req.url), { headers: { accept: "image/webp" }, cache: "no-store" });
  if (!res.ok || !res.body) return new Response("Not found", { status: 502 });
  return new Response(res.body, { headers: { "Content-Type": res.headers.get("content-type") ?? "image/webp", "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" } });
}
