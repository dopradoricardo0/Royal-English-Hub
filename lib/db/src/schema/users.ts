import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Usuário"),
  email: text("email").notNull().default(""),
  chosenAccent: text("chosen_accent").notNull().default("american"),
  path: text("path").notNull().default("destrava"),
  hasGospelModule: boolean("has_gospel_module").notNull().default(false),
  hasKidsZone: boolean("has_kids_zone").notNull().default(false),
  onboardingComplete: boolean("onboarding_complete").notNull().default(false),
  xp: integer("xp").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  lastActivity: timestamp("last_activity", { withTimezone: true }),
  currentWeek: integer("current_week").notNull().default(1),
  currentDay: integer("current_day").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
