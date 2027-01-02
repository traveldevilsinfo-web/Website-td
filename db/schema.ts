import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean, date, index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, uniqueIndex,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

export const statusEnum = pgEnum("status", ["draft", "published"]);
export const roleEnum = pgEnum("role", ["admin", "editor"]);
export const regionEnum = pgEnum("region", ["india", "international"]);
export const batchStatusEnum = pgEnum("batch_status", ["available", "filling_fast", "sold_out", "closed"]);

export type Seo = { title?: string; description?: string; ogImage?: string };
export type Faq = { q: string; a: string };

// ------------------------------------------------------------------ auth

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("editor"),
  ...timestamps,
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(), // sha256 of the cookie token
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

// ------------------------------------------------------------------ taxonomy

/** Trip types: backpacking-trips, treks, biking-trips, weekend-getaways, tour-packages ... (first URL segment) */
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  intro: text("intro"),
  content: text("content"), // markdown SEO block at bottom of listing
  heroImage: text("hero_image"),
  faqs: jsonb("faqs").$type<Faq[]>().notNull().default([]),
  seo: jsonb("seo").$type<Seo>().notNull().default({}),
  sort: integer("sort").notNull().default(0),
  ageLimit: text("age_limit"), // e.g. "18–40"; shown in the trip-wise age table
  thingsToPack: text("things_to_pack").array().notNull().default([]), // default packing list for trips in this category
  ...timestamps,
});

/** States / countries / cities. region + slug form the URL: /{category}/{region}/{slug} */
export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  region: regionEnum("region").notNull().default("india"),
  intro: text("intro"),
  content: text("content"),
  heroImage: text("hero_image"),
  faqs: jsonb("faqs").$type<Faq[]>().notNull().default([]),
  seo: jsonb("seo").$type<Seo>().notNull().default({}),
  ...timestamps,
});

// ------------------------------------------------------------------ trips

export type ItineraryDay = { title: string; content: string; meals?: string; stay?: string; distance?: string };
/** One travel mode / package (e.g. "Tempo Traveller", "RE Himalayan") with its occupancy tiers. `route` = TripRoute.name ("" = all routes). */
/** `from`/`to` (YYYY-MM-DD): a date-bound group (e.g. Christmas & New Year) that replaces the undated groups for batches starting in that window. */
/** saleUntil: last day (IST) of the sale prices; the morning cron then clears them. Lives in the jsonb, so no migration. */
export type PricingOption = { name: string; route?: string; from?: string; to?: string; saleUntil?: string; tiers: { label: string; price: number; salePrice?: number | null }[] };
/** Pickup & drop variant (JW "Delhi → Delhi · Change"). Batches and prices can be tied to one. */
export type TripRoute = { name: string; from: string; to: string; reporting?: string; departTime?: string; returnTime?: string };
export type TrekSpecs = { altitude?: string; difficulty?: string; length?: string; baseCamp?: string; bestTime?: string };

export const trips = pgTable(
  "trips",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    status: statusEnum("status").notNull().default("draft"),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    destinationId: integer("destination_id").references(() => destinations.id, { onDelete: "set null" }),
    tags: text("tags").array().notNull().default([]), // all-girls, honeymoon, new-launch, best-seller, weekend ...
    durationDays: integer("duration_days").notNull().default(1),
    durationNights: integer("duration_nights").notNull().default(0),
    startLocation: text("start_location"),
    endLocation: text("end_location"),
    reportingPoint: text("reporting_point"),
    basePrice: integer("base_price"), // "starting from", INR
    salePrice: integer("sale_price"),
    bookingAmount: integer("booking_amount"),
    coverImage: text("cover_image"),
    gallery: text("gallery").array().notNull().default([]),
    overview: text("overview"), // markdown
    highlights: text("highlights").array().notNull().default([]),
    itinerary: jsonb("itinerary").$type<ItineraryDay[]>().notNull().default([]),
    pricing: jsonb("pricing").$type<PricingOption[]>().notNull().default([]),
    includes: text("includes").array().notNull().default([]),
    excludes: text("excludes").array().notNull().default([]),
    faqs: jsonb("faqs").$type<Faq[]>().notNull().default([]),
    trekSpecs: jsonb("trek_specs").$type<TrekSpecs>().notNull().default({}),
    ageLimit: text("age_limit"), // overrides the category's age limit
    routes: jsonb("routes").$type<TripRoute[]>().notNull().default([]),
    pickupPoints: text("pickup_points").array().notNull().default([]),
    thingsToCarry: text("things_to_carry").array().notNull().default([]),
    importantNotes: text("important_notes"), // markdown
    itineraryPdf: text("itinerary_pdf"), // "Get PDF" download on the trip page
    videoUrl: text("video_url"),
    cancellationPolicy: text("cancellation_policy"), // markdown; empty = site default
    content: text("content"), // extra SEO markdown under FAQs
    seo: jsonb("seo").$type<Seo>().notNull().default({}),
    featured: boolean("featured").notNull().default(false),
    sort: integer("sort").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("trips_category_idx").on(t.categoryId), index("trips_destination_idx").on(t.destinationId)],
);

