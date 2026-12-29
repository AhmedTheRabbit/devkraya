import {
  boolean,
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const reservationStatusEnum = pgEnum("reservation_status", [
  "en_attente",
  "confirmee",
  "annulee",
]);

export const suites = pgTable("suites", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  tagline: varchar("tagline", { length: 200 }).notNull(),
  description: text("description").notNull(),
  areaM2: integer("area_m2").notNull(),
  capacity: integer("capacity").notNull().default(2),
  basePrice: integer("base_price").notNull(),
  inventory: integer("inventory").notNull().default(10),
  image: varchar("image", { length: 200 }).notNull(),
  chamberStart: integer("chamber_start").notNull().default(1),
  chamberCount: integer("chamber_count").notNull().default(10),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const extras = pgTable("extras", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  billing: varchar("billing", { length: 32 }).notNull().default("par_voyageur"),
  category: varchar("category", { length: 64 }).notNull().default("experience"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const reservations = pgTable(
  "reservations",
  {
    id: serial("id").primaryKey(),
    reference: varchar("reference", { length: 16 }).notNull(),
    suiteId: integer("suite_id")
      .notNull()
      .references(() => suites.id, { onDelete: "restrict" }),
    guestName: varchar("guest_name", { length: 160 }).notNull(),
    guestEmail: varchar("guest_email", { length: 200 }).notNull(),
    guestPhone: varchar("guest_phone", { length: 60 }),
    guestCountry: varchar("guest_country", { length: 80 }),
    checkIn: date("check_in").notNull(),
    checkOut: date("check_out").notNull(),
    nights: integer("nights").notNull(),
    travelers: integer("travelers").notNull(),
    selectedExtras: jsonb("selected_extras")
      .$type<{ slug: string; name: string; price: number; billing: string }[]>()
      .notNull()
      .default([]),
    roomTotal: integer("room_total").notNull(),
    extrasTotal: integer("extras_total").notNull(),
    totalAmount: integer("total_amount").notNull(),
    status: reservationStatusEnum("status").notNull().default("en_attente"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("reservations_reference_idx").on(table.reference)],
);

export type Suite = typeof suites.$inferSelect;
export type Extra = typeof extras.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type NewReservation = typeof reservations.$inferInsert;
