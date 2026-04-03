import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const devotionalsTable = pgTable("devotionals", {
  id: serial("id").primaryKey(),
  dayOfWeek: integer("day_of_week").notNull(),
  verseEn: text("verse_en").notNull(),
  versePt: text("verse_pt").notNull(),
  verseReference: text("verse_reference").notNull(),
  reflection: text("reflection").notNull(),
  reflectionPt: text("reflection_pt").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDevotionalSchema = createInsertSchema(devotionalsTable).omit({ id: true, createdAt: true });
export type InsertDevotional = z.infer<typeof insertDevotionalSchema>;
export type Devotional = typeof devotionalsTable.$inferSelect;

export const gospelPhrasesTable = pgTable("gospel_phrases", {
  id: serial("id").primaryKey(),
  phraseEn: text("phrase_en").notNull(),
  phrasePt: text("phrase_pt").notNull(),
  context: text("context").notNull(),
  category: text("category").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGospelPhraseSchema = createInsertSchema(gospelPhrasesTable).omit({ id: true, createdAt: true });
export type InsertGospelPhrase = z.infer<typeof insertGospelPhraseSchema>;
export type GospelPhrase = typeof gospelPhrasesTable.$inferSelect;

export const gospelVocabularyTable = pgTable("gospel_vocabulary", {
  id: serial("id").primaryKey(),
  wordEn: text("word_en").notNull(),
  wordPt: text("word_pt").notNull(),
  phonetic: text("phonetic").notNull(),
  category: text("category").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGospelVocabularySchema = createInsertSchema(gospelVocabularyTable).omit({ id: true, createdAt: true });
export type InsertGospelVocabulary = z.infer<typeof insertGospelVocabularySchema>;
export type GospelVocabulary = typeof gospelVocabularyTable.$inferSelect;
