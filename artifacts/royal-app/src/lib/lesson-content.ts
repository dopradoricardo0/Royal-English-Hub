export type LessonStep =
  | { type: 'intro'; emoji: string; hook: string; objectivePt: string; objectiveEn: string }
  | { type: 'multiple-choice'; question: string; questionPt: string; options: string[]; correctIndex: number; explanation: string; explanationPt: string }
  | { type: 'fill-blank'; before: string; after: string; answer: string; distractors: string[]; translationPt: string }
  | { type: 'sentence-builder'; words: string[]; translation: string; hint: string }
  | { type: 'tap-reveal'; prompt: string; cards: { word: string; meaning: string; example: string; examplePt: string }[] }
  | { type: 'speak-now'; phrase: string; phrasePt: string; tip: string; accent?: 'us' | 'uk' | 'au' }
  | { type: 'scenario'; scene: string; scenePt: string; exchanges: { role: 'ai' | 'user'; text: string; textPt: string }[]; userPrompt: string; userLine: string }
  | { type: 'accent-compare'; context: string; contextPt: string; pairs: { us: string; uk: string; label: string }[] }
  | { type: 'coach-tip'; message: string; messagePt: string; icon: string }

export interface LessonContent {
  lessonId: number
  destravaPrompt: string
  steps: LessonStep[]
}

