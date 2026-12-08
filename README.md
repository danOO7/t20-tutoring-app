# DealReady — Florida real estate license prep (team T20)

A tutoring app for **Jorge**, a former software engineer changing careers into
real estate. He works full-time, studies at night, and needs **75 of 100** on
the Florida Real Estate Sales Associate exam (about 45% law, 45% principles
and practices, 10% math).

Built from the Next.js tutoring starter, keeping its four screens in order:

1. **Get to know me** (`/onboard`) — name, target exam, why he's studying,
   skill level, the exam topic that feels toughest (Contracts, Brokerage
   Activities, Residential Mortgages, Property Rights) and English/Spanish.
2. **What I'm studying** (`/sessions/new` → `/sessions/[id]/material`) —
   upload a photo or PDF of a pre-license chapter or missed practice-test
   questions, paste notes, or use the sample (Chapter 7 — Brokerage
   Relationships). The app reads it and lists the key ideas and pages.
3. **Practice** (`/sessions/[id]/practice`) — **Close the Deal**: each round
   is a property moving Listing → Offer → Inspection → Closing. Tap the right
   line on the closing statement (or press 1–4, then Enter). Right: the deal
   advances and a SOLD sign drops on the house. Wrong: the house cracks, and
   three cracks means the buyer walks. Each pick fills a hidden answer field;
   **Submit answers** sends them for marking.
4. **How did I do** (`/sessions/[id]/results`) — readiness against the 75%
   passing line, closings this week, the rule behind every question, and one
   weak area to drill next.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000 — runs on fixtures, no API key needed
```

Set `AI_PROVIDER` and a key in `.env.local` to read real uploads (see
`.env.example`). Without one, the mock AI answers from `fixtures/`.

## Where things live

- `mission.config.ts` — learner, exam, game mode.
- `prompts/` — teaching style (Florida exam mix, statute citations) and coach-style feedback.
- `fixtures/` — sample chapter, key ideas, the five practice questions, marking.
- `src/features/game/team/` — the Close the Deal game (Phaser).
- `src/theme/` and `src/app/_dealready/` — DealReady's navy and gold look.

## Check and record

```bash
npm run check        # the kit's rules, lint and build
npm run demo:record  # walkthrough video → submission/
```
