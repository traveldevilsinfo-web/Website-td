import alts from "@/content/photo-alt.json";

/** What a trip photo shows, written by looking at each one. A photo added later uses the trip's name until it is described. */
export const photoAlt = (src: string, fallback: string) => (alts as Record<string, string>)[src.replace(/^\/uploads\//, "")] ?? fallback;
