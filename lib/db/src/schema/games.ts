import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gameScoresTable = pgTable("game_scores", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  gameId: text("game_id").notNull(),
  score: integer("score").notNull(),
  playerName: text("player_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGameScoreSchema = createInsertSchema(gameScoresTable).omit({ id: true, createdAt: true });
export type InsertGameScore = z.infer<typeof insertGameScoreSchema>;
export type GameScore = typeof gameScoresTable.$inferSelect;

export const dailyChallengesTable = pgTable("daily_challenges", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  titlePt: text("title_pt").notNull(),
  description: text("description").notNull(),
  xpReward: integer("xp_reward").notNull().default(20),
  date: text("date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userDailyChallengesTable = pgTable("user_daily_challenges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  challengeId: integer("challenge_id").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
});

export const phrasesOfDayTable = pgTable("phrases_of_day", {
  id: serial("id").primaryKey(),
  phraseEn: text("phrase_en").notNull(),
  phrasePt: text("phrase_pt").notNull(),
  culturalNote: text("cultural_note").notNull(),
  accentBadge: text("accent_badge").notNull(),
  date: text("date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPhraseOfDaySchema = createInsertSchema(phrasesOfDayTable).omit({ id: true, createdAt: true });
export type InsertPhraseOfDay = z.infer<typeof insertPhraseOfDaySchema>;
export type PhraseOfDay = typeof phrasesOfDayTable.$inferSelect;
