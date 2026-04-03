import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const simulationScoresTable = pgTable("simulation_scores", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  scenarioId: text("scenario_id").notNull(),
  fluencyScore: real("fluency_score").notNull(),
  pronunciationScore: real("pronunciation_score").notNull(),
  vocabularyScore: real("vocabulary_score").notNull(),
  specificScore: real("specific_score").notNull(),
  durationSeconds: integer("duration_seconds"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSimulationScoreSchema = createInsertSchema(simulationScoresTable).omit({ id: true, createdAt: true });
export type InsertSimulationScore = z.infer<typeof insertSimulationScoreSchema>;
export type SimulationScore = typeof simulationScoresTable.$inferSelect;
