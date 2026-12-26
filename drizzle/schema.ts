import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Inquiries table for registration form submissions
export const inquiries = mysqlTable("inquiries", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  childAge: varchar("childAge", { length: 50 }),
  message: text("message"),
  status: mysqlEnum("status", ["new", "contacted", "enrolled", "archived"])
    .default("new")
    .notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Inquiry = typeof inquiries.$inferSelect;
export type InsertInquiry = typeof inquiries.$inferInsert;
// Cancelled requests keep their history, but release the nullable unique slot key.
export const partyBookings = mysqlTable("partyBookings", {
  id: int("id").autoincrement().primaryKey(),
  partyDate: varchar("partyDate", { length: 10 }).notNull(),
  slot: varchar("slot", { length: 20 }).notNull(),
  activeSlot: varchar("activeSlot", { length: 40 }).unique(),
  name: varchar("name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  details: text("details").notNull(),
  total: int("total").notNull(),
  deposit: int("deposit").notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled"])
    .notNull()
    .default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const partyAlerts = mysqlTable("partyAlerts", {
  bookingId: int("bookingId").primaryKey(),
  optedIn: int("optedIn").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  received: varchar("received", { length: 12 }).notNull().default("waiting"),
  confirmed: varchar("confirmed", { length: 12 }).notNull().default("waiting"),
  team: varchar("team", { length: 12 }).notNull().default("waiting"),
});