export const tripBatches = pgTable(
  "trip_batches",
  {
    id: serial("id").primaryKey(),
    tripId: integer("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    seats: integer("seats").notNull().default(20),
    status: batchStatusEnum("status").notNull().default("available"),
    priceOverride: integer("price_override"),
    /** Special price per sharing option for this departure only, e.g. { "Quad Sharing": 5499 }. Beats every other price. */
    tierPrices: jsonb("tier_prices").$type<Record<string, number>>().notNull().default({}),
    /** Shown on the date, e.g. "Christmas" or "New Year". */
    label: text("label"),
    /** Extras this departure includes on top of the trip's usual inclusions, e.g. "New Year party", "DJ night". */
    inclusions: text("inclusions").array().notNull().default([]),
    route: text("route"), // TripRoute.name; null = every route
    note: text("note"),
    /** Back office only: who led it, and whether every cost is in yet. The website never reads these. */
    captainId: integer("captain_id").references((): AnyPgColumn => employees.id, { onDelete: "set null" }),
    costsClosedAt: timestamp("costs_closed_at", { withTimezone: true }),
  },
  (t) => [index("batches_trip_idx").on(t.tripId, t.startDate)],
);

// ------------------------------------------------------------------ content

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  status: statusEnum("status").notNull().default("draft"),
  excerpt: text("excerpt"),
  content: text("content").notNull().default(""), // markdown
  coverImage: text("cover_image"),
  category: text("category"),
  tags: text("tags").array().notNull().default([]),
  authorId: integer("author_id").references(() => users.id, { onDelete: "set null" }),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  seo: jsonb("seo").$type<Seo>().notNull().default({}),
  ...timestamps,
});

/** Static pages: about, policies, landing pages. */
export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  status: statusEnum("status").notNull().default("draft"),
  content: text("content").notNull().default(""),
  coverImage: text("cover_image"),
  seo: jsonb("seo").$type<Seo>().notNull().default({}),
  ...timestamps,
});

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  url: text("url").notNull().unique(),
  filename: text("filename").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  alt: text("alt"),
  createdAt: timestamps.createdAt,
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

// ------------------------------------------------------------------ CRM

/** Answers from the "Plan my trip" questionnaire (custom / personalised trips). */
export type CustomTripDetails = {
  nights: number; pax: number; rooms: number; hotel: "3 star" | "4 star" | "5 star";
  departure: string; checkIn: string; checkOut: string; remarks: string; // dates yyyy-mm-dd
};

/** International Packages waitlist (/international-trips): what they'd like, for the launch offer. */
export type WaitlistDetails = { destinations: string[]; travellers: number | null; month: string };

/** Answers from the corporate enquiry form on /corporate-trips. */
export type CorporateDetails = {
  company: string; teamSize: number; tripType: string; duration: string; month: string; budget: string; remarks: string;
};

/** Answers from the college enquiry form on /college-trips. */
export type CollegeDetails = {
  college: string; students: number; tripType: string; duration: string; month: string; budget: string; remarks: string;
};

