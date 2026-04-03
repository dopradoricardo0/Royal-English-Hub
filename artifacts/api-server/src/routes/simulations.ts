import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, simulationScoresTable } from "@workspace/db";
import { SaveSimulationScoreBody } from "@workspace/api-zod";

const router: IRouter = Router();
const DEFAULT_USER_ID = 1;

const SCENARIOS = [
  {
    id: "airport",
    title: "Airport",
    titlePt: "Aeroporto",
    emoji: "✈️",
    context: "You just landed at JFK Airport and need to go through immigration and find your luggage.",
    contextPt: "Você acabou de chegar ao Aeroporto JFK e precisa passar pela imigração e encontrar sua bagagem.",
    openingLine: "Good afternoon. Passport and boarding pass, please.",
    stages: ["Immigration — officer asks purpose of visit, duration, where staying", "Customs declaration — 'Do you have anything to declare?'", "Baggage claim — ask staff about delayed luggage", "Ground transport — ask how to get to Manhattan by subway"],
    vocabPanel: ["customs", "declaration", "carousel", "terminal", "transit"],
    culturalTip: "At US immigration, answer directly and briefly. Do not volunteer extra information.",
    culturalTipPt: "Na imigração dos EUA, responda de forma direta e breve. Não ofereça informações extras.",
    specificMetric: "Confidence with officials",
    specificMetricPt: "Confiança com autoridades",
    isGospelOnly: false,
    accent: "american",
  },
  {
    id: "hotel",
    title: "Hotel Check-in",
    titlePt: "Check-in no Hotel",
    emoji: "🏨",
    context: "You arrive at a 4-star hotel in London. You have a reservation but there is a problem with your room.",
    contextPt: "Você chega a um hotel 4 estrelas em Londres. Você tem uma reserva, mas há um problema com o quarto.",
    openingLine: "Welcome to The Royal Grand. Do you have a reservation?",
    stages: ["Confirm reservation — name, dates, room type", "Problem — hotel says room not ready, offer upgrade or wait", "Negotiate — ask for late checkout, extra amenities", "Concierge — ask for restaurant recommendations nearby"],
    vocabPanel: ["reservation", "suite", "concierge", "amenities", "complimentary"],
    culturalTip: "In British hotels, polite persistence works better than direct demands. Start with 'I wonder if you could help me...'",
    culturalTipPt: "Em hotéis britânicos, persistência educada funciona melhor do que exigências diretas. Comece com 'I wonder if you could help me...'",
    specificMetric: "Polite negotiation",
    specificMetricPt: "Negociação educada",
    isGospelOnly: false,
    accent: "british",
  },
  {
    id: "restaurant",
    title: "Restaurant",
    titlePt: "Restaurante",
    emoji: "🍽️",
    context: "You're at a restaurant in Sydney with a business client. You need to order, handle dietary restrictions, and make conversation.",
    contextPt: "Você está em um restaurante em Sydney com um cliente de negócios. Você precisa fazer o pedido, lidar com restrições alimentares e fazer conversa.",
    openingLine: "Good evening! Do you have a reservation, or will you be dining with us tonight?",
    stages: ["Get seated — specify preference (window, quiet table)", "Order — ask about specials, mention gluten-free need", "Small talk with client during meal — weather, sports, local culture", "Pay — split bill, ask about tip etiquette"],
    vocabPanel: ["specials", "dietary", "gluten-free", "split the bill", "gratuity"],
    culturalTip: "In Australia, tipping is appreciated but not mandatory. 10% is generous.",
    culturalTipPt: "Na Austrália, gorjeta é apreciada mas não obrigatória. 10% é generoso.",
    specificMetric: "Social conversation fluency",
    specificMetricPt: "Fluência em conversa social",
    isGospelOnly: false,
    accent: "australian",
  },
  {
    id: "business",
    title: "Business Meeting",
    titlePt: "Reunião de Negócios",
    emoji: "💼",
    context: "You're presenting your startup to potential investors in Toronto. Q&A after the pitch.",
    contextPt: "Você está apresentando sua startup para investidores potenciais em Toronto. Perguntas e respostas após o pitch.",
    openingLine: "Thank you for coming in today. We've reviewed your deck. Tell us about your market.",
    stages: ["Pitch summary — 60 seconds on what your company does", "Hard questions — 'Why should we invest now? Who is your competition?'", "Negotiation — terms, timeline, next steps", "Close — how to follow up professionally"],
    vocabPanel: ["pitch", "equity", "traction", "scalable", "due diligence"],
    culturalTip: "Canadian investors are direct but polite. Back every claim with a number.",
    culturalTipPt: "Investidores canadenses são diretos mas educados. Confirme cada afirmação com um número.",
    specificMetric: "Professional persuasion",
    specificMetricPt: "Persuasão profissional",
    isGospelOnly: false,
    accent: "canadian",
  },
  {
    id: "doctor",
    title: "Doctor / Pharmacy",
    titlePt: "Médico / Farmácia",
    emoji: "🏥",
    context: "You're in Dublin feeling unwell and need to visit a walk-in clinic.",
    contextPt: "Você está em Dublin se sentindo mal e precisa visitar uma clínica aberta.",
    openingLine: "Hi there, how can I help you today?",
    stages: ["Describe symptoms — pain level, duration, location", "Answer doctor's questions — allergies, medications, medical history", "Understand prescription — dosage, frequency, side effects", "Pharmacy — pick up medication, ask questions about instructions"],
    vocabPanel: ["symptoms", "prescription", "dosage", "allergies", "diagnosis"],
    culturalTip: "In Ireland, GPs expect you to describe symptoms clearly. 'I feel a bit off' is too vague.",
    culturalTipPt: "Na Irlanda, médicos esperam que você descreva sintomas claramente. 'I feel a bit off' é vago demais.",
    specificMetric: "Medical clarity",
    specificMetricPt: "Clareza médica",
    isGospelOnly: false,
    accent: "irish",
  },
  {
    id: "university",
    title: "University / Academic",
    titlePt: "Universidade / Acadêmico",
    emoji: "🎓",
    context: "You're enrolling at a university in the UK and meeting with your academic advisor.",
    contextPt: "Você está se matriculando em uma universidade no Reino Unido e se reunindo com seu orientador acadêmico.",
    openingLine: "Welcome! Let's go over your course selections for this semester.",
    stages: ["Introduce yourself — background, goals, prior education", "Choose modules — ask about workload, exams, coursework", "Problem — one required class is full, negotiate alternatives", "Office hours — schedule follow-up, ask about tutoring resources"],
    vocabPanel: ["module", "dissertation", "coursework", "tutorial", "prerequisites"],
    culturalTip: "UK professors prefer 'tutor meetings' to 'office hours'. Always email to schedule first.",
    culturalTipPt: "Professores do Reino Unido preferem 'tutor meetings' a 'office hours'. Sempre envie um email para agendar primeiro.",
    specificMetric: "Academic vocabulary",
    specificMetricPt: "Vocabulário acadêmico",
    isGospelOnly: false,
    accent: "british",
  },
  {
    id: "shopping",
    title: "Shopping / Customer Service",
    titlePt: "Compras / Atendimento ao Cliente",
    emoji: "🛒",
    context: "You bought a jacket in New York and need to return it. The clerk is not being helpful.",
    contextPt: "Você comprou uma jaqueta em Nova York e precisa devolvê-la. O atendente não está sendo prestativo.",
    openingLine: "Hi, welcome back! What can I do for you?",
    stages: ["Explain the problem — wrong size, defect, or changed mind", "Handle resistance — store policy pushback", "Escalate politely — ask for manager", "Resolution — refund, store credit, or exchange"],
    vocabPanel: ["receipt", "defective", "store credit", "exchange", "escalate"],
    culturalTip: "In the US, 'I'd like to speak with a manager' is a normal and accepted phrase. Say it calmly.",
    culturalTipPt: "Nos EUA, 'I'd like to speak with a manager' é uma frase normal e aceita. Diga-a com calma.",
    specificMetric: "Polite assertiveness",
    specificMetricPt: "Assertividade educada",
    isGospelOnly: false,
    accent: "american",
  },
  {
    id: "emergency",
    title: "Emergency / Police",
    titlePt: "Emergência / Polícia",
    emoji: "🚨",
    context: "Your bag was stolen in a tourist area. You need to report it to police and call your bank.",
    contextPt: "Sua bolsa foi roubada em uma área turística. Você precisa registrar um boletim de ocorrência e ligar para o banco.",
    openingLine: "Police department, how can I help you?",
    stages: ["Report theft — describe what happened, location, time", "Describe suspect — appearance, clothing", "Get a report number for insurance", "Call bank — report stolen card, freeze account"],
    vocabPanel: ["theft", "suspect", "incident report", "fraud", "freeze account"],
    culturalTip: "When reporting to police, speak slowly and clearly. Ask them to repeat if needed — this is expected and normal.",
    culturalTipPt: "Ao registrar ocorrência, fale devagar e claramente. Peça para repetir se necessário — isso é esperado e normal.",
    specificMetric: "Communication under stress",
    specificMetricPt: "Comunicação em situação de estresse",
    isGospelOnly: false,
    accent: "irish",
  },
  {
    id: "sermon",
    title: "Preaching a Sermon",
    titlePt: "Pregando um Sermão",
    emoji: "🎤",
    context: "You are preaching a 2-minute gospel message at a church in London.",
    contextPt: "Você está pregando uma mensagem do evangelho de 2 minutos em uma igreja em Londres.",
    openingLine: "The floor is yours. The congregation is ready.",
    stages: ["Opening — greet and introduce your theme", "Scripture — quote and explain one verse", "Invitation — call to action or altar call", "Prayer — close with a spoken prayer"],
    vocabPanel: ["congregation", "scripture", "redemption", "testimony", "intercession"],
    culturalTip: "In UK churches, preachers are expected to be clear and concise. Use simple English for international congregations.",
    culturalTipPt: "Em igrejas do Reino Unido, pregadores devem ser claros e concisos. Use inglês simples para congregações internacionais.",
    specificMetric: "Gospel clarity",
    specificMetricPt: "Clareza do Evangelho",
    isGospelOnly: true,
    accent: "british",
  },
  {
    id: "evangelism",
    title: "Street Evangelism",
    titlePt: "Evangelismo de Rua",
    emoji: "🌐",
    context: "You approach someone on a street in Dublin to share the gospel.",
    contextPt: "Você aborda alguém em uma rua em Dublin para compartilhar o evangelho.",
    openingLine: "Hey, sorry to bother you — do you have a second?",
    stages: ["Opening — break the ice naturally", "Bridge — transition to spiritual conversation", "Share — present the gospel simply", "Invite — church, Bible, prayer"],
    vocabPanel: ["salvation", "eternity", "faith", "forgiveness", "invitation"],
    culturalTip: "In Ireland, spiritual conversations require genuine curiosity. Listen more than you speak at first.",
    culturalTipPt: "Na Irlanda, conversas espirituais exigem curiosidade genuína. Ouça mais do que fala no começo.",
    specificMetric: "Natural approach score",
    specificMetricPt: "Naturalidade na abordagem",
    isGospelOnly: true,
    accent: "irish",
  },
];

