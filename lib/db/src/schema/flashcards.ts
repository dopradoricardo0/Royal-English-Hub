import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const flashcardsTable = pgTable("flashcards", {
  id: serial("id").primaryKey(),
  deck: text("deck").notNull(),
  deckType: text("deck_type").notNull().default("standard"),
  wordEn: text("word_en").notNull(),
  wordPt: text("word_pt").notNull(),
  phonetic: text("phonetic").notNull(),
  exampleSentence: text("example_sentence").notNull(),
  exampleSentencePt: text("example_sentence_pt").notNull(),
  contextBadge: text("context_badge").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFlashcardSchema = createInsertSchema(flashcardsTable).omit({ id: true, createdAt: true });
export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;
export type Flashcard = typeof flashcardsTable.$inferSelect;

export const userFlashcardReviewsTable = pgTable("user_flashcard_reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  flashcardId: integer("flashcard_id").notNull(),
  difficulty: text("difficulty").notNull(),
  nextReview: timestamp("next_review", { withTimezone: true }).notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertReviewSchema = createInsertSchema(userFlashcardReviewsTable).omit({ id: true, reviewedAt: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type UserFlashcardReview = typeof userFlashcardReviewsTable.$inferSelect;
