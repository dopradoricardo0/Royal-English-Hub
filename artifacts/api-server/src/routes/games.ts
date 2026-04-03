import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, gameScoresTable, dailyChallengesTable, phrasesOfDayTable } from "@workspace/db";
import { SaveGameScoreBody, GetGameScoresQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();
const DEFAULT_USER_ID = 1;

router.get("/games/scores", async (req, res): Promise<void> => {
  const params = GetGameScoresQueryParams.safeParse(req.query);
  let scores;
  if (params.success && params.data.game) {
    scores = await db.select().from(gameScoresTable)
      .where(eq(gameScoresTable.gameId, params.data.game))
      .orderBy(gameScoresTable.score);
  } else {
    scores = await db.select().from(gameScoresTable).orderBy(gameScoresTable.score);
  }

  res.json(scores.slice(0, 10).map(s => ({
    id: s.id,
    gameId: s.gameId,
    score: s.score,
    playerName: s.playerName,
    createdAt: s.createdAt.toISOString(),
  })));
});

router.post("/games/scores", async (req, res): Promise<void> => {
  const parsed = SaveGameScoreBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [score] = await db.insert(gameScoresTable).values({
    userId: DEFAULT_USER_ID,
    gameId: parsed.data.gameId,
    score: parsed.data.score,
    playerName: parsed.data.playerName,
  }).returning();

  res.json({
    id: score.id,
    gameId: score.gameId,
    score: score.score,
    playerName: score.playerName,
    createdAt: score.createdAt.toISOString(),
  });
});

router.get("/dashboard/daily-challenge", async (req, res): Promise<void> => {
  const today = new Date().toISOString().split("T")[0];
  let [challenge] = await db.select().from(dailyChallengesTable).where(eq(dailyChallengesTable.date, today));

  if (!challenge) {
    const types = ["flashcard", "simulation", "game"] as const;
    const type = types[Math.floor(Math.random() * types.length)];
    const challenges = {
      flashcard: { title: "Vocabulary Sprint", titlePt: "Sprint de Vocabulário", description: "Review 5 flashcards from your Pronunciation deck" },
      simulation: { title: "Quick Simulation", titlePt: "Simulação Rápida", description: "Complete the Airport scenario in under 5 minutes" },
      game: { title: "Word Lightning Round", titlePt: "Rodada de Word Lightning", description: "Score above 80 in Word Lightning game" },
    };
    const c = challenges[type];
    [challenge] = await db.insert(dailyChallengesTable).values({
      type,
      title: c.title,
      titlePt: c.titlePt,
      description: c.description,
      xpReward: 20,
      date: today,
    }).returning();
  }

  res.json({
    id: challenge.id,
    type: challenge.type,
    title: challenge.title,
    titlePt: challenge.titlePt,
    description: challenge.description,
    xpReward: challenge.xpReward,
    isCompleted: false,
    date: challenge.date,
  });
});

router.get("/dashboard/phrase-of-day", async (req, res): Promise<void> => {
  const today = new Date().toISOString().split("T")[0];
  let [phrase] = await db.select().from(phrasesOfDayTable).where(eq(phrasesOfDayTable.date, today));

  if (!phrase) {
    const phrases = [
      { phraseEn: "Break a leg!", phrasePt: "Boa sorte!", culturalNote: "Used to wish someone good luck before a performance. Never say 'good luck' in theater!", accentBadge: "🇺🇸 American" },
      { phraseEn: "It's not my cup of tea.", phrasePt: "Não é a minha praia.", culturalNote: "British expression meaning something is not to your taste or preference.", accentBadge: "🇬🇧 British" },
      { phraseEn: "She'll be right.", phrasePt: "Vai ficar tudo bem.", culturalNote: "Australian expression of optimism — things will work out fine, no worries.", accentBadge: "🇦🇺 Australian" },
      { phraseEn: "Fair play to you!", phrasePt: "Parabéns a você!", culturalNote: "Irish expression of admiration and respect for someone's achievement.", accentBadge: "🇮🇪 Irish" },
      { phraseEn: "Take off, eh!", phrasePt: "Vamos embora!", culturalNote: "Iconic Canadian expression. 'Eh' is used for emphasis or to invite agreement.", accentBadge: "🇨🇦 Canadian" },
    ];
    const p = phrases[Math.floor(Math.random() * phrases.length)];
    [phrase] = await db.insert(phrasesOfDayTable).values({ ...p, date: today }).returning();
  }

  res.json({
    id: phrase.id,
    phraseEn: phrase.phraseEn,
    phrasePt: phrase.phrasePt,
    culturalNote: phrase.culturalNote,
    accentBadge: phrase.accentBadge,
    date: phrase.date,
  });
});

export default router;
