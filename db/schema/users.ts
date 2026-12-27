import { relations, sql } from "drizzle-orm";
import { boolean, char, check, index, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  username: varchar("username", { length: 64 }).unique(),
  email: varchar("email", { length: 254 }).notNull(),
  mobile: varchar("mobile", { length: 20 }),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  clerkCreatedAt: timestamp("clerk_created_at", { withTimezone: true }).notNull(),
  clerkUpdatedAt: timestamp("clerk_updated_at", { withTimezone: true }).notNull(),
  lastSignInAt: timestamp("last_sign_in_at", { withTimezone: true }),
}, (table) => [uniqueIndex("users_email_unique").on(sql`lower(${table.email})`)]);

export const userAddresses = pgTable("user_addresses", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 20 }).notNull().default("Home"),
  recipientName: varchar("recipient_name", { length: 100 }).notNull(),
  mobile: varchar("mobile", { length: 20 }).notNull(),
  addressLine1: text("address_line_1").notNull(),
  addressLine2: text("address_line_2"),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }).notNull(),
  pincode: varchar("pincode", { length: 20 }).notNull(),
  countryCode: char("country_code", { length: 2 }).notNull().default("IN"),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  index("user_addresses_user_idx").on(table.userId),
  uniqueIndex("user_addresses_default_unique").on(table.userId).where(sql`${table.isDefault} = true`),
  check("user_addresses_country_check", sql`${table.countryCode} = 'IN'`),
  check("user_addresses_pincode_check", sql`${table.pincode} ~ '^[1-9][0-9]{5}$'`),
]);

export const usersRelations = relations(users, ({ many }) => ({ addresses: many(userAddresses) }));
export const addressesRelations = relations(userAddresses, ({ one }) => ({ user: one(users, { fields: [userAddresses.userId], references: [users.id] }) }));
