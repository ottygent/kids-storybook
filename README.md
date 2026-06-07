# Wonder Pages — Interactive AI Story Books for Kids

A playful Next.js app that generates short interactive storybooks for kids. Parents can enter a hero, story world, friendly companion, and lesson. The app calls Google Vertex AI / Gemini with an API key, then renders each page with colorful HTML/CSS illustrations and choose-your-path buttons.

## Features

- Next.js App Router + TypeScript
- Kid-safe story prompt with simple language and positive choices
- Server-side API route so the AI key is never exposed to the browser
- Uses `VERTEX_AI_API_KEY`, `GEMINI_API_KEY`, or `GOOGLE_API_KEY`
- Local fallback story when no key is configured
- Responsive HTML/CSS picture-book scenes

## Setup

```bash
pnpm install
cp .env.example .env.local
# edit .env.local and add your key
pnpm dev
```

Open http://localhost:3000.

## Vertex AI / Gemini key

Create `.env.local`:

```bash
VERTEX_AI_API_KEY=your_google_ai_or_vertex_key_here
# Optional; defaults to gemini-2.5-flash
VERTEX_AI_MODEL=gemini-2.5-flash
```

The API route is `src/app/api/story/route.ts`. It uses the Gemini `generateContent` REST endpoint with JSON-mode output. If the key is missing or the provider fails, the app returns a built-in demo story so the UI still works.

## Scripts

```bash
pnpm lint
pnpm build
pnpm dev
```

## Project structure

- `src/app/page.tsx` — home page
- `src/components/storybook-app.tsx` — interactive storybook UI
- `src/app/api/story/route.ts` — Vertex AI / Gemini generation endpoint
- `src/lib/story.ts` — story types, validation, and fallback data
- `src/app/globals.css` — responsive design and HTML/CSS illustrations