router.get("/simulations", async (req, res): Promise<void> => {
  res.json(SCENARIOS);
});

router.post("/simulations/:id/score", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = SaveSimulationScoreBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [score] = await db.insert(simulationScoresTable).values({
    userId: DEFAULT_USER_ID,
    scenarioId: raw,
    fluencyScore: parsed.data.fluencyScore,
    pronunciationScore: parsed.data.pronunciationScore,
    vocabularyScore: parsed.data.vocabularyScore,
    specificScore: parsed.data.specificScore,
    durationSeconds: parsed.data.durationSeconds ?? null,
  }).returning();

  res.json({
    id: score.id,
    scenarioId: score.scenarioId,
    fluencyScore: score.fluencyScore,
    pronunciationScore: score.pronunciationScore,
    vocabularyScore: score.vocabularyScore,
    specificScore: score.specificScore,
    durationSeconds: score.durationSeconds,
    createdAt: score.createdAt.toISOString(),
  });
});

router.get("/simulations/scores", async (req, res): Promise<void> => {
  const scores = await db.select().from(simulationScoresTable)
    .where(eq(simulationScoresTable.userId, DEFAULT_USER_ID))
    .orderBy(simulationScoresTable.createdAt);

  res.json(scores.map(s => ({
    id: s.id,
    scenarioId: s.scenarioId,
    fluencyScore: s.fluencyScore,
    pronunciationScore: s.pronunciationScore,
    vocabularyScore: s.vocabularyScore,
    specificScore: s.specificScore,
    durationSeconds: s.durationSeconds,
    createdAt: s.createdAt.toISOString(),
  })));
});

export default router;
