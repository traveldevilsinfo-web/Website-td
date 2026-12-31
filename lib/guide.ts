import { INTL_WHATSAPP, isIntlPath } from "./site";

/** Buttons in the mascot's guide, and the WhatsApp message each one starts. */
const CHAT = {
  home: "Hi Travel Devils, I'd like to plan a trip!",
  find: "Hi Travel Devils, please help me find a trip.",
  friday: "Hi Travel Devils, I'd like to know about the trips leaving this Friday.",
  abroad: "Hi Travel Devils, I'd like to plan a trip abroad.",
  booking: "Hi Travel Devils, I need help with my booking.",
  questions: "Hi Travel Devils, I have a question.",
};
export type GuideTopic = keyof typeof CHAT;

/** WhatsApp chat about a topic. Trips abroad go to the international number. */
export const guideChat = (topic: GuideTopic, path: string, number: string) =>
  `https://wa.me/${topic === "abroad" || isIntlPath(path) ? INTL_WHATSAPP : number}?text=${encodeURIComponent(CHAT[topic])}`;

/** The home page FAQs, without the ones about group or batch size. */
export const guideFaqs = <T extends { q: string; a: string }>(faqs: T[]) => faqs.filter((f) => !/\b(group|batch) size/i.test(`${f.q} ${f.a}`));
