"use server";

import { and, eq } from "drizzle-orm";
import { db, t } from "@/lib/db";
import { collegeSchema, corporateSchema, customTripSchema, parseLead, waitlistSchema } from "@/lib/lead";
import { alertNewLead } from "@/lib/alerts";

export type LeadState = { ok: boolean; message: string };

// ponytail: no rate limiting beyond the honeypot. Add IP throttling if spam shows up.
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  if (formData.get("company")) return { ok: true, message: "Thanks! We'll call you shortly." }; // honeypot

  const parsed = parseLead(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error };

  try {
    await db.insert(t.leads).values(parsed.lead);
  } catch (e) {
    console.error("Lead insert failed", e, parsed.lead);
    return { ok: false, message: "Something went wrong. Please call or WhatsApp us." };
  }
  const l = parsed.lead;
  await alertNewLead({ kind: "enquiry", name: l.name, phone: l.phone, email: l.email, destination: l.destination, sourcePath: l.sourcePath,
    summary: [l.category, l.travelMonth && `Month: ${l.travelMonth}`, l.budget && `Budget: ${l.budget}`].filter(Boolean).join(" · ") });
  return { ok: true, message: "Thanks! Our travel expert will call you shortly." };
}

export type CustomTripResult = { ok: true; ref: number } | { ok: false; message: string; field?: string };

/** "Plan my trip" questionnaire → a lead of kind custom_trip with every answer in `details`. */
export async function submitCustomTrip(input: unknown, honeypot = ""): Promise<CustomTripResult> {
  if (honeypot) return { ok: true, ref: 0 };
  const p = customTripSchema.safeParse(input);
  if (!p.success) {
    const i = p.error.issues[0];
    return { ok: false, message: i?.message ?? "Please check the form.", field: String(i?.path[0] ?? "") };
  }
  const v = p.data;
  if (v.departure < new Date().toISOString().slice(0, 10)) return { ok: false, message: "Pick a departure date in the future.", field: "departure" };
  try {
    const [row] = await db.insert(t.leads).values({
      kind: "custom_trip", name: v.name, phone: v.phone, email: v.email, destination: v.destination,
      category: "Customised trip", travelMonth: v.departure.slice(0, 7), marketingOptIn: v.optIn, sourcePath: v.sourcePath || null,
      details: { nights: v.nights, pax: v.pax, rooms: v.rooms, hotel: v.hotel, departure: v.departure, checkIn: v.checkIn, checkOut: v.checkOut, remarks: v.remarks },
    }).returning({ id: t.leads.id });
    await alertNewLead({ kind: "custom_trip", name: v.name, phone: v.phone, email: v.email, destination: v.destination, sourcePath: v.sourcePath,
      summary: `${v.nights} nights · ${v.pax} travellers · ${v.rooms} room${v.rooms === 1 ? "" : "s"} · ${v.hotel} · departs ${v.departure}${v.remarks ? `\nRemarks: ${v.remarks}` : ""}` });
    return { ok: true, ref: row.id };
  } catch (e) {
    console.error("Custom trip insert failed", e);
    return { ok: false, message: "Something went wrong. Please WhatsApp or call us." };
  }
}

export type WaitlistResult = { ok: true } | { ok: false; message: string; field?: string };