export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    category: text("category"),
    destination: text("destination"),
    travelMonth: text("travel_month"),
    budget: text("budget"),
    marketingOptIn: boolean("marketing_opt_in").notNull().default(true),
    sourcePath: text("source_path"),
    status: text("status").notNull().default("new"), // new | contacted | converted | lost
    notes: text("notes"),
    kind: text("kind").notNull().default("enquiry"), // enquiry | custom_trip (trip planner) | corporate (corporate enquiry) | college (college enquiry) | waitlist (international)
    details: jsonb("details").$type<CustomTripDetails | CorporateDetails | CollegeDetails | WaitlistDetails>(),
    createdAt: timestamps.createdAt,
  },
  (t) => [index("leads_created_idx").on(t.createdAt)],
);

// ------------------------------------------------------------------ customers & bookings

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull().unique(), // 10-digit Indian mobile
  name: text("name"),
  email: text("email").unique(), // lowercased; the login id
  passwordHash: text("password_hash"),
  failedLogins: integer("failed_logins").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  createdAt: timestamps.createdAt,
});

export const customerSessions = pgTable("customer_sessions", {
  id: text("id").primaryKey(), // sha256 of the cookie token
  customerId: integer("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});


export const couponTypeEnum = pgEnum("coupon_type", ["percent", "flat"]);
export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // stored uppercase
  description: text("description"),
  type: couponTypeEnum("type").notNull().default("flat"),
  value: integer("value").notNull(), // % or ₹ per booking
  maxDiscount: integer("max_discount"), // cap for % coupons
  minAmount: integer("min_amount"), // minimum booking subtotal
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  usageLimit: integer("usage_limit"),
  used: integer("used").notNull().default(0),
  active: boolean("active").notNull().default(true),
  ...timestamps,
});

export type BookingLine = { label: string; unitPrice: number; qty: number };
export type Traveller = { name: string; age: number; gender: string; phone?: string };
export const bookingStatusEnum = pgEnum("booking_status", ["pending", "confirmed", "cancelled", "needs_attention"]);

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull().unique(), // TD-7K2P9Q
    customerId: integer("customer_id").notNull().references(() => customers.id),
    tripId: integer("trip_id").notNull().references(() => trips.id),
    batchId: integer("batch_id").notNull().references(() => tripBatches.id),
    tripTitle: text("trip_title").notNull(), // snapshot: survives later trip edits
    route: text("route"),
    packageName: text("package_name"),
    lines: jsonb("lines").$type<BookingLine[]>().notNull(),
    travellers: jsonb("travellers").$type<Traveller[]>().notNull(),
    contactName: text("contact_name").notNull(),
    contactEmail: text("contact_email").notNull(),
    contactPhone: text("contact_phone").notNull(),
    pax: integer("pax").notNull(),
    subtotal: integer("subtotal").notNull(),
    discount: integer("discount").notNull().default(0),
    couponCode: text("coupon_code"),
    gstPercent: integer("gst_percent").notNull().default(0),
    gst: integer("gst").notNull().default(0),
    total: integer("total").notNull(),
    paid: integer("paid").notNull().default(0),
    status: bookingStatusEnum("status").notNull().default("pending"),
    seatsHeld: boolean("seats_held").notNull().default(false), // true once seats were deducted from the batch
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [index("bookings_customer_idx").on(t.customerId), index("bookings_created_idx").on(t.createdAt)],
);

export const paymentStatusEnum = pgEnum("payment_status", ["created", "paid", "failed"]);
export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    bookingId: integer("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(), // razorpay | offline | test
    orderId: text("order_id").unique(), // gateway order id
    paymentId: text("payment_id").unique(), // gateway payment id
    amount: integer("amount").notNull(), // ₹
    status: paymentStatusEnum("status").notNull().default("created"),
    note: text("note"),
    createdAt: timestamps.createdAt,
  },
  (t) => [index("payments_booking_idx").on(t.bookingId)],
);

// ------------------------------------------------------------------ ops (back office: TD + Finzo Stays)

