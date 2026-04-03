import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const childProfilesTable = pgTable("child_profiles", {
  id: serial("id").primaryKey(),
  parentUserId: integer("parent_user_id").notNull(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  avatarType: text("avatar_type").notNull().default("boy"),
  avatarSkin: text("avatar_skin").notNull().default("light"),
  avatarHair: text("avatar_hair").notNull().default("short"),
  chosenAccent: text("chosen_accent").notNull().default("american"),
  xpKids: integer("xp_kids").notNull().default(0),
  currentCountry: text("current_country"),
  petType: text("pet_type"),
  petHappiness: integer("pet_happiness").notNull().default(80),
  petLevel: integer("pet_level").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertChildProfileSchema = createInsertSchema(childProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertChildProfile = z.infer<typeof insertChildProfileSchema>;
export type ChildProfile = typeof childProfilesTable.$inferSelect;

export const kidsProgressTable = pgTable("kids_progress", {
  id: serial("id").primaryKey(),
  childId: integer("child_id").notNull(),
  activityType: text("activity_type").notNull(),
  activityId: text("activity_id").notNull(),
  starsEarned: integer("stars_earned").notNull().default(0),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertKidsProgressSchema = createInsertSchema(kidsProgressTable).omit({ id: true, completedAt: true });
export type InsertKidsProgress = z.infer<typeof insertKidsProgressSchema>;
export type KidsProgress = typeof kidsProgressTable.$inferSelect;

export const memoryVersesTable = pgTable("memory_verses", {
  id: serial("id").primaryKey(),
  verseEn: text("verse_en").notNull(),
  versePt: text("verse_pt").notNull(),
  verseReference: text("verse_reference").notNull(),
  themeImageColor: text("theme_image_color").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMemoryVerseSchema = createInsertSchema(memoryVersesTable).omit({ id: true, createdAt: true });
export type InsertMemoryVerse = z.infer<typeof insertMemoryVerseSchema>;
export type MemoryVerse = typeof memoryVersesTable.$inferSelect;
