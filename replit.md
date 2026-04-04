# Royal App

## Overview

Royal App is a premium, mobile-first English learning web app for Brazilian Portuguese speakers. It extends an 8-week English fluency method called "Destrava em 8 Semanas" with:

- **Adult Mode**: Dark navy (#0A0F1E) + gold (#C9A84C) premium coaching experience
- **Kids Zone**: Bright, playful theme (#FFFBF0) for children ages 4–12
- **Gospel Nations Hub**: Specialized missionary English training module

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **Frontend**: React + TypeScript + Tailwind CSS + Vite (artifacts/royal-app)
- **Backend**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM (primary backend data)
- **Auth**: Supabase Auth (graceful fallback to localStorage when keys missing)
- **Voice**: ElevenLabs TTS API + Web Speech API fallback
- **Routing**: Wouter
- **State**: React Query + React Context
- **Animations**: Framer Motion

## Royal Design Tokens (index.css)

| Token | Hex | Use |
|---|---|---|
| `--royal-navy` | `#0A0F1E` | Page background |
| `--royal-navy-card` | `#111827` | Card background |
| `--royal-navy-border` | `#1E2A3A` | Borders |
| `--royal-blue-mid` | `#283593` | Module cards, secondary buttons |
| `--royal-red` | `#C62828` | CTA buttons, progress bars |
| `--royal-red-vivid` | `#E53935` | Hover state |
| `--royal-gold` | `#C9A84C` | Active nav icons, XP bar, accents |
| `--royal-gold-light` | `#F5D17A` | Headings, highlighted text |

Tailwind utilities available: `bg-royal-navy`, `text-royal-gold`, `border-royal-red`, etc.

## Auth (Supabase)

- **Client**: `src/lib/supabase.ts` — graceful null when `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` not set
- **Hook**: `src/hooks/useAuth.ts` — signUp / signIn / signOut / updateProfile / addXP
- **Login page**: `/login`
- **Signup page**: `/signup`
- Required env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## Features

### Onboarding (4 Steps)
- Logo + tagline screen
- Accent selector (5 accents: American, British, Australian, Irish, Canadian) with audio preview
- Learning path choice (Destrava 8 Weeks or Royal Pro)
- Optional Gospel Nations + Kids Zone toggles

### Home Dashboard
- Streak counter + XP progress bar
- Daily Challenge card with gold animation
- Phrase of the Day with speaker button
- Week grid for lesson navigation

### Lessons
- Week 1–8 curriculum (seeded: Week 1 full, Weeks 2–3 partial)
- Lesson detail with content display and XP reward on completion

### Flashcards (Audio-First)
- Phase 1: Listen-only with pulsing gold waveform
- Phase 2: 3D card flip reveal (English + phonetic → Portuguese + example)
- Phase 3: Self-assessment (Difícil/Ok/Fácil) → spaced repetition scheduling
- Decks: Pronúncia Essencial, Inglês no Trabalho, Viagem e Cotidiano, Phrasal Verbs
- Gospel decks: Vocabulário do Ministério, Frases para Missão, Versículos em Inglês
- Kids decks: Colors & Animals, Numbers & Shapes, Daily Routines

### Simulation Screen
- 10 fully detailed scenarios (8 standard + 2 Gospel-only)
- Stages, vocab panels, cultural tips, post-simulation scorecards
- Airport (American), Hotel (British), Restaurant (Australian), Business (Canadian), Doctor (Irish), University (British), Shopping (American), Emergency (Irish), Sermon (British/Gospel), Evangelism (Irish/Gospel)

### Games (6 Interactive)
1. Pronunciation Duel — mic recording + score meter
2. Word Lightning — fast translation game with combos
3. Sentence Builder — drag-and-drop word tiles
4. Accent Detective — identify the accent, earn detective rank
5. Around the World — map-based scenario game
6. Lip Sync Challenge — speech recognition + film reel meter

### Gospel Nations Hub
- Mission Context Trails (4 categories)
- Ministry Vocabulary (13 chips with bottom sheet detail)
- Sermon Simulation shortcut
- Ready Phrases (8) with speaker buttons
- Nations & Accents (5 mission field cards)
- Daily Devotional with verse audio

### Kids Zone
- **Adventure**: World map with 5 countries, mini-lessons (Listen & Repeat, Memory Match, Fill the Gap), Boss challenges, virtual passport + stamps
- **Mini Missionaries**: Bible Story Theater (5 stories), Mini Mission Game (5 locations), Memory Verses (10 Bible verses)
- **Just Have Fun**: Color & Say, Sing Along (5 songs), Pet Companion, Spin & Speak

## Voice System (useVoice hook)
- ElevenLabs TTS via `VITE_ELEVENLABS_API_KEY` env var
- Voice IDs: American (EXAVITQu4vr4xnSDxMaL), British (onwK4e9ZLuTAKqWW03F9), Australian (N2lVS1w4EtoT3dr4eOWO), Irish (XB0fDUnXU5powFXDhCwa), Canadian (pNInz6obpgDQGcFmaJgB)
- Falls back to Web Speech API if key absent
- Shows setup banner when key missing

## Database Tables
- users, lessons, user_lessons
- flashcards, user_flashcard_reviews
- simulation_scores
- game_scores, daily_challenges, phrases_of_day
- devotionals, gospel_phrases, gospel_vocabulary
- child_profiles, kids_progress, memory_verses

## Key Commands
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Environment Variables
- `VITE_ELEVENLABS_API_KEY` — ElevenLabs API key for real voice synthesis
- `DATABASE_URL` — PostgreSQL connection string (auto-set by Replit)
- `SESSION_SECRET` — Session security secret
