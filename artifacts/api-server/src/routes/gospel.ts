import { Router, type IRouter } from "express";
import { db, devotionalsTable, gospelPhrasesTable, gospelVocabularyTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/gospel/devotionals", async (req, res): Promise<void> => {
  const devotionals = await db.select().from(devotionalsTable).orderBy(devotionalsTable.dayOfWeek);
  res.json(devotionals.map(d => ({
    id: d.id,
    dayOfWeek: d.dayOfWeek,
    verseEn: d.verseEn,
    versePt: d.versePt,
    verseReference: d.verseReference,
    reflection: d.reflection,
    reflectionPt: d.reflectionPt,
  })));
});

router.get("/gospel/phrases", async (req, res): Promise<void> => {
  const phrases = await db.select().from(gospelPhrasesTable);
  res.json(phrases.map(p => ({
    id: p.id,
    phraseEn: p.phraseEn,
    phrasePt: p.phrasePt,
    context: p.context,
    category: p.category,
  })));
});

router.get("/gospel/vocabulary", async (req, res): Promise<void> => {
  const vocab = await db.select().from(gospelVocabularyTable);
  res.json(vocab.map(v => ({
    id: v.id,
    wordEn: v.wordEn,
    wordPt: v.wordPt,
    phonetic: v.phonetic,
    category: v.category,
  })));
});

export default router;
