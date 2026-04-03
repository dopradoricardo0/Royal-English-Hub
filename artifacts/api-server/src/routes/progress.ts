import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, userLessonsTable, userFlashcardReviewsTable } from "@workspace/db";
import { AddXpBody } from "@workspace/api-zod";

const router: IRouter = Router();
const DEFAULT_USER_ID = 1;

router.get("/progress", async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, DEFAULT_USER_ID));
  const completed = await db.select().from(userLessonsTable).where(eq(userLessonsTable.userId, DEFAULT_USER_ID));
  const reviewed = await db.select().from(userFlashcardReviewsTable).where(eq(userFlashcardReviewsTable.userId, DEFAULT_USER_ID));

  // Weekly XP: sum of completed lessons this week
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weeklyCompleted = completed.filter(c => c.completedAt > oneWeekAgo);

  res.json({
    xp: user?.xp ?? 0,
    streak: user?.streak ?? 0,
    currentWeek: user?.currentWeek ?? 1,
    currentDay: user?.currentDay ?? 1,
    lessonsCompleted: completed.length,
    totalLessons: 40,
    flashcardsReviewed: reviewed.length,
    pronunciationAvgScore: null,
    weeklyXp: weeklyCompleted.length * 50,
  });
});

router.post("/progress/xp", async (req, res): Promise<void> => {
  const parsed = AddXpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, DEFAULT_USER_ID));
  const newXp = (user?.xp ?? 0) + parsed.data.amount;
  await db.update(usersTable).set({ xp: newXp }).where(eq(usersTable.id, DEFAULT_USER_ID));

  const completed = await db.select().from(userLessonsTable).where(eq(userLessonsTable.userId, DEFAULT_USER_ID));
  const reviewed = await db.select().from(userFlashcardReviewsTable).where(eq(userFlashcardReviewsTable.userId, DEFAULT_USER_ID));

  res.json({
    xp: newXp,
    streak: user?.streak ?? 0,
    currentWeek: user?.currentWeek ?? 1,
    currentDay: user?.currentDay ?? 1,
    lessonsCompleted: completed.length,
    totalLessons: 40,
    flashcardsReviewed: reviewed.length,
    weeklyXp: parsed.data.amount,
  });
});

router.get("/progress/weekly-report", async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, DEFAULT_USER_ID));
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const completed = await db.select().from(userLessonsTable)
    .where(eq(userLessonsTable.userId, DEFAULT_USER_ID));
  const weeklyCompleted = completed.filter(c => c.completedAt > oneWeekAgo);

  const tips = [
    "Esta semana, foque no som /th/ — pronuncie colocando a língua entre os dentes suavemente.",
    "Pratique conectar palavras em frases fluidas — evite pausas longas entre cada palavra.",
    "Tente usar mais phrasal verbs como 'look forward to', 'put up with', 'get along with'.",
    "Grave sua voz e compare com os áudios nativos — a auto-escuta acelera muito a melhora.",
    "Foque no ritmo e entonação — o inglês tem padrões de ênfase muito diferentes do português.",
  ];

  res.json({
    weekNumber: user?.currentWeek ?? 1,
    lessonsCompleted: weeklyCompleted.length,
    xpEarned: weeklyCompleted.length * 50,
    topPronunciationScore: null,
    streakMaintained: (user?.streak ?? 0) > 0,
    aiTip: tips[Math.floor(Math.random() * tips.length)],
    generatedAt: new Date().toISOString(),
  });
});

export default router;
