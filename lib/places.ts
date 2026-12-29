import type { TripCardData } from "./queries";
import { byDuration } from "./format";
import { PLACE_GUIDES } from "./place-guides";

/** The designed thumbnail (text-free) first, else a plain trip photo; a cover with a title printed on it reads badly small. */
export const tripPhoto = (t: { coverImage: string | null; gallery: string[] }) => {
  const all = [t.coverImage, ...t.gallery];
  return all.find((u) => u?.startsWith("/uploads/thumbnails/")) ?? all.find((u) => u?.startsWith("/uploads/2026/"));
};

type Placed = Pick<TripCardData, "title" | "destinationName" | "tags" | "durationNights" | "durationDays" | "basePrice" | "salePrice">;

/** A place is any trip's first tag. Its trips are the ones naming it in the title, destination or tags, shortest first. */
export const placeTags = (trips: Placed[]) => [...new Set(trips.map((t) => t.tags[0]).filter(Boolean))];
export function placeTrips<T extends Placed>(trips: T[], tag: string): T[] {
  const q = tag.replace(/-/g, " ");
  return trips.filter((t) => t.title.toLowerCase().includes(q) || t.destinationName?.toLowerCase().includes(q) || t.tags.includes(tag) || t.tags.includes(q)).sort(byDuration);
}

/** /destinations/{tag} for a place with 2+ trips. A place with a written guide keeps its page while it has any trip. */
export function getPlace<T extends Placed>(trips: T[], tag: string) {
  if (!placeTags(trips).includes(tag)) return null;
  const list = placeTrips(trips, tag), guide = PLACE_GUIDES[tag] ?? null;
  return list.length >= (guide ? 1 : 2) ? { tag, trips: list, own: list.filter((t) => t.tags[0] === tag), guide } : null;
}
