import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, flashcardsTable, userFlashcardReviewsTable } from "@workspace/db";
import { GetFlashcardsQueryParams, ReviewFlashcardBody } from "@workspace/api-zod";

const router: IRouter = Router();
const DEFAULT_USER_ID = 1;

router.get("/flashcards", async (req, res): Promise<void> => {
  const params = GetFlashcardsQueryParams.safeParse(req.query);

  let cards;
  if (params.success && params.data.deck) {
    cards = await db.select().from(flashcardsTable).where(eq(flashcardsTable.deck, params.data.deck));
  } else if (params.success && params.data.type) {
    cards = await db.select().from(flashcardsTable).where(eq(flashcardsTable.deckType, params.data.type));
  } else {
    cards = await db.select().from(flashcardsTable);
  }

  // Get latest review for each card
  const reviews = await db.select().from(userFlashcardReviewsTable)
    .where(eq(userFlashcardReviewsTable.userId, DEFAULT_USER_ID));

  const reviewMap = new Map<number, typeof reviews[0]>();
  for (const review of reviews) {
    const existing = reviewMap.get(review.flashcardId);
    if (!existing || review.reviewedAt > existing.reviewedAt) {
      reviewMap.set(review.flashcardId, review);
    }
  }

  res.json(cards.map(c => {
    const review = reviewMap.get(c.id);
    return {
      id: c.id,
      deck: c.deck,
      deckType: c.deckType,
      wordEn: c.wordEn,
      wordPt: c.wordPt,
      phonetic: c.phonetic,
      exampleSentence: c.exampleSentence,
      exampleSentencePt: c.exampleSentencePt,
      contextBadge: c.contextBadge,
      nextReview: review?.nextReview?.toISOString() ?? null,
      difficulty: review?.difficulty ?? null,
    };
  }));
});

router.post("/flashcards/:id/review", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = ReviewFlashcardBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const now = new Date();
  let nextReview = new Date();
  if (parsed.data.difficulty === "hard") {
    nextReview = now; // repeat today
  } else if (parsed.data.difficulty === "ok") {
    nextReview = new Date(now.getTime() + 24 * 60 * 60 * 1000); // tomorrow
  } else {
    nextReview = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000); // 3 days
  }

  const [review] = await db.insert(userFlashcardReviewsTable).values({
    userId: DEFAULT_USER_ID,
    flashcardId: id,
    difficulty: parsed.data.difficulty,
    nextReview,
  }).returning();

  res.json({
    id: review.id,
    nextReview: review.nextReview.toISOString(),
    difficulty: review.difficulty,
  });
});

export default router;