/** International Packages waitlist → a lead of kind "waitlist". Joining twice with one number updates the same row. */
export async function joinWaitlist(input: unknown, honeypot = ""): Promise<WaitlistResult> {
  if (honeypot) return { ok: true };
  const p = waitlistSchema.safeParse(input);
  if (!p.success) {
    const i = p.error.issues[0];
    return { ok: false, message: i?.message ?? "Please check the form.", field: String(i?.path[0] ?? "") };
  }
  const v = p.data;
  const values = {
    kind: "waitlist", name: v.name, phone: v.phone, email: v.email || null, category: "International waitlist",
    destination: v.destinations.join(", ") || null, travelMonth: v.month || null, marketingOptIn: v.optIn, sourcePath: v.sourcePath || null,
    details: { destinations: v.destinations, travellers: v.travellers || null, month: v.month },
  };
  try {
    const [old] = await db.select({ id: t.leads.id }).from(t.leads).where(and(eq(t.leads.kind, "waitlist"), eq(t.leads.phone, v.phone))).limit(1);
    if (old) {
      await db.update(t.leads).set(values).where(eq(t.leads.id, old.id));
      return { ok: true };
    }
    await db.insert(t.leads).values(values);
  } catch (e) {
    console.error("Waitlist insert failed", e);
    return { ok: false, message: "Something went wrong. Please WhatsApp or call us." };
  }
  await alertNewLead({ kind: "waitlist", name: v.name, phone: v.phone, email: v.email || null, destination: v.destinations.join(", ") || null, sourcePath: v.sourcePath,
    summary: [v.month && `Month: ${v.month}`, v.travellers && `${v.travellers} traveller${v.travellers === 1 ? "" : "s"}`, !v.optIn && "Opted out of offers"].filter(Boolean).join(" · ") });
  return { ok: true };
}

export type CorporateResult = { ok: true; ref: number } | { ok: false; message: string; field?: string };

/** Corporate enquiry → a lead of kind "corporate" with the brief in `details`. */
export async function submitCorporate(input: unknown, honeypot = ""): Promise<CorporateResult> {
  if (honeypot) return { ok: true, ref: 0 };
  const p = corporateSchema.safeParse(input);
  if (!p.success) {
    const i = p.error.issues[0];
    return { ok: false, message: i?.message ?? "Please check the form.", field: String(i?.path[0] ?? "") };
  }
  const v = p.data;
  try {
    const [row] = await db.insert(t.leads).values({
      kind: "corporate", name: v.name, phone: v.phone, email: v.email, destination: v.destination || null,
      category: "Corporate", travelMonth: v.month || null, budget: null, marketingOptIn: v.optIn, sourcePath: v.sourcePath || null,
      details: { company: v.company, teamSize: v.teamSize, tripType: v.tripType, duration: v.duration, month: v.month, budget: v.budget, remarks: v.remarks },
    }).returning({ id: t.leads.id });
    await alertNewLead({ kind: "corporate", name: v.name, phone: v.phone, email: v.email, destination: v.destination, sourcePath: v.sourcePath,
      summary: `${v.company} · ${v.teamSize} people · ${v.tripType} · ${v.duration}${v.month ? ` · ${v.month}` : ""} · budget ${v.budget}${v.remarks ? `\nNotes: ${v.remarks}` : ""}` });
    return { ok: true, ref: row.id };
  } catch (e) {
    console.error("Corporate enquiry insert failed", e);
    return { ok: false, message: "Something went wrong. Please WhatsApp or call us." };
  }
}

/** College enquiry → a lead of kind "college" with the brief in `details`. */
export async function submitCollege(input: unknown, honeypot = ""): Promise<CorporateResult> {
  if (honeypot) return { ok: true, ref: 0 };
  const p = collegeSchema.safeParse(input);
  if (!p.success) {
    const i = p.error.issues[0];
    return { ok: false, message: i?.message ?? "Please check the form.", field: String(i?.path[0] ?? "") };
  }
  const v = p.data;
  try {
    const [row] = await db.insert(t.leads).values({
      kind: "college", name: v.name, phone: v.phone, email: v.email, destination: v.destination || null,
      category: "College", travelMonth: v.month || null, budget: null, marketingOptIn: v.optIn, sourcePath: v.sourcePath || null,
      details: { college: v.college, students: v.students, tripType: v.tripType, duration: v.duration, month: v.month, budget: v.budget, remarks: v.remarks },
    }).returning({ id: t.leads.id });
    await alertNewLead({ kind: "college", name: v.name, phone: v.phone, email: v.email, destination: v.destination, sourcePath: v.sourcePath,
      summary: `${v.college} · ${v.students} students · ${v.tripType} · ${v.duration}${v.month ? ` · ${v.month}` : ""} · budget ${v.budget}${v.remarks ? `\nNotes: ${v.remarks}` : ""}` });
    return { ok: true, ref: row.id };
  } catch (e) {
    console.error("College enquiry insert failed", e);
    return { ok: false, message: "Something went wrong. Please WhatsApp or call us." };
  }
}
