import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, userLessonsTable, phrasesOfDayTable } from "@workspace/db";

const router: IRouter = Router();
const DEFAULT_USER_ID = 1;

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, DEFAULT_USER_ID));
  const today = new Date().toISOString().split("T")[0];

  const completed = await db.select().from(userLessonsTable)
    .where(eq(userLessonsTable.userId, DEFAULT_USER_ID));
  const todayCompleted = completed.filter(c => c.completedAt.toISOString().startsWith(today));

  let [phrase] = await db.select().from(phrasesOfDayTable).where(eq(phrasesOfDayTable.date, today));
  if (!phrase) {
    phrase = {
      id: 1,
      phraseEn: "It's not my cup of tea.",
      phrasePt: "Não é a minha praia.",
      culturalNote: "British expression meaning something is not to your taste.",
      accentBadge: "🇬🇧 British",
      date: today,
      createdAt: new Date(),
    };
  }

  res.json({
    userName: user?.name ?? "Usuário",
    chosenAccent: user?.chosenAccent ?? "american",
    xp: user?.xp ?? 0,
    streak: user?.streak ?? 0,
    currentWeek: user?.currentWeek ?? 1,
    currentDay: user?.currentDay ?? 1,
    hasGospelModule: user?.hasGospelModule ?? false,
    hasKidsZone: user?.hasKidsZone ?? false,
    lessonsCompletedToday: todayCompleted.length,
    totalLessonsThisWeek: 5,
    phraseOfDay: {
      id: phrase.id,
      phraseEn: phrase.phraseEn,
      phrasePt: phrase.phrasePt,
      culturalNote: phrase.culturalNote,
      accentBadge: phrase.accentBadge,
      date: phrase.date,
    },
  });
});

export default router;
