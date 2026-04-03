import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, childProfilesTable, kidsProgressTable, memoryVersesTable } from "@workspace/db";
import { CreateChildProfileBody, UpdateChildProfileBody } from "@workspace/api-zod";

const router: IRouter = Router();
const DEFAULT_USER_ID = 1;

router.get("/kids/profiles", async (req, res): Promise<void> => {
  const profiles = await db.select().from(childProfilesTable)
    .where(eq(childProfilesTable.parentUserId, DEFAULT_USER_ID));
  res.json(profiles.map(p => ({
    id: p.id,
    parentUserId: p.parentUserId,
    name: p.name,
    age: p.age,
    avatarType: p.avatarType,
    avatarSkin: p.avatarSkin,
    avatarHair: p.avatarHair,
    chosenAccent: p.chosenAccent,
    xpKids: p.xpKids,
    currentCountry: p.currentCountry,
    petType: p.petType,
    petHappiness: p.petHappiness,
    petLevel: p.petLevel,
    createdAt: p.createdAt.toISOString(),
  })));
});

router.post("/kids/profiles", async (req, res): Promise<void> => {
  const parsed = CreateChildProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(childProfilesTable).where(eq(childProfilesTable.parentUserId, DEFAULT_USER_ID));
  if (existing.length >= 3) {
    res.status(400).json({ error: "Maximum 3 child profiles allowed" });
    return;
  }

  const [profile] = await db.insert(childProfilesTable).values({
    parentUserId: DEFAULT_USER_ID,
    name: parsed.data.name,
    age: parsed.data.age,
    avatarType: parsed.data.avatarType,
    avatarSkin: parsed.data.avatarSkin,
    avatarHair: parsed.data.avatarHair,
    chosenAccent: parsed.data.chosenAccent,
    petType: parsed.data.petType ?? null,
  }).returning();

  res.status(201).json({
    id: profile.id,
    parentUserId: profile.parentUserId,
    name: profile.name,
    age: profile.age,
    avatarType: profile.avatarType,
    avatarSkin: profile.avatarSkin,
    avatarHair: profile.avatarHair,
    chosenAccent: profile.chosenAccent,
    xpKids: profile.xpKids,
    currentCountry: profile.currentCountry,
    petType: profile.petType,
    petHappiness: profile.petHappiness,
    petLevel: profile.petLevel,
    createdAt: profile.createdAt.toISOString(),
  });
});

router.patch("/kids/profiles/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateChildProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.xpKids != null) updateData.xpKids = parsed.data.xpKids;
  if (parsed.data.currentCountry != null) updateData.currentCountry = parsed.data.currentCountry;
  if (parsed.data.petType != null) updateData.petType = parsed.data.petType;
  if (parsed.data.petHappiness != null) updateData.petHappiness = parsed.data.petHappiness;
  if (parsed.data.petLevel != null) updateData.petLevel = parsed.data.petLevel;

  const [profile] = await db.update(childProfilesTable).set(updateData)
    .where(eq(childProfilesTable.id, id)).returning();

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json({
    id: profile.id,
    parentUserId: profile.parentUserId,
    name: profile.name,
    age: profile.age,
    avatarType: profile.avatarType,
    avatarSkin: profile.avatarSkin,
    avatarHair: profile.avatarHair,
    chosenAccent: profile.chosenAccent,
    xpKids: profile.xpKids,
    currentCountry: profile.currentCountry,
    petType: profile.petType,
    petHappiness: profile.petHappiness,
    petLevel: profile.petLevel,
    createdAt: profile.createdAt.toISOString(),
  });
});

router.get("/kids/memory-verses", async (req, res): Promise<void> => {
  const verses = await db.select().from(memoryVersesTable);
  res.json(verses.map(v => ({
    id: v.id,
    verseEn: v.verseEn,
    versePt: v.versePt,
    verseReference: v.verseReference,
    themeImageColor: v.themeImageColor,
  })));
});

router.post("/kids/progress", async (req, res): Promise<void> => {
  const body = req.body;
  if (!body.childId || !body.activityType || !body.activityId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [progress] = await db.insert(kidsProgressTable).values({
    childId: body.childId,
    activityType: body.activityType,
    activityId: body.activityId,
    starsEarned: body.starsEarned ?? 0,
  }).returning();

  res.json({
    id: progress.id,
    childId: progress.childId,
    activityType: progress.activityType,
    activityId: progress.activityId,
    starsEarned: progress.starsEarned,
    completedAt: progress.completedAt.toISOString(),
  });
});

export default router;
