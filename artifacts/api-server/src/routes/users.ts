import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  UpdateUserProfileBody,
  CompleteOnboardingBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const DEFAULT_USER_ID = 1;

async function getOrCreateUser() {
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.id, DEFAULT_USER_ID));
  if (existing) return existing;
  const [created] = await db.insert(usersTable).values({
    id: DEFAULT_USER_ID,
    name: "Usuário",
    email: "user@royalapp.com",
  }).returning();
  return created;
}

router.get("/users/profile", async (req, res): Promise<void> => {
  const user = await getOrCreateUser();
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    chosenAccent: user.chosenAccent,
    path: user.path,
    hasGospelModule: user.hasGospelModule,
    hasKidsZone: user.hasKidsZone,
    onboardingComplete: user.onboardingComplete,
    xp: user.xp,
    streak: user.streak,
    currentWeek: user.currentWeek,
    currentDay: user.currentDay,
    createdAt: user.createdAt.toISOString(),
  });
});

router.patch("/users/profile", async (req, res): Promise<void> => {
  const parsed = UpdateUserProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name != null) updateData.name = parsed.data.name;
  if (parsed.data.chosenAccent != null) updateData.chosenAccent = parsed.data.chosenAccent;
  if (parsed.data.path != null) updateData.path = parsed.data.path;
  if (parsed.data.hasGospelModule != null) updateData.hasGospelModule = parsed.data.hasGospelModule;
  if (parsed.data.hasKidsZone != null) updateData.hasKidsZone = parsed.data.hasKidsZone;

  const [user] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, DEFAULT_USER_ID)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    chosenAccent: user.chosenAccent,
    path: user.path,
    hasGospelModule: user.hasGospelModule,
    hasKidsZone: user.hasKidsZone,
    onboardingComplete: user.onboardingComplete,
    xp: user.xp,
    streak: user.streak,
    currentWeek: user.currentWeek,
    currentDay: user.currentDay,
    createdAt: user.createdAt.toISOString(),
  });
});

router.post("/users/onboarding", async (req, res): Promise<void> => {
  const parsed = CompleteOnboardingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await getOrCreateUser();
  const [user] = await db.update(usersTable).set({
    name: parsed.data.name,
    chosenAccent: parsed.data.chosenAccent,
    path: parsed.data.path,
    hasGospelModule: parsed.data.hasGospelModule,
    hasKidsZone: parsed.data.hasKidsZone,
    onboardingComplete: true,
  }).where(eq(usersTable.id, DEFAULT_USER_ID)).returning();

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    chosenAccent: user.chosenAccent,
    path: user.path,
    hasGospelModule: user.hasGospelModule,
    hasKidsZone: user.hasKidsZone,
    onboardingComplete: user.onboardingComplete,
    xp: user.xp,
    streak: user.streak,
    currentWeek: user.currentWeek,
    currentDay: user.currentDay,
    createdAt: user.createdAt.toISOString(),
  });
});

router.post("/users/streak", async (req, res): Promise<void> => {
  const user = await getOrCreateUser();
  const now = new Date();
  const lastActivity = user.lastActivity;
  let newStreak = user.streak;

  if (lastActivity) {
    const diffHours = (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60);
    if (diffHours < 24) {
      // Already updated today
    } else if (diffHours < 48) {
      newStreak += 1;
    } else {
      newStreak = 1;
    }
  } else {
    newStreak = 1;
  }

  await db.update(usersTable).set({ streak: newStreak, lastActivity: now }).where(eq(usersTable.id, DEFAULT_USER_ID));
  res.json({ streak: newStreak, lastActivity: now.toISOString() });
});

export default router;
