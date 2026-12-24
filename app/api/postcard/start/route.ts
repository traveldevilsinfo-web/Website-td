import { startGame } from "@/app/game-actions";

/** Starting a game sets the player cookie. Called as a server action, that makes Next re-render the whole page
 *  before it answers (10+ seconds on the live homepage), so the start goes through this plain request instead. */
export async function POST(req: Request) {
  const { name } = await req.json().catch(() => ({ name: "" }));
  return Response.json(await startGame(name ?? ""));
}
