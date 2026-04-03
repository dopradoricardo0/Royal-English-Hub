import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, lessonsTable, userLessonsTable, usersTable } from "@workspace/db";
import { GetLessonsQueryParams, GetLessonParams, CompleteLessonParams } from "@workspace/api-zod";

const router: IRouter = Router();
const DEFAULT_USER_ID = 1;

router.get("/lessons", async (req, res): Promise<void> => {
  const params = GetLessonsQueryParams.safeParse(req.query);
  let query = db.select().from(lessonsTable);

  const conditions = [];
  if (params.success && params.data.week != null) {
    conditions.push(eq(lessonsTable.week, params.data.week));
  }
  if (params.success && params.data.day != null) {
    conditions.push(eq(lessonsTable.day, params.data.day));
  }

  const lessons = conditions.length > 0
    ? await db.select().from(lessonsTable).where(and(...conditions)).orderBy(lessonsTable.week, lessonsTable.day)
    : await db.select().from(lessonsTable).orderBy(lessonsTable.week, lessonsTable.day);

  res.json(lessons.map(l => ({
    id: l.id,
    week: l.week,
    day: l.day,
    title: l.title,
    titlePt: l.titlePt,
    description: l.description,
    contentType: l.contentType,
    content: l.content,
    xpReward: l.xpReward,
    isLocked: l.isLocked,
  })));
});

router.get("/lessons/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, id));
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  res.json({
    id: lesson.id,
    week: lesson.week,
    day: lesson.day,
    title: lesson.title,
    titlePt: lesson.titlePt,
    description: lesson.description,
    contentType: lesson.contentType,
    content: lesson.content,
    xpReward: lesson.xpReward,
    isLocked: lesson.isLocked,
  });
});

router.post("/lessons/:id/complete", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, id));
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  await db.insert(userLessonsTable).values({
    userId: DEFAULT_USER_ID,
    lessonId: id,
  });

  // Award XP
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, DEFAULT_USER_ID));
  if (user) {
    await db.update(usersTable).set({ xp: user.xp + lesson.xpReward }).where(eq(usersTable.id, DEFAULT_USER_ID));
  }

  res.json({
    xp: (user?.xp ?? 0) + lesson.xpReward,
    streak: user?.streak ?? 0,
    currentWeek: user?.currentWeek ?? 1,
    currentDay: user?.currentDay ?? 1,
    lessonsCompleted: 1,
    totalLessons: 40,
    flashcardsReviewed: 0,
    weeklyXp: lesson.xpReward,
  });
});

export default router;