export const businessEnum = pgEnum("business", ["td", "finzo"]);
export const opsRoleEnum = pgEnum("ops_role", ["owner", "manager", "staff"]);

/** Ops accounts: separate from the website's `users`. Owner sees both businesses; others only `businesses`. */
export const opsUsers = pgTable("ops_users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: opsRoleEnum("role").notNull().default("staff"),
  businesses: text("businesses").array().notNull().default([]),
  active: boolean("active").notNull().default(true),
  ...timestamps,
});

export const opsSessions = pgTable("ops_sessions", {
  id: text("id").primaryKey(), // sha256 of the cookie token
  userId: integer("user_id").notNull().references(() => opsUsers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
export const expenseStatusEnum = pgEnum("expense_status", ["needs_amount", "submitted", "approved", "rejected", "paid"]);
export const paidViaEnum = pgEnum("paid_via", ["cash", "upi", "bank", "card"]);

export const vendors = pgTable(
  "vendors",
  {
    id: serial("id").primaryKey(),
    business: businessEnum("business").notNull(),
    name: text("name").notNull(),
    kind: text("kind"), // hotel | driver | landlord | utility | shop | other
    phone: text("phone"),
    gstin: text("gstin"),
    payTo: text("pay_to"), // UPI id or bank details
    notes: text("notes"),
    active: boolean("active").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("vendors_business_idx").on(t.business)],
);

export const expenseCategories = pgTable(
  "expense_categories",
  {
    id: serial("id").primaryKey(),
    business: businessEnum("business").notNull(),
    name: text("name").notNull(),
    kind: text("kind").notNull().default("variable"), // fixed | variable | salary | inventory
    sort: integer("sort").notNull().default(0),
    active: boolean("active").notNull().default(true),
  },
  (t) => [uniqueIndex("expense_categories_business_name_idx").on(t.business, t.name)],
);

export const recurringExpenses = pgTable("recurring_expenses", {
  id: serial("id").primaryKey(),
  business: businessEnum("business").notNull(),
  name: text("name").notNull(),
  amount: integer("amount"), // null = variable bill (electricity): posted as needs_amount
  categoryId: integer("category_id").notNull().references(() => expenseCategories.id),
  vendorId: integer("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
  propertyId: integer("property_id").references((): AnyPgColumn => properties.id, { onDelete: "set null" }), // e.g. this flat's rent
  dayOfMonth: integer("day_of_month").notNull(), // 1-31; short months post on their last day
  paidVia: paidViaEnum("paid_via"),
  active: boolean("active").notNull().default(true),
  startMonth: text("start_month").notNull(), // YYYY-MM
  endMonth: text("end_month"),
  ...timestamps,
});

export const expenses = pgTable(
  "expenses",
  {
    id: serial("id").primaryKey(),
    business: businessEnum("business").notNull(),
    date: date("date").notNull(),
    amount: integer("amount").notNull().default(0), // ₹
    categoryId: integer("category_id").notNull().references(() => expenseCategories.id),
    vendorId: integer("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
    tripBatchId: integer("trip_batch_id").references(() => tripBatches.id, { onDelete: "set null" }), // TD cost centre
    propertyId: integer("property_id").references((): AnyPgColumn => properties.id, { onDelete: "set null" }), // Finzo cost centre
    paidVia: paidViaEnum("paid_via"),
    reimburse: boolean("reimburse").notNull().default(false), // staff paid out of pocket
    receiptPath: text("receipt_path"), // private bucket path yyyy/mm/name.ext
    note: text("note"),
    status: expenseStatusEnum("status").notNull().default("submitted"),
    createdBy: integer("created_by").notNull().references(() => opsUsers.id),
    approvedBy: integer("approved_by").references(() => opsUsers.id),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    paidRef: text("paid_ref"),
    recurringId: integer("recurring_id").references(() => recurringExpenses.id, { onDelete: "set null" }),
    period: text("period"), // YYYY-MM, recurring rows only
    ...timestamps,
  },
  (t) => [
    index("expenses_business_date_idx").on(t.business, t.date),
    index("expenses_business_status_idx").on(t.business, t.status),
    index("expenses_created_by_idx").on(t.createdBy),
    index("expenses_property_idx").on(t.propertyId),
    uniqueIndex("expenses_recurring_period_idx").on(t.recurringId, t.period),
  ],
);

// ------------------------------------------------------------------ stays (Finzo: flats, calendars, cleaning, maintenance)

export const channelEnum = pgEnum("channel", ["airbnb", "booking", "vrbo", "mmt", "direct", "other"]);
export const stayStatusEnum = pgEnum("stay_status", ["confirmed", "cancelled", "blocked"]);
export const turnoverStatusEnum = pgEnum("turnover_status", ["todo", "doing", "done", "issue"]);
export const ticketStatusEnum = pgEnum("ticket_status", ["open", "doing", "waiting", "done"]);
export const priorityEnum = pgEnum("priority", ["low", "normal", "high", "urgent"]);

export type ChecklistItem = { label: string; done: boolean };

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // FZ-01
  name: text("name").notNull(),
  address: text("address"),
  area: text("area"),
  bedrooms: integer("bedrooms").notNull().default(1),
  maxGuests: integer("max_guests").notNull().default(2),
  checkinTime: text("checkin_time").notNull().default("14:00"),
  checkoutTime: text("checkout_time").notNull().default("11:00"),
  lockCode: text("lock_code"),
  wifiName: text("wifi_name"),
  wifiPass: text("wifi_pass"),
  notes: text("notes"),
  icalToken: text("ical_token").notNull().unique(), // secret in our export feed URL
  /** Guest-facing guidebook: house rules and "how things work" sections. No secrets here (the page is link-public). */
  houseRules: text("house_rules"),
  guide: jsonb("guide").$type<GuideSection[]>().notNull().default([]),
  guideToken: text("guide_token").notNull().unique().default(sql`replace(gen_random_uuid()::text, '-', '')`), // QR link inside the flat
  housekeeperId: integer("housekeeper_id").references(() => opsUsers.id, { onDelete: "set null" }),
  active: boolean("active").notNull().default(true),
  sort: integer("sort").notNull().default(0),
  ...timestamps,
});

export const propertyFeeds = pgTable(
  "property_feeds",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
    channel: channelEnum("channel").notNull(),
    url: text("url").notNull(),
    lastSyncAt: timestamp("last_sync_at", { withTimezone: true }),
    lastError: text("last_error"),
    lastCount: integer("last_count"),
  },
  // One link per channel per flat: two Airbnb links would cancel each other's stays on every sync.
  (t) => [uniqueIndex("property_feeds_property_channel_idx").on(t.propertyId, t.channel)],
);

export const reservations = pgTable(
  "reservations",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
    channel: channelEnum("channel").notNull(),
    source: text("source").notNull().default("manual"), // ical | manual
    externalUid: text("external_uid"),
    checkIn: date("check_in").notNull(),
    checkOut: date("check_out").notNull(), // exclusive: the morning they leave
    guestName: text("guest_name"),
    guests: integer("guests"),
    phone: text("phone"),
    amount: integer("amount"), // gross booking value
    payout: integer("payout"), // what actually reaches the bank, after channel fees
    channelFee: integer("channel_fee"),
    cleaningFee: integer("cleaning_fee"),
    confirmationCode: text("confirmation_code"), // Airbnb HM…: how an earnings row finds its stay
    earningsAt: timestamp("earnings_at", { withTimezone: true }), // last time an import touched this row
    status: stayStatusEnum("status").notNull().default("confirmed"),
    notes: text("notes"),
    createdBy: integer("created_by").references(() => opsUsers.id, { onDelete: "set null" }),
    /** Guest's private link: check-in, agreement, then door code and Wi-Fi. */
    guestToken: text("guest_token").notNull().unique().default(sql`replace(gen_random_uuid()::text, '-', '')`),
    guestEmail: text("guest_email"),
    checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
    agreedName: text("agreed_name"), // typed signature
    agreedAt: timestamp("agreed_at", { withTimezone: true }),
    agreedIp: text("agreed_ip"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("reservations_feed_uid_idx").on(t.propertyId, t.channel, t.externalUid),
    index("reservations_property_dates_idx").on(t.propertyId, t.checkIn),
  ],
);

export const turnovers = pgTable(
  "turnovers",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
    reservationId: integer("reservation_id").references(() => reservations.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    nextCheckIn: date("next_check_in"), // same day = urgent
    assigneeId: integer("assignee_id").references(() => opsUsers.id, { onDelete: "set null" }),
    status: turnoverStatusEnum("status").notNull().default("todo"),
    checklist: jsonb("checklist").$type<ChecklistItem[]>().notNull().default([]),
    note: text("note"),
    doneAt: timestamp("done_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("turnovers_reservation_idx").on(t.reservationId), index("turnovers_date_idx").on(t.date)],
);

export const tickets = pgTable(
  "tickets",
  {
    id: serial("id").primaryKey(),
    business: businessEnum("business").notNull(),
    propertyId: integer("property_id").references(() => properties.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    detail: text("detail"),
    priority: priorityEnum("priority").notNull().default("normal"),
    status: ticketStatusEnum("status").notNull().default("open"),
    assigneeId: integer("assignee_id").references(() => opsUsers.id, { onDelete: "set null" }),
    vendorId: integer("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
    cost: integer("cost"),
    expenseId: integer("expense_id").references(() => expenses.id, { onDelete: "set null" }), // the cost, booked as an expense
    fixtureId: integer("fixture_id").references(() => fixtures.id, { onDelete: "set null" }), // the fixture that broke
    createdBy: integer("created_by").references(() => opsUsers.id, { onDelete: "set null" }),
    doneAt: timestamp("done_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("tickets_business_status_idx").on(t.business, t.status)],
);

// ------------------------------------------------------------------ guests (guidebook, check-in, messages)

export const messageKindEnum = pgEnum("message_kind", ["confirm", "checkin", "checkout", "review"]);
export type GuideSection = { title: string; body: string };
// Link tokens are 32 hex chars (~122 bits) from gen_random_uuid(): unguessable, and no extension needed.

export const stayMessages = pgTable(
  "stay_messages",
  {
    id: serial("id").primaryKey(),
    reservationId: integer("reservation_id").notNull().references(() => reservations.id, { onDelete: "cascade" }),
    kind: messageKindEnum("kind").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
    sentBy: integer("sent_by").references(() => opsUsers.id, { onDelete: "set null" }),
  },
  (t) => [uniqueIndex("stay_messages_reservation_kind_idx").on(t.reservationId, t.kind)],
);

// ------------------------------------------------------------------ people and payroll (both businesses)

export const payTypeEnum = pgEnum("pay_type", ["monthly", "daily"]);
export const attendanceEnum = pgEnum("attendance_status", ["present", "absent", "half", "leave", "off"]);
export const payrollStatusEnum = pgEnum("payroll_status", ["draft", "locked", "paid"]);
export type PayslipLine = { label: string; amount: number };

/** Everyone we pay. Separate from ops_users: a cook or a landlord's watchman is paid without ever signing in. */
export const employees = pgTable(
  "employees",
  {
    id: serial("id").primaryKey(),
    business: businessEnum("business").notNull(),
    opsUserId: integer("ops_user_id").references(() => opsUsers.id, { onDelete: "set null" }), // if they also have a login
    name: text("name").notNull(),
    phone: text("phone"),
    roleTitle: text("role_title"), // Housekeeper, Trip captain, Cook…
    joinDate: date("join_date"),
    exitDate: date("exit_date"),
    payType: payTypeEnum("pay_type").notNull().default("monthly"),
    monthlySalary: integer("monthly_salary"), // ₹ for a full month
    dailyRate: integer("daily_rate"), // ₹ per day worked
    payTo: text("pay_to"), // UPI id or bank details
    notes: text("notes"),
    active: boolean("active").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("employees_business_idx").on(t.business)],
);

export const attendance = pgTable(
  "attendance",
  {
    id: serial("id").primaryKey(),
    employeeId: integer("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    status: attendanceEnum("status").notNull(),
    markedBy: integer("marked_by").references(() => opsUsers.id, { onDelete: "set null" }),
    note: text("note"),
  },
  (t) => [uniqueIndex("attendance_employee_date_idx").on(t.employeeId, t.date), index("attendance_date_idx").on(t.date)],
);

export const advances = pgTable("advances", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  amount: integer("amount").notNull(),
  monthlyRecovery: integer("monthly_recovery").notNull(), // taken back from each payslip until it's clear
  recovered: integer("recovered").notNull().default(0),
  note: text("note"),
  createdBy: integer("created_by").references(() => opsUsers.id, { onDelete: "set null" }),
  ...timestamps,
});

export const payrollRuns = pgTable(
  "payroll_runs",
  {
    id: serial("id").primaryKey(),
    business: businessEnum("business").notNull(),
    month: text("month").notNull(), // YYYY-MM
    status: payrollStatusEnum("status").notNull().default("draft"),
    lockedBy: integer("locked_by").references(() => opsUsers.id, { onDelete: "set null" }),
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    paidRef: text("paid_ref"),
    ...timestamps,
  },
  (t) => [uniqueIndex("payroll_runs_business_month_idx").on(t.business, t.month)],
);

export const payslips = pgTable(
  "payslips",
  {
    id: serial("id").primaryKey(),
    runId: integer("run_id").notNull().references(() => payrollRuns.id, { onDelete: "cascade" }),
    employeeId: integer("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
    daysInMonth: integer("days_in_month").notNull(),
    payableDays: integer("payable_days").notNull(), // halves are stored doubled, see lib/hr.ts
    base: integer("base").notNull(),
    incentives: integer("incentives").notNull().default(0),
    advanceRecovery: integer("advance_recovery").notNull().default(0),
    deductions: integer("deductions").notNull().default(0),
    net: integer("net").notNull(),
    lines: jsonb("lines").$type<PayslipLine[]>().notNull().default([]),
    note: text("note"),
    expenseId: integer("expense_id").references(() => expenses.id, { onDelete: "set null" }),
  },
  (t) => [uniqueIndex("payslips_run_employee_idx").on(t.runId, t.employeeId)],
);

// ------------------------------------------------------------------ stock (both businesses)
// Stock is never a stored number: it is the sum of its movements, so every figure can be traced to who did what.
// There is no "locations" table — stock sits in the business's store (property_id null) or at one flat.

export const stockKindEnum = pgEnum("stock_kind", ["in", "issue", "return", "damaged", "count"]);

export const inventoryItems = pgTable(
  "inventory_items",
  {
    id: serial("id").primaryKey(),
    business: businessEnum("business").notNull(),
    name: text("name").notNull(),
    unit: text("unit").notNull().default("piece"), // piece, set, kg, litre…
    category: text("category"),
    /** Flat inventory only: where in the flat it lives (kitchen, bathroom…). Null for the business store. */
    area: text("area"),
    /** Flat inventory only: null (gear, untouched) | "consumable" | "replaceable". Plain text, not a pgEnum. */
    kind: text("kind"),
    reorderLevel: integer("reorder_level").notNull().default(0), // warn at or below this
    costPerUnit: integer("cost_per_unit"),
    /** Finzo consumables: how many go out automatically when a cleaning is finished. */
    perTurnover: integer("per_turnover").notNull().default(0),
    active: boolean("active").notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("inventory_items_business_name_idx").on(t.business, t.name)],
);

export const stockMovements = pgTable(
  "stock_movements",
  {
    id: serial("id").primaryKey(),
    itemId: integer("item_id").notNull().references(() => inventoryItems.id, { onDelete: "cascade" }),
    // restrict, not set null: silently moving a deleted flat's stock into the store would invent a surplus.
    propertyId: integer("property_id").references(() => properties.id, { onDelete: "restrict" }), // null = the store
    qty: integer("qty").notNull(), // signed: what this movement did to the stock at that place
    kind: stockKindEnum("kind").notNull(),
    tripBatchId: integer("trip_batch_id").references(() => tripBatches.id, { onDelete: "set null" }), // TD gear on a departure
    turnoverId: integer("turnover_id").references(() => turnovers.id, { onDelete: "set null" }), // used by a cleaning
    note: text("note"),
    /** Loss reason: "damaged" | "stolen" | "lost" | "worn out". Plain text, not a pgEnum. */
    reason: text("reason"),
    reservationId: integer("reservation_id").references(() => reservations.id, { onDelete: "set null" }), // the stay it happened during
    /** Can the loss be charged to the guest? */
    chargeable: boolean("chargeable").notNull().default(false),
    unitCost: integer("unit_cost"), // value of one unit at the time of loss, for claims
    claimSettledAt: timestamp("claim_settled_at", { withTimezone: true }),
    /** Both legs of a move share this, so undoing one undoes the pair rather than inventing stock. */
    groupId: text("group_id"),
    undoneAt: timestamp("undone_at", { withTimezone: true }), // reversed once, and only once
    createdBy: integer("created_by").references(() => opsUsers.id, { onDelete: "set null" }),
    createdAt: timestamps.createdAt,
  },
  (t) => [
    index("stock_movements_item_idx").on(t.itemId, t.createdAt),
    // A cleaning issues each item once, however many times it is re-finished.
    uniqueIndex("stock_movements_turnover_item_idx").on(t.turnoverId, t.itemId),
  ],
);

/** The standard kit for every flat (property_id null) or a flat's own override (property_id set). */
export const propertyKit = pgTable(
  "property_kit",
  {
    id: serial("id").primaryKey(),
    itemId: integer("item_id").notNull().references(() => inventoryItems.id, { onDelete: "cascade" }),
    propertyId: integer("property_id").references(() => properties.id, { onDelete: "cascade" }), // null = the standard for every flat
    expected: integer("expected").notNull(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("property_kit_item_property_idx").on(t.itemId, t.propertyId),
    // Postgres treats nulls as distinct, so the index above allows two standard (null property_id) rows for one item. This one closes that gap.
    uniqueIndex("property_kit_item_standard_idx").on(t.itemId).where(sql`${t.propertyId} is null`),
  ],
).enableRLS(); // created after 0022's blanket pass, so it has to ask for RLS itself

/** Things in a flat that can break: the sofa, the boiler. Their repair costs never post to expenses. */
export const fixtures = pgTable(
  "fixtures",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    area: text("area"),
    /** "working" | "attention" | "broken" | "missing". Plain text, not a pgEnum. */
    condition: text("condition").notNull().default("working"),
    conditionAt: timestamp("condition_at", { withTimezone: true }),
    cost: integer("cost"),
    boughtOn: date("bought_on"),
    model: text("model"),
    notes: text("notes"),
    active: boolean("active").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("fixtures_property_idx").on(t.propertyId)],
).enableRLS(); // same: 0022 could not see a table that did not exist yet

// ------------------------------------------------------------------ Mystery Postcard game

/** One postcard of a game, fixed when the game starts. `place` is the answer and never leaves the server before it's guessed. */
export type Postcard = { place: string; options: string[]; image: string; title: string; href: string; state: string | null; length: string; via: string | null };

export const games = pgTable(
  "games",
  {
    id: text("id").primaryKey(), // random, also the key to its photos
    playerId: text("player_id").notNull(), // httpOnly cookie
    day: date("day").notNull(), // India date: one game a day
    name: text("name").notNull(),
    deck: jsonb("deck").$type<Postcard[]>().notNull(),
    step: integer("step").notNull().default(0), // postcard they're on
    cleared: integer("cleared").notNull().default(0),
    lives: integer("lives").notNull().default(3),
    stamps: text("stamps").array().notNull().default(sql`'{}'::text[]`), // places guessed right
    phone: text("phone").unique(), // set when a coupon is claimed: one per number
    couponCode: text("coupon_code"),
    createdAt: timestamps.createdAt,
  },
  (t) => [uniqueIndex("games_player_day_idx").on(t.playerId, t.day)],
).enableRLS(); // only the site's own connection reads this