const lessons: LessonContent[] = [
  {
    lessonId: 1,
    destravaPrompt: "Pretend you just met someone for the first time. Start a natural conversation with greetings and introductions.",
    steps: [
      {
        type: 'intro',
        emoji: '👋',
        hook: "In the next 5 minutes, you'll say your first real English sentences.",
        objectiveEn: "Master everyday greetings and self-introductions",
        objectivePt: "Dominar cumprimentos e apresentações em inglês"
      },
      {
        type: 'tap-reveal',
        prompt: "Tap each phrase to hear and learn it:",
        cards: [
          { word: "Good morning!", meaning: "Bom dia!", example: "Good morning! How are you?", examplePt: "Bom dia! Como vai você?" },
          { word: "Nice to meet you.", meaning: "Prazer em te conhecer.", example: "I'm Ana. Nice to meet you!", examplePt: "Sou Ana. Prazer em te conhecer!" },
          { word: "How are you?", meaning: "Como vai você?", example: "Hi! How are you doing?", examplePt: "Oi! Como você está indo?" },
          { word: "I'm doing well.", meaning: "Estou bem.", example: "I'm doing well, thanks for asking!", examplePt: "Estou bem, obrigada por perguntar!" }
        ]
      },
      {
        type: 'multiple-choice',
        question: "Someone says: 'Nice to meet you!' — What's the best response?",
        questionPt: "Alguém diz: 'Nice to meet you!' — Qual é a melhor resposta?",
        options: ["Nice to meet you too!", "Good morning!", "See you later!", "What is your name?"],
        correctIndex: 0,
        explanation: "'Nice to meet you too!' is the natural reply — always echo the courtesy!",
        explanationPt: "'Nice to meet you too!' é a resposta natural — sempre retribua a gentileza!"
      },
      {
        type: 'fill-blank',
        before: "Hi! My name",
        after: "Ana. I'm from Brazil.",
        answer: "is",
        distractors: ["am", "are", "be"],
        translationPt: "Oi! Meu nome é Ana. Sou do Brasil."
      },
      {
        type: 'sentence-builder',
        words: ["meet", "Nice", "to", "you"],
        translation: "Prazer em te conhecer.",
        hint: "Start with 'Nice'"
      },
      {
        type: 'accent-compare',
        context: "Listen to how these common words differ between American and British English:",
        contextPt: "Ouça como essas palavras comuns diferem entre o inglês americano e britânico:",
        pairs: [
          { us: "Hey! / Hi!", uk: "Hello! / Hiya!", label: "Informal greeting" },
          { us: "How are you doing?", uk: "How do you do? / You alright?", label: "Asking how someone is" }
        ]
      },
      {
        type: 'speak-now',
        phrase: "Hi! My name is [your name]. Nice to meet you!",
        phrasePt: "Oi! Meu nome é [seu nome]. Prazer em te conhecer!",
        tip: "Speak naturally — no need to be perfect. Confidence matters more than perfection!",
        accent: 'us'
      },
      {
        type: 'scenario',
        scene: "You just arrived at an international conference. Someone approaches you.",
        scenePt: "Você acabou de chegar a uma conferência internacional. Alguém se aproxima.",
        exchanges: [
          { role: 'ai', text: "Hi there! I don't think we've met. I'm James, from Canada.", textPt: "Olá! Acho que não nos conhecemos. Sou James, do Canadá." },
          { role: 'user', text: "Hi James! I'm [your name]. Nice to meet you!", textPt: "Oi James! Sou [seu nome]. Prazer em te conhecer!" },
          { role: 'ai', text: "Nice to meet you too! Where are you from?", textPt: "Prazer também! De onde você é?" }
        ],
        userPrompt: "James asks where you're from. Tell him you're from Brazil!",
        userLine: "I'm from Brazil. It's beautiful there — you should visit sometime!"
      },
      {
        type: 'coach-tip',
        icon: '🔥',
        message: "You nailed it! Native speakers love when learners use full phrases like 'Nice to meet you too!' It instantly sounds more natural.",
        messagePt: "Você arrasom! Falantes nativos adoram quando estudantes usam frases completas como 'Nice to meet you too!' Soa muito mais natural."
      }
    ]
  },
  {
    lessonId: 2,
    destravaPrompt: "You are at a coffee shop in New York. Order your favourite drink and make small talk with the barista.",
    steps: [
      {
        type: 'intro',
        emoji: '☕',
        hook: "Numbers in English unlock ordering food, paying, and so much more.",
        objectiveEn: "Count, tell the time, and use numbers in daily life",
        objectivePt: "Contar, dizer as horas e usar números no dia a dia"
      },
      {
        type: 'tap-reveal',
        prompt: "Master these essential numbers:",
        cards: [
          { word: "One, Two, Three", meaning: "Um, Dois, Três", example: "Table for three, please.", examplePt: "Mesa para três, por favor." },
          { word: "Ten / Twenty / Hundred", meaning: "Dez / Vinte / Cem", example: "That's twenty dollars.", examplePt: "São vinte dólares." },
          { word: "First / Second / Third", meaning: "Primeiro / Segundo / Terceiro", example: "Take the first left.", examplePt: "Pegue a primeira à esquerda." },
          { word: "Half past / Quarter to", meaning: "E meia / Faltam 15", example: "Meet me at half past two.", examplePt: "Me encontre às duas e meia." }
        ]
      },
      {
        type: 'multiple-choice',
        question: "The coffee costs $4.50. What do you say?",
        questionPt: "O café custa $4,50. O que você diz?",
        options: ["Four dollars fifty, please.", "Four and five zero.", "Forty-five dollars.", "Four fifty!"],
        correctIndex: 0,
        explanation: "'Four dollars fifty' is the most natural way to say $4.50 in everyday speech.",
        explanationPt: "'Four dollars fifty' é a forma mais natural de dizer $4,50 no dia a dia."
      },
      {
        type: 'fill-blank',
        before: "It's",
        after: "o'clock in the morning.",
        answer: "seven",
        distractors: ["sevens", "the seven", "seventh"],
        translationPt: "São sete horas da manhã."
      },
      {
        type: 'sentence-builder',
        words: ["dollars", "fifty", "That's", "please", "four"],
        translation: "São quatro dólares e cinquenta, por favor.",
        hint: "Start with 'That's'"
      },
      {
        type: 'speak-now',
        phrase: "I'd like one large coffee, please. That's four fifty.",
        phrasePt: "Eu gostaria de um café grande, por favor. São quatro e cinquenta.",
        tip: "Stress the NUMBER clearly. Native speakers drop the 'dollars' often — 'four fifty' is perfectly natural!",
        accent: 'us'
      },
      {
        type: 'scenario',
        scene: "You're ordering at a busy NYC coffee shop.",
        scenePt: "Você está pedindo em um movimentado café de Nova York.",
        exchanges: [
          { role: 'ai', text: "Hi! What can I get for you today?", textPt: "Oi! O que posso pegar para você hoje?" },
          { role: 'user', text: "One large latte, please.", textPt: "Um café latte grande, por favor." },
          { role: 'ai', text: "Sure! That'll be five seventy-five. Name for the order?", textPt: "Claro! Serão cinco e setenta e cinco. Nome para o pedido?" }
        ],
        userPrompt: "The barista asks for your name. Give them your name!",
        userLine: "It's [your name]. Thank you!"
      },
      {
        type: 'coach-tip',
        icon: '⚡',
        message: "Pro tip: Americans often say 'bucks' instead of 'dollars'. 'Five bucks' sounds very natural!",
        messagePt: "Dica profissional: Americanos frequentemente dizem 'bucks' em vez de 'dollars'. 'Five bucks' soa muito natural!"
      }
    ]
  },
  {
    lessonId: 3,
    destravaPrompt: "Your friend is visiting your city for the first time. Give them directions to a famous landmark.",
    steps: [
      {
        type: 'intro',
        emoji: '🗣️',
        hook: "The #1 mistake Brazilians make in English? Thinking too long before speaking. Let's fix that right now.",
        objectiveEn: "Build confidence to speak without overthinking",
        objectivePt: "Construir confiança para falar sem pensar demais"
      },
      {
        type: 'tap-reveal',
        prompt: "These filler phrases buy you time and sound natural:",
        cards: [
          { word: "Well...", meaning: "Bem... / Então...", example: "Well, I think it's on the right.", examplePt: "Bem, acho que é à direita." },
          { word: "Actually...", meaning: "Na verdade...", example: "Actually, I was just thinking about that.", examplePt: "Na verdade, estava pensando nisso." },
          { word: "You know what I mean?", meaning: "Você entende o que quero dizer?", example: "It's like a mix, you know what I mean?", examplePt: "É tipo uma mistura, sabe o que quero dizer?" },
          { word: "Let me think...", meaning: "Deixa eu pensar...", example: "Let me think... yes, turn left!", examplePt: "Deixa eu pensar... sim, vire à esquerda!" }
        ]
      },
      {
        type: 'multiple-choice',
        question: "You don't know the answer immediately. What's the most natural thing to say?",
        questionPt: "Você não sabe a resposta imediatamente. O que é mais natural dizer?",
        options: ["Well, let me think about that...", "I no know.", "Sorry I cannot speak.", "Please wait one moment sir."],
        correctIndex: 0,
        explanation: "Fillers like 'Well, let me think...' show fluency — they give you time and keep the conversation flowing!",
        explanationPt: "Palavras de preenchimento como 'Well, let me think...' mostram fluência — elas te dão tempo e mantêm a conversa fluindo!"
      },
      {
        type: 'sentence-builder',
        words: ["know", "what", "mean?", "you", "You"],
        translation: "Você entende o que eu quero dizer?",
        hint: "Start with 'You know'"
      },
      {
        type: 'speak-now',
        phrase: "Well, actually... I think it's about two blocks from here. You know what I mean?",
        phrasePt: "Bem, na verdade... acho que é a uns dois quarteirões daqui. Entende o que quero dizer?",
        tip: "Don't rush! Fillers are your best friend. The pause before 'actually' is perfectly natural.",
        accent: 'us'
      },
      {
        type: 'scenario',
        scene: "A tourist stops you on the street and asks for directions.",
        scenePt: "Um turista te para na rua e pede direções.",
        exchanges: [
          { role: 'ai', text: "Excuse me! Do you know where the nearest subway station is?", textPt: "Com licença! Você sabe onde fica a estação de metrô mais próxima?" },
          { role: 'user', text: "Well, let me think... Yes! It's about three blocks that way.", textPt: "Bem, deixa eu pensar... Sim! São cerca de três quarteirões por ali." },
          { role: 'ai', text: "Oh great! Should I turn left or right at the corner?", textPt: "Que ótimo! Devo virar à esquerda ou à direita na esquina?" }
        ],
        userPrompt: "Tell them to turn left at the corner!",
        userLine: "Turn left at the corner, and you'll see it right away. You can't miss it!"
      },
      {
        type: 'coach-tip',
        icon: '💪',
        message: "Almost perfect! 'You can't miss it!' is a super natural phrase. Start using it this week!",
        messagePt: "Quase perfeito! 'You can't miss it!' é uma frase super natural. Comece a usá-la essa semana!"
      }
    ]
  },
  {
    lessonId: 4,
    destravaPrompt: "You're being interviewed for a job at an international company. Introduce yourself and talk about your experience.",
    steps: [
      {
        type: 'intro',
        emoji: '💼',
        hook: "The words you use at work either open doors — or close them. Let's open every door.",
        objectiveEn: "Sound professional in meetings and work conversations",
        objectivePt: "Soar profissional em reuniões e conversas de trabalho"
      },
      {
        type: 'tap-reveal',
        prompt: "Essential business vocabulary — tap to master:",
        cards: [
          { word: "Let's circle back on that.", meaning: "Vamos retomar isso depois.", example: "Let's circle back on that after lunch.", examplePt: "Vamos retomar isso depois do almoço." },
          { word: "Can you take the lead on this?", meaning: "Você pode liderar isso?", example: "Can you take the lead on the presentation?", examplePt: "Você pode liderar a apresentação?" },
          { word: "I'll follow up with you.", meaning: "Entrarei em contato.", example: "I'll follow up with you by end of day.", examplePt: "Entrarei em contato até o fim do dia." },
          { word: "To be honest with you...", meaning: "Para ser honesto com você...", example: "To be honest with you, the deadline is tight.", examplePt: "Para ser honesto com você, o prazo é apertado." }
        ]
      },
      {
        type: 'multiple-choice',
        question: "In a meeting, someone asks for your opinion. What's the most professional opener?",
        questionPt: "Em uma reunião, alguém pede sua opinião. Qual é a abertura mais profissional?",
        options: ["That's a great point. I'd also add that...", "I think maybe perhaps possibly...", "Yes. No. I agree.", "Can you repeat? I was not listening."],
        correctIndex: 0,
        explanation: "Acknowledging someone's point first ('That's a great point') shows you're an active, respectful listener.",
        explanationPt: "Reconhecer o ponto de alguém primeiro ('That's a great point') mostra que você é um ouvinte ativo e respeitoso."
      },
      {
        type: 'fill-blank',
        before: "I'll",
        after: "up with you after the meeting.",
        answer: "follow",
        distractors: ["call", "speak", "catch"],
        translationPt: "Entrarei em contato com você depois da reunião."
      },
      {
        type: 'accent-compare',
        context: "Business English has key vocabulary differences between US and UK workplaces:",
        contextPt: "O inglês corporativo tem diferenças de vocabulário entre ambientes de trabalho americanos e britânicos:",
        pairs: [
          { us: "Resume", uk: "CV (Curriculum Vitae)", label: "Job application document" },
          { us: "Vacation", uk: "Holiday", label: "Time off work" },
          { us: "Cell phone", uk: "Mobile", label: "Your phone" }
        ]
      },
      {
        type: 'speak-now',
        phrase: "That's a great point. I'd also add that we should circle back on the timeline after our review.",
        phrasePt: "Ótimo ponto. Eu acrescentaria que devemos retomar o cronograma após nossa revisão.",
        tip: "In business English, pace yourself — speak slower and clearer than you think you need to. Authority comes from clarity!",
        accent: 'uk'
      },
      {
        type: 'scenario',
        scene: "You're in a job interview at an international tech company.",
        scenePt: "Você está em uma entrevista de emprego em uma empresa de tecnologia internacional.",
        exchanges: [
          { role: 'ai', text: "Tell me about yourself and your experience.", textPt: "Me fale sobre você e sua experiência." },
          { role: 'user', text: "Of course! I have 5 years of experience in software development. I've led several cross-functional teams...", textPt: "Com certeza! Tenho 5 anos de experiência em desenvolvimento de software. Já liderei várias equipes multifuncionais..." },
          { role: 'ai', text: "Impressive! What's your greatest professional achievement?", textPt: "Impressionante! Qual é a sua maior conquista profissional?" }
        ],
        userPrompt: "Share your biggest achievement. Make it specific and impactful!",
        userLine: "My greatest achievement was leading a project that increased our team's efficiency by 40% in just three months."
      },
      {
        type: 'coach-tip',
        icon: '🌟',
        message: "That interview answer was brilliant! Using specific numbers like '40%' and '3 months' makes your answer incredibly powerful.",
        messagePt: "Essa resposta de entrevista foi brilhante! Usar números específicos como '40%' e '3 meses' torna sua resposta incrivelmente poderosa."
      }
    ]
  },
  {
    lessonId: 5,
    destravaPrompt: "You're on holiday in London and strike up a conversation with a local at a pub. Chat about culture, food, and travel.",
    steps: [
      {
        type: 'intro',
        emoji: '🇬🇧',
        hook: "British English sounds different — and it's beautiful. Today you'll understand and speak it confidently.",
        objectiveEn: "Navigate British English accents and vocabulary",
        objectivePt: "Navegar sotaques e vocabulário do inglês britânico"
      },
      {
        type: 'tap-reveal',
        prompt: "British slang that will blow your mind:",
        cards: [
          { word: "Brilliant!", meaning: "Incrível! / Ótimo!", example: "That movie was absolutely brilliant!", examplePt: "Esse filme foi absolutamente incrível!" },
          { word: "Cheers!", meaning: "Obrigado! / Saúde!", example: "Cheers for the help, mate!", examplePt: "Obrigado pela ajuda, cara!" },
          { word: "Fancy a cuppa?", meaning: "Quer um chá/café?", example: "Fancy a cuppa before we head out?", examplePt: "Quer um chazinho antes de sairmos?" },
          { word: "It's a bit dodgy.", meaning: "É um pouco suspeito/duvidoso.", example: "That neighbourhood is a bit dodgy at night.", examplePt: "Aquele bairro é um pouco suspeito à noite." }
        ]
      },
      {
        type: 'multiple-choice',
        question: "A British friend says 'Fancy a cuppa?' — What are they offering?",
        questionPt: "Um amigo britânico diz 'Fancy a cuppa?' — O que eles estão oferecendo?",
        options: ["A hot drink (tea or coffee)", "A cupcake", "A cup race", "A card game"],
        correctIndex: 0,
        explanation: "'Cuppa' is short for 'cup of tea' — the most British thing ever. The answer is always tea!",
        explanationPt: "'Cuppa' é a abreviação de 'cup of tea' — a coisa mais britânica de todas. A resposta é sempre chá!"
      },
      {
        type: 'accent-compare',
        context: "Same meaning, totally different words — British vs American English:",
        contextPt: "Mesmo significado, palavras completamente diferentes — inglês britânico vs americano:",
        pairs: [
          { us: "Apartment", uk: "Flat", label: "Where you live" },
          { us: "Elevator", uk: "Lift", label: "Goes up and down" },
          { us: "Chips / Fries", uk: "Crisps / Chips", label: "Potato snacks" },
          { us: "Trash / Garbage", uk: "Rubbish / Bin", label: "Waste" }
        ]
      },
      {
        type: 'sentence-builder',
        words: ["absolutely", "was", "That", "brilliant!"],
        translation: "Isso foi absolutamente incrível!",
        hint: "Start with 'That'"
      },
      {
        type: 'speak-now',
        phrase: "Cheers! That's brilliant. Fancy a cuppa before we head off?",
        phrasePt: "Obrigado! Isso é incrível. Quer um chazinho antes de irmos?",
        tip: "For British accent: keep your vowels long and flat, and drop the 'r' at end of words. 'Watah' not 'Water'!",
        accent: 'uk'
      },
      {
        type: 'scenario',
        scene: "You're at a pub in London. A friendly local starts a chat.",
        scenePt: "Você está em um pub em Londres. Um local amigável começa uma conversa.",
        exchanges: [
          { role: 'ai', text: "You're not from around here, are you? Where are you from?", textPt: "Você não é daqui, não é? De onde você é?" },
          { role: 'user', text: "Ha! You guessed it. I'm from Brazil. First time in London!", textPt: "Ha! Você adivinhou. Sou do Brasil. Primeira vez em Londres!" },
          { role: 'ai', text: "Brilliant! What do you think of it so far?", textPt: "Incrível! O que você está achando até agora?" }
        ],
        userPrompt: "Tell them what you love most about London so far!",
        userLine: "It's absolutely amazing! I love the history — and cheers for the tip about this pub, it's brilliant!"
      },
      {
        type: 'coach-tip',
        icon: '🎉',
        message: "You used 'cheers' and 'brilliant' naturally — a local would think you're already fluent! Keep it up!",
        messagePt: "Você usou 'cheers' e 'brilliant' naturalmente — um local pensaria que você já é fluente! Continue assim!"
      }
    ]
  },
  {
    lessonId: 6,
    destravaPrompt: "You are at a doctor's appointment in a foreign country. Describe your symptoms and ask about your treatment options.",
    steps: [
      {
        type: 'intro',
        emoji: '🏥',
        hook: "Speaking English at a doctor or in an emergency could save your life. This lesson prepares you for exactly that.",
        objectiveEn: "Communicate health needs and understand medical English",
        objectivePt: "Comunicar necessidades de saúde e entender inglês médico"
      },
      {
        type: 'tap-reveal',
        prompt: "Health vocabulary you must know:",
        cards: [
          { word: "I have a headache.", meaning: "Estou com dor de cabeça.", example: "I have a terrible headache since this morning.", examplePt: "Estou com uma dor de cabeça terrível desde esta manhã." },
          { word: "I'm allergic to...", meaning: "Sou alérgico a...", example: "I'm allergic to penicillin.", examplePt: "Sou alérgico à penicilina." },
          { word: "I feel dizzy.", meaning: "Estou me sentindo tonto.", example: "I feel very dizzy when I stand up.", examplePt: "Fico muito tonto quando me levanto." },
          { word: "Prescription", meaning: "Receita médica", example: "I need a prescription for this medication.", examplePt: "Preciso de uma receita médica para este medicamento." }
        ]
      },
      {
        type: 'multiple-choice',
        question: "The doctor asks 'Any allergies?' — What should you say?",
        questionPt: "O médico pergunta 'Alguma alergia?' — O que você deve dizer?",
        options: ["Yes, I'm allergic to penicillin.", "No, I don't have allergies things.", "I am not having any allergy.", "Allergies? No."],
        correctIndex: 0,
        explanation: "'Yes, I'm allergic to [thing]' is the clear, natural medical response. Always be specific about allergies!",
        explanationPt: "'Yes, I'm allergic to [coisa]' é a resposta médica clara e natural. Sempre seja específico sobre alergias!"
      },
      {
        type: 'fill-blank',
        before: "I've had this",
        after: "for three days now.",
        answer: "pain",
        distractors: ["paining", "ache", "hurt"],
        translationPt: "Estou com essa dor há três dias."
      },
      {
        type: 'speak-now',
        phrase: "I have a sharp pain in my lower back. It started two days ago and gets worse when I sit down.",
        phrasePt: "Tenho uma dor aguda na parte inferior das costas. Começou há dois dias e piora quando me sento.",
        tip: "In medical settings, be very specific: say WHERE it hurts, WHEN it started, and WHAT makes it worse or better.",
        accent: 'us'
      },
      {
        type: 'scenario',
        scene: "You're at an urgent care clinic in the USA.",
        scenePt: "Você está em uma clínica de atendimento de urgência nos EUA.",
        exchanges: [
          { role: 'ai', text: "Good morning! What brings you in today?", textPt: "Bom dia! O que te traz aqui hoje?" },
          { role: 'user', text: "Hi doctor. I have a terrible headache and I feel nauseous.", textPt: "Oi doutor. Estou com uma dor de cabeça terrível e me sinto enjoado." },
          { role: 'ai', text: "I see. How long have you had these symptoms?", textPt: "Entendo. Há quanto tempo você tem esses sintomas?" }
        ],
        userPrompt: "Tell the doctor how long you've had the symptoms and any other details!",
        userLine: "It started yesterday evening. I also feel dizzy, and bright light makes it worse. I'm not allergic to any medications."
      },
      {
        type: 'coach-tip',
        icon: '❤️',
        message: "You described symptoms perfectly! Remember: always mention your allergies unprompted — it could be critically important.",
        messagePt: "Você descreveu os sintomas perfeitamente! Lembre-se: sempre mencione suas alergias sem ser perguntado — pode ser criticamente importante."
      }
    ]
  },
  {
    lessonId: 7,
    destravaPrompt: "You're chatting with an English-speaking Christian at your church's international event. Share your faith and invite them to the next service.",
    steps: [
      {
        type: 'intro',
        emoji: '✝️',
        hook: "Your faith is a superpower for English fluency. Sharing it naturally opens the most powerful conversations.",
        objectiveEn: "Share your faith and testimony naturally in English",
        objectivePt: "Compartilhar sua fé e testemunho naturalmente em inglês"
      },
      {
        type: 'tap-reveal',
        prompt: "Faith vocabulary that will transform your ministry:",
        cards: [
          { word: "I have a testimony to share.", meaning: "Tenho um testemunho para compartilhar.", example: "I have a testimony to share about God's faithfulness.", examplePt: "Tenho um testemunho para compartilhar sobre a fidelidade de Deus." },
          { word: "God has been good to me.", meaning: "Deus tem sido bom comigo.", example: "Through everything, God has been good to me.", examplePt: "Em tudo, Deus tem sido bom comigo." },
          { word: "I'm grateful for...", meaning: "Sou grato por...", example: "I'm grateful for this community.", examplePt: "Sou grato por esta comunidade." },
          { word: "Would you like to come to our church?", meaning: "Gostaria de vir à nossa igreja?", example: "Would you like to come to our church this Sunday?", examplePt: "Gostaria de vir à nossa igreja neste domingo?" }
        ]
      },
      {
        type: 'multiple-choice',
        question: "Someone asks 'What's your church like?' — What's the best answer?",
        questionPt: "Alguém pergunta 'Como é sua igreja?' — Qual é a melhor resposta?",
        options: ["It's a warm, welcoming community — we'd love to have you visit!", "It is a church with many people.", "We have building and pastor.", "It's okay I think."],
        correctIndex: 0,
        explanation: "Invite with warmth and a direct invitation! 'We'd love to have you' is the most welcoming phrase in English.",
        explanationPt: "Convide com calor e um convite direto! 'We'd love to have you' é a frase mais acolhedora em inglês."
      },
      {
        type: 'speak-now',
        phrase: "God has been so good to me. I have a testimony to share — it completely changed my life.",
        phrasePt: "Deus tem sido tão bom comigo. Tenho um testemunho para compartilhar — ele mudou minha vida completamente.",
        tip: "When sharing faith in English, speak slowly and from the heart. Sincerity overcomes any accent or grammar issue!",
        accent: 'uk'
      },
      {
        type: 'scenario',
        scene: "You meet an English-speaking visitor at your church's international event.",
        scenePt: "Você encontra um visitante falante de inglês no evento internacional da sua igreja.",
        exchanges: [
          { role: 'ai', text: "Hi! This is my first time at this church. It feels really welcoming!", textPt: "Oi! É minha primeira vez nesta igreja. Parece muito acolhedora!" },
          { role: 'user', text: "Welcome! God has been so good to us here. I'm so glad you came!", textPt: "Bem-vindo! Deus tem sido tão bom para nós aqui. Fico tão feliz que você veio!" },
          { role: 'ai', text: "Thank you! Do you have a favourite Bible verse?", textPt: "Obrigado! Você tem um versículo bíblico favorito?" }
        ],
        userPrompt: "Share your favourite Bible verse in English!",
        userLine: "Yes! Jeremiah 29:11 — 'For I know the plans I have for you, plans to prosper you and not to harm you.' It gives me so much hope."
      },
      {
        type: 'coach-tip',
        icon: '🙏',
        message: "Sharing scripture in English is powerful! Memorising just 5 key verses will open extraordinary conversations on the mission field.",
        messagePt: "Compartilhar as escrituras em inglês é poderoso! Memorizar apenas 5 versículos-chave abrirá conversas extraordinárias no campo missionário."
      }
    ]
  },
  {
    lessonId: 8,
    destravaPrompt: "You are calling customer service to complain about a product that arrived damaged. Be assertive but polite.",
    steps: [
      {
        type: 'intro',
        emoji: '📞',
        hook: "Phone calls in English scare most learners. After this lesson, you'll handle any call with confidence.",
        objectiveEn: "Handle phone calls, complaints, and formal requests",
        objectivePt: "Lidar com chamadas telefônicas, reclamações e solicitações formais"
      },
      {
        type: 'tap-reveal',
        prompt: "Telephone English — master these phrases:",
        cards: [
          { word: "May I speak with...?", meaning: "Posso falar com...?", example: "May I speak with the manager, please?", examplePt: "Posso falar com o gerente, por favor?" },
          { word: "I'm calling regarding...", meaning: "Estou ligando sobre...", example: "I'm calling regarding my recent order.", examplePt: "Estou ligando sobre meu pedido recente." },
          { word: "Could you hold for a moment?", meaning: "Pode aguardar um momento?", example: "Could you hold for a moment while I check?", examplePt: "Pode aguardar um momento enquanto eu verifico?" },
          { word: "I'd like to make a complaint.", meaning: "Gostaria de fazer uma reclamação.", example: "I'd like to make a complaint about my delivery.", examplePt: "Gostaria de fazer uma reclamação sobre minha entrega." }
        ]
      },
      {
        type: 'multiple-choice',
        question: "You're put on hold. What do you say when they come back?",
        questionPt: "Você fica em espera. O que você diz quando eles voltam?",
        options: ["Thank you for holding. I wanted to follow up on my issue.", "Hello! I was waiting!", "Why you put me on hold?", "Okay fine whatever."],
        correctIndex: 0,
        explanation: "Staying calm and polite gets results faster. 'Thank you for holding' signals you're a composed, professional caller.",
        explanationPt: "Manter a calma e educação resolve as coisas mais rápido. 'Thank you for holding' sinaliza que você é um chamador calmo e profissional."
      },
      {
        type: 'fill-blank',
        before: "I'm calling",
        after: "my recent order #12345.",
        answer: "regarding",
        distractors: ["about of", "for", "because"],
        translationPt: "Estou ligando sobre meu pedido recente #12345."
      },
      {
        type: 'sentence-builder',
        words: ["complaint", "like", "make", "I'd", "to", "a"],
        translation: "Gostaria de fazer uma reclamação.",
        hint: "Start with 'I'd'"
      },
      {
        type: 'speak-now',
        phrase: "Good afternoon. I'm calling regarding order number 12345. The item arrived damaged and I'd like to request a replacement.",
        phrasePt: "Boa tarde. Estou ligando sobre o pedido número 12345. O item chegou danificado e gostaria de solicitar uma substituição.",
        tip: "On the phone: speak slightly slower than normal, be direct about what you NEED (not just what went wrong), and always have your order number ready!",
        accent: 'us'
      },
      {
        type: 'scenario',
        scene: "You call customer service about a damaged delivery.",
        scenePt: "Você liga para o serviço ao cliente sobre uma entrega danificada.",
        exchanges: [
          { role: 'ai', text: "Thank you for calling ShopPlus. How may I assist you today?", textPt: "Obrigado por ligar para a ShopPlus. Como posso ajudá-lo hoje?" },
          { role: 'user', text: "Good afternoon. I'm calling regarding order 12345. The product arrived damaged.", textPt: "Boa tarde. Estou ligando sobre o pedido 12345. O produto chegou danificado." },
          { role: 'ai', text: "I'm very sorry to hear that. Would you prefer a refund or a replacement?", textPt: "Lamento muito ouvir isso. Você prefere um reembolso ou uma substituição?" }
        ],
        userPrompt: "Ask for a replacement and ask when it will arrive!",
        userLine: "I'd prefer a replacement, please. Could you also tell me the estimated delivery time? I need it by Friday."
      },
      {
        type: 'coach-tip',
        icon: '🏆',
        message: "Week 1 complete! You've mastered greetings, numbers, confidence, business English, British slang, health vocabulary, faith conversations, and phone calls. You're unstoppable!",
        messagePt: "Semana 1 completa! Você dominou cumprimentos, números, confiança, inglês corporativo, gírias britânicas, vocabulário de saúde, conversas de fé e chamadas telefônicas. Você é imparável!"
      }
    ]
  }
]

export function getLessonContent(lessonId: number): LessonContent | null {
  return lessons.find(l => l.lessonId === lessonId) || null
}

export const COACH_MESSAGES = {
  correct: [
    "Brilliant! You nailed it! 🔥",
    "Perfect! That's exactly right! ⚡",
    "Excellent! You're on fire! 🎯",
    "Amazing! Native speakers would be impressed! 🌟"
  ],
  incorrect: [
    "Almost! Let's fix this together 👇",
    "Good try! Here's the natural way to say it:",
    "Close! The key difference is:",
    "No worries — this trips everyone up. Here's why:"
  ],
  speaking: [
    "Great attempt! 🎤 Keep practising!",
    "Your confidence is growing! 💪",
    "That's the spirit! 🔥 Say it louder next time!"
  ]
}
